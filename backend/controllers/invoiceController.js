const OpenAI = require("openai");
const Invoice = require("../models/Invoice");

// Groq ka API OpenAI-compatible hai - isi "openai" package se kaam ho jata hai,
// bas baseURL Groq ki taraf point kar dete hain aur apni GROQ_API_KEY use karte hain
const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

/**
 * Ye function invoice ke raw data ko AI se analyze karwata hai:
 * 1. Data completeness check karta hai (required fields present hain ya nahi)
 * 2. Anomaly check karta hai (duplicate / unusually high amount / suspicious pattern)
 * 3. Expense ko category mein daalta hai
 * 4. Approval recommendation deta hai (Auto-approve / Needs Review / Reject)
 */
async function analyzeInvoiceWithAI(invoiceData, recentInvoicesContext) {
  const { vendorName, invoiceNumber, invoiceDate, amount, currency, items } = invoiceData;

  const prompt = `
You are a finance AI assistant that reviews incoming invoices before payment. Analyze the invoice below and respond ONLY with valid JSON (no extra text, no markdown) in this exact format:

{
  "isDataComplete": true | false,
  "missingFields": "short note on what's missing, empty string if none",
  "isAnomaly": true | false,
  "anomalyReason": "short reason if suspicious (duplicate, unusually high amount, mismatched details), empty string if none",
  "expenseCategory": "Utilities" | "Vendor" | "Software" | "Travel" | "Office Supplies" | "Professional Services" | "Other",
  "approvalRecommendation": "Auto-approve" | "Needs Review" | "Reject",
  "aiSummary": "1-2 sentence reasoning behind the recommendation"
}

Guidance:
- Auto-approve: complete data, no anomaly, reasonable/expected amount for the category
- Needs Review: missing minor fields, unusual but not clearly fraudulent, high amount, or first-time vendor
- Reject: clearly duplicate, missing critical fields (vendor/amount/invoice number), or strong anomaly signal

Recent invoices from this vendor (for duplicate/anomaly comparison, may be empty): ${recentInvoicesContext || "None available"}

Invoice details:
Vendor: "${vendorName || "Not provided"}"
Invoice Number: "${invoiceNumber || "Not provided"}"
Invoice Date: "${invoiceDate || "Not provided"}"
Amount: ${amount !== undefined ? amount : "Not provided"} ${currency || ""}
Items/Description: "${items || "Not provided"}"
`;

  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile", // Groq ka fast + free tier model
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2,
  });

  const rawText = response.choices[0].message.content.trim();

  // AI kabhi kabhi ```json``` wrap kar deta hai, usko clean karte hain
  const cleanText = rawText.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleanText);
  } catch (err) {
    console.error("AI invoice response parse error:", err.message);
    return {
      isDataComplete: false,
      missingFields: "AI parse error - manual check required",
      isAnomaly: false,
      anomalyReason: "",
      expenseCategory: "Other",
      approvalRecommendation: "Needs Review",
      aiSummary: "AI analysis unavailable, manual review required.",
    };
  }
}

/**
 * Main controller function - n8n isi endpoint ko call karega
 * jab naya invoice (email attachment / vendor portal / manual upload) aayega
 */
const processInvoice = async (req, res) => {
  try {
    const { vendorName, invoiceNumber, invoiceDate, amount, currency, items, source } = req.body;

    if (!vendorName || !invoiceNumber || amount === undefined) {
      return res.status(400).json({
        success: false,
        error: "vendorName, invoiceNumber aur amount zaroori hain",
      });
    }

    // Step 1: Isi vendor ke last 5 invoices nikalo - duplicate/anomaly check ke liye context
    const recentInvoices = await Invoice.find({ vendorName })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("invoiceNumber amount invoiceDate -_id");

    const recentInvoicesContext = recentInvoices
      .map((inv) => `#${inv.invoiceNumber} - ${inv.amount} on ${inv.invoiceDate}`)
      .join("; ");

    // Step 2: AI se invoice analyze karwao
    const aiResult = await analyzeInvoiceWithAI(
      { vendorName, invoiceNumber, invoiceDate, amount, currency, items },
      recentInvoicesContext
    );

    // Step 3: MongoDB mein invoice save karo
    const newInvoice = await Invoice.create({
      vendorName,
      invoiceNumber,
      invoiceDate: invoiceDate || "",
      amount,
      currency: currency || "USD",
      items: items || "",
      isDataComplete: aiResult.isDataComplete,
      missingFields: aiResult.missingFields,
      isAnomaly: aiResult.isAnomaly,
      anomalyReason: aiResult.anomalyReason,
      expenseCategory: aiResult.expenseCategory,
      approvalRecommendation: aiResult.approvalRecommendation,
      aiSummary: aiResult.aiSummary,
      status: aiResult.approvalRecommendation === "Auto-approve" ? "Approved" : "Under Review",
      source: source || "email-attachment",
    });

    // Step 4: n8n ko response wapas bhejo (n8n isse aage decide karega -
    // Auto-approve hai to payment queue + vendor email, warna Finance team ko alert)
    return res.status(201).json({
      success: true,
      invoice: newInvoice,
    });
  } catch (error) {
    console.error("processInvoice error:", error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { processInvoice, analyzeInvoiceWithAI };
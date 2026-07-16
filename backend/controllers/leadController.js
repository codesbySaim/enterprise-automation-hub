const OpenAI = require("openai");
const Lead = require("../models/Lead");

// Groq ka API OpenAI-compatible hai - isi "openai" package se kaam ho jata hai,
// bas baseURL Groq ki taraf point kar dete hain aur apni GROQ_API_KEY use karte hain
const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

/**
 * Ye function lead ke requirement message ko AI se analyze karwata hai:
 * 1. Buying intent score nikalta hai (0-100)
 * 2. Budget ka zikr hai ya nahi check karta hai
 * 3. Lead ko Hot/Warm/Cold mein categorize karta hai
 * 4. Ek short summary aur sales team ke liye next step suggest karta hai
 */
async function analyzeLeadWithAI(requirementMessage, company) {
  const prompt = `
You are a B2B sales qualification AI assistant. Analyze the lead's message below and respond ONLY with valid JSON (no extra text, no markdown) in this exact format:

{
  "buyingIntentScore": <number between 0 and 100>,
  "budgetMentioned": true | false,
  "budgetDetail": "short note on what budget/timeline was mentioned, empty string if none",
  "leadCategory": "Hot" | "Warm" | "Cold",
  "aiSummary": "1-2 sentence summary of what this lead actually needs",
  "suggestedNextStep": "one short, actionable recommendation for the sales team"
}

Scoring guide:
- Hot (70-100): clear buying intent, urgency, budget/timeline mentioned, specific requirement
- Warm (40-69): interested but vague, no urgency or budget signal yet
- Cold (0-39): generic inquiry, likely just browsing/research

Company name (if any): "${company || "Not provided"}"
Lead message: "${requirementMessage}"
`;

  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile", // Groq ka fast + free tier model
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
  });

  const rawText = response.choices[0].message.content.trim();

  // AI kabhi kabhi ```json``` wrap kar deta hai, usko clean karte hain
  const cleanText = rawText.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleanText);
  } catch (err) {
    console.error("AI lead response parse error:", err.message);
    return {
      buyingIntentScore: 30,
      budgetMentioned: false,
      budgetDetail: "",
      leadCategory: "Cold",
      aiSummary: "AI analysis unavailable, manual review required.",
      suggestedNextStep: "Sales team ko manually is lead ko review karna chahiye.",
    };
  }
}

/**
 * Main controller function - n8n isi endpoint ko call karega
 * jab website ka contact/lead form fill hoga
 */
const processLead = async (req, res) => {
  try {
    const { name, email, company, phone, message, source } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        error: "name, email aur message zaroori hain",
      });
    }

    // Step 1: AI se lead analyze karwao
    const aiResult = await analyzeLeadWithAI(message, company);

    // Step 2: MongoDB mein lead save karo
    const newLead = await Lead.create({
      name,
      email,
      company: company || "",
      phone: phone || "",
      requirementMessage: message,
      buyingIntentScore: aiResult.buyingIntentScore,
      budgetMentioned: aiResult.budgetMentioned,
      budgetDetail: aiResult.budgetDetail,
      leadCategory: aiResult.leadCategory,
      aiSummary: aiResult.aiSummary,
      suggestedNextStep: aiResult.suggestedNextStep,
      source: source || "website-form",
    });

    // Step 3: n8n ko response wapas bhejo (n8n isse aage decide karega -
    // Hot hai to Slack alert, Cold hai to nurture email sequence)
    return res.status(201).json({
      success: true,
      lead: newLead,
    });
  } catch (error) {
    console.error("processLead error:", error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { processLead, analyzeLeadWithAI };
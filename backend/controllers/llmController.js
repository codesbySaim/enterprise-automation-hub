const OpenAI = require("openai");
const Ticket = require("../models/Ticket");

// Groq ka API OpenAI-compatible hai - isi "openai" package se kaam ho jata hai,
// bas baseURL Groq ki taraf point kar dete hain aur apni GROQ_API_KEY use karte hain
const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

/**
 * Ye function customer ke message ko AI se analyze karwata hai:
 * 1. Category nikalta hai (Billing/Technical/Complaint/General/Urgent)
 * 2. Sentiment nikalta hai (Positive/Neutral/Negative/Angry)
 * 3. Priority decide karta hai
 * 4. Ek professional reply draft banata hai
 */
async function analyzeMessageWithAI(message) {
  const prompt = `
You are a customer support AI assistant. Analyze the customer message below and respond ONLY with valid JSON (no extra text, no markdown) in this exact format:

{
  "category": "Billing" | "Technical" | "Complaint" | "General Inquiry" | "Urgent",
  "sentiment": "Positive" | "Neutral" | "Negative" | "Angry",
  "priority": "Low" | "Medium" | "High" | "Critical",
  "suggestedReply": "a short, professional, empathetic reply to the customer (max 4 sentences)"
}

Customer message: "${message}"
`;

  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile", // Groq ka fast + free tier model
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3, // kam temperature = zyada consistent/predictable output
  });

  const rawText = response.choices[0].message.content.trim();

  // AI kabhi kabhi ```json``` wrap kar deta hai, usko clean karte hain
  const cleanText = rawText.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleanText);
  } catch (err) {
    // Agar AI ka response valid JSON na ho, to safe default return karo
    console.error("AI response parse error:", err.message);
    return {
      category: "General Inquiry",
      sentiment: "Neutral",
      priority: "Medium",
      suggestedReply:
        "Thank you for reaching out. Our team will review your message and get back to you shortly.",
    };
  }
}

/**
 * Main controller function - n8n isi endpoint ko call karega
 */
const processTicket = async (req, res) => {
  try {
    const { customerName, customerEmail, message, source } = req.body;

    if (!customerName || !customerEmail || !message) {
      return res.status(400).json({
        success: false,
        error: "customerName, customerEmail aur message zaroori hain",
      });
    }

    // Step 1: AI se message analyze karwao
    const aiResult = await analyzeMessageWithAI(message);

    // Step 2: MongoDB mein ticket save karo
    const newTicket = await Ticket.create({
      customerName,
      customerEmail,
      originalMessage: message,
      category: aiResult.category,
      sentiment: aiResult.sentiment,
      priority: aiResult.priority,
      aiGeneratedReply: aiResult.suggestedReply,
      source: source || "email",
    });

    // Step 3: n8n ko response wapas bhejo (n8n isse aage decide karega - auto reply bhejna hai ya escalate karna hai)
    return res.status(201).json({
      success: true,
      ticket: newTicket,
    });
  } catch (error) {
    console.error("processTicket error:", error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { processTicket, analyzeMessageWithAI };
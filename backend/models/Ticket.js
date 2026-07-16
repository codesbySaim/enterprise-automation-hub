const mongoose = require("mongoose");

// Har support ticket ka "shape" - MongoDB isi structure mein data save karega
const ticketSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
    },
    customerEmail: {
      type: String,
      required: true,
    },
    originalMessage: {
      type: String,
      required: true,
    },
    // === Ye fields AI khud fill karega ===
    category: {
      type: String,
      enum: ["Billing", "Technical", "Complaint", "General Inquiry", "Urgent"],
      default: "General Inquiry",
    },
    sentiment: {
      type: String,
      enum: ["Positive", "Neutral", "Negative", "Angry"],
      default: "Neutral",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },
    aiGeneratedReply: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Escalated"],
      default: "Open",
    },
    source: {
      type: String, // e.g. "email", "whatsapp", "web-form"
      default: "email",
    },
  },
  {
    timestamps: true, // createdAt aur updatedAt khud add ho jayenge
  }
);

module.exports = mongoose.model("Ticket", ticketSchema);

const mongoose = require("mongoose");

// Har lead ka "shape" - website form se aane wala data + AI ka analysis
const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      default: "",
    },
    phone: {
      type: String,
      default: "",
    },
    requirementMessage: {
      type: String,
      required: true,
    },
    // === Ye fields AI khud fill karega ===
    buyingIntentScore: {
      type: Number, // 0-100, jitna zyada utna serious customer
      default: 0,
    },
    budgetMentioned: {
      type: Boolean, // message mein budget ka zikr hai ya nahi
      default: false,
    },
    budgetDetail: {
      type: String, // agar budget mention hua ho to uska short summary
      default: "",
    },
    leadCategory: {
      type: String,
      enum: ["Hot", "Warm", "Cold"],
      default: "Cold",
    },
    aiSummary: {
      type: String, // lead ke requirement ka 1-2 line AI summary
      default: "",
    },
    suggestedNextStep: {
      type: String, // AI ka recommendation - sales team kya kare
      default: "",
    },
    status: {
      type: String,
      enum: ["New", "Contacted", "Qualified", "Nurturing", "Converted", "Lost"],
      default: "New",
    },
    source: {
      type: String, // e.g. "website-form", "landing-page", "referral"
      default: "website-form",
    },
  },
  {
    timestamps: true, // createdAt aur updatedAt khud add ho jayenge
  }
);

module.exports = mongoose.model("Lead", leadSchema);

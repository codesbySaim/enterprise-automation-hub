const mongoose = require("mongoose");

// Har invoice ka "shape" - raw invoice data + AI ka analysis
const invoiceSchema = new mongoose.Schema(
  {
    vendorName: {
      type: String,
      required: true,
    },
    invoiceNumber: {
      type: String,
      required: true,
    },
    invoiceDate: {
      type: String, // string rakha hai kyunke source data alag formats mein aa sakta hai
      default: "",
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "USD",
    },
    items: {
      type: String, // raw line-items text/description jo n8n se aata hai
      default: "",
    },
    // === Ye fields AI khud fill karega ===
    isDataComplete: {
      type: Boolean, // kya sab required fields (vendor, amount, invoice#) present hain
      default: true,
    },
    missingFields: {
      type: String, // agar kuch missing hai to short note
      default: "",
    },
    isAnomaly: {
      type: Boolean, // duplicate ya unusually high amount jaisa suspicious signal
      default: false,
    },
    anomalyReason: {
      type: String,
      default: "",
    },
    expenseCategory: {
      type: String,
      enum: ["Utilities", "Vendor", "Software", "Travel", "Office Supplies", "Professional Services", "Other"],
      default: "Other",
    },
    approvalRecommendation: {
      type: String,
      enum: ["Auto-approve", "Needs Review", "Reject"],
      default: "Needs Review",
    },
    aiSummary: {
      type: String, // AI ka 1-2 line reasoning
      default: "",
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Paid", "Under Review"],
      default: "Pending",
    },
    source: {
      type: String, // e.g. "email-attachment", "vendor-portal", "manual-upload"
      default: "email-attachment",
    },
  },
  {
    timestamps: true, // createdAt aur updatedAt khud add ho jayenge
  }
);

module.exports = mongoose.model("Invoice", invoiceSchema);

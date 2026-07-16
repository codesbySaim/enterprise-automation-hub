const express = require("express");
const router = express.Router();
const Invoice = require("../models/Invoice");
const { processInvoice } = require("../controllers/invoiceController");

// Simple middleware - n8n se aane wali request verify karta hai
const verifyN8N = (req, res, next) => {
  const token = req.headers["x-n8n-token"];
  if (token !== process.env.N8N_SECRET_TOKEN) {
    return res.status(401).json({ success: false, error: "Unauthorized - invalid token" });
  }
  next();
};

// === POST /api/invoices/process ===
// n8n webhook trigger hone ke baad (naya invoice email/upload/vendor-portal) isi endpoint ko call karega
router.post("/process", verifyN8N, processInvoice);

// === GET /api/invoices ===
// Saare invoices dekhne ke liye (dashboard ke liye useful)
router.get("/", async (req, res) => {
  try {
    const invoices = await Invoice.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, count: invoices.length, invoices });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// === GET /api/invoices/:id ===
// Ek specific invoice dekhne ke liye
router.get("/:id", async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, error: "Invoice not found" });
    res.json({ success: true, invoice });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// === PATCH /api/invoices/:id/status ===
// Invoice status update karne ke liye (Pending -> Approved/Rejected -> Paid, etc)
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!invoice) return res.status(404).json({ success: false, error: "Invoice not found" });
    res.json({ success: true, invoice });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// === GET /api/invoices/stats/summary ===
// Dashboard ke liye analytics (approval breakdown, category breakdown, total amount)
router.get("/stats/summary", async (req, res) => {
  try {
    const total = await Invoice.countDocuments();
    const byRecommendation = await Invoice.aggregate([
      { $group: { _id: "$approvalRecommendation", count: { $sum: 1 } } },
    ]);
    const byCategory = await Invoice.aggregate([
      { $group: { _id: "$expenseCategory", count: { $sum: 1 } } },
    ]);
    const byStatus = await Invoice.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const totalAmount = await Invoice.aggregate([
      { $group: { _id: null, sum: { $sum: "$amount" } } },
    ]);
    const anomalyCount = await Invoice.countDocuments({ isAnomaly: true });

    res.json({
      success: true,
      total,
      byRecommendation,
      byCategory,
      byStatus,
      totalAmount: totalAmount[0]?.sum || 0,
      anomalyCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const Lead = require("../models/Lead");
const { processLead } = require("../controllers/leadController");

// Simple middleware - n8n se aane wali request verify karta hai
const verifyN8N = (req, res, next) => {
  const token = req.headers["x-n8n-token"];
  if (token !== process.env.N8N_SECRET_TOKEN) {
    return res.status(401).json({ success: false, error: "Unauthorized - invalid token" });
  }
  next();
};

// === POST /api/leads/process ===
// n8n webhook trigger hone ke baad (website form submit) isi endpoint ko call karega
router.post("/process", verifyN8N, processLead);

// === GET /api/leads ===
// Saare leads dekhne ke liye (dashboard ke liye useful)
router.get("/", async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, count: leads.length, leads });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// === GET /api/leads/:id ===
// Ek specific lead dekhne ke liye
router.get("/:id", async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, error: "Lead not found" });
    res.json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// === PATCH /api/leads/:id/status ===
// Lead status update karne ke liye (New -> Contacted -> Qualified, etc)
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!lead) return res.status(404).json({ success: false, error: "Lead not found" });
    res.json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// === GET /api/leads/stats/summary ===
// Dashboard ke liye analytics (kitne hot/warm/cold, status breakdown)
router.get("/stats/summary", async (req, res) => {
  try {
    const total = await Lead.countDocuments();
    const byCategory = await Lead.aggregate([
      { $group: { _id: "$leadCategory", count: { $sum: 1 } } },
    ]);
    const byStatus = await Lead.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const avgIntentScore = await Lead.aggregate([
      { $group: { _id: null, avg: { $avg: "$buyingIntentScore" } } },
    ]);

    res.json({
      success: true,
      total,
      byCategory,
      byStatus,
      avgIntentScore: avgIntentScore[0]?.avg || 0,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

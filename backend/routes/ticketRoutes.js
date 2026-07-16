const express = require("express");
const router = express.Router();
const Ticket = require("../models/Ticket");
const { processTicket } = require("../controllers/llmController");

// Simple middleware - n8n se aane wali request verify karta hai
const verifyN8N = (req, res, next) => {
  const token = req.headers["x-n8n-token"];
  if (token !== process.env.N8N_SECRET_TOKEN) {
    return res.status(401).json({ success: false, error: "Unauthorized - invalid token" });
  }
  next();
};

// === POST /api/tickets/process ===
// n8n webhook trigger hone ke baad isi endpoint ko call karega
router.post("/process", verifyN8N, processTicket);

// === GET /api/tickets ===
// Saare tickets dekhne ke liye (dashboard ke liye useful)
router.get("/", async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, count: tickets.length, tickets });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// === GET /api/tickets/:id ===
// Ek specific ticket dekhne ke liye
router.get("/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, error: "Ticket not found" });
    res.json({ success: true, ticket });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// === PATCH /api/tickets/:id/status ===
// Ticket status update karne ke liye (Open -> Resolved, etc)
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!ticket) return res.status(404).json({ success: false, error: "Ticket not found" });
    res.json({ success: true, ticket });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// === GET /api/tickets/stats/summary ===
// Dashboard ke liye analytics (kitne open, kitne resolved, category breakdown)
router.get("/stats/summary", async (req, res) => {
  try {
    const total = await Ticket.countDocuments();
    const byStatus = await Ticket.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const byCategory = await Ticket.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const byPriority = await Ticket.aggregate([
      { $group: { _id: "$priority", count: { $sum: 1 } } },
    ]);

    res.json({ success: true, total, byStatus, byCategory, byPriority });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

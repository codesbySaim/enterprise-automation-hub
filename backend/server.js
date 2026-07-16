require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const ticketRoutes = require("./routes/ticketRoutes");
const leadRoutes = require("./routes/leadRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");

const app = express();

// === Middlewares ===
app.use(cors()); // n8n / dashboard se requests allow karne ke liye
app.use(express.json()); // JSON body parse karne ke liye

// === Database Connect ===
connectDB();

// === Routes ===
app.use("/api/tickets", ticketRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/invoices", invoiceRoutes);

// Health check endpoint - server chal raha hai ya nahi check karne ke liye
app.get("/", (req, res) => {
  res.json({
    message: "🚀 Enterprise Automation Hub Backend is running",
    status: "healthy",
    modules: ["Support Ticket Automation", "Lead Qualification & Mini-CRM", "Invoice Processing"],
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});

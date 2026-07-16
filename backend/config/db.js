const mongoose = require("mongoose");

// Ye function MongoDB se connection banata hai
// server.js shuru hote hi ye call hoga
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1); // agar DB connect nahi hota to server band ho jaye
  }
};

module.exports = connectDB;

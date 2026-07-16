// Backend test karne ke liye - PowerShell curl ke jhanjhat se bachne ka asaan tareeqa
// Chalane ka tareeqa: node test.js

const testTicket = async () => {
  const response = await fetch("http://localhost:5000/api/tickets/process", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-n8n-token": "my_super_secret_123", // apna N8N_SECRET_TOKEN yahan bhi match karo
    },
    body: JSON.stringify({
      customerName: "Ali Khan",
      customerEmail: "ali@example.com",
      message: "My payment was deducted twice, please refund urgently!",
      source: "web-form",
    }),
  });

  const data = await response.json();
  console.log("Status:", response.status);
  console.log(JSON.stringify(data, null, 2));
};

testTicket().catch((err) => console.error("Test failed:", err.message));
// Ye jaan-boojh kar ek "normal" (non-urgent) message bhejta hai
// taake Email branch (Slack nahi) trigger ho
const N8N_WEBHOOK_URL = "http://localhost:5678/webhook/customer-support";


const testNormal = async () => {
  const response = await fetch(N8N_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerName: "Bilal Ahmed",
      customerEmail: "bilal@example.com",
      message: "Just wanted to ask what your business hours are, thanks!",
      source: "web-form",
    }),
  });

  console.log("Status:", response.status);
  const text = await response.text();
  try {
    console.log(JSON.stringify(JSON.parse(text), null, 2));
  } catch {
    console.log(text);
  }
};

testNormal().catch((err) => console.error("Test failed:", err.message));


// Ye n8n ke webhook URL ko call karta hai (backend ko directly nahi)
// Poora flow test karta hai: n8n Webhook -> Backend API -> AI -> MongoDB -> Response
// Chalane ka tareeqa: node test-webhook.js

const N8N_WEBHOOK_URL = "http://localhost:5678/webhook/customer-support"; // <-- yahan apna asli webhook URL paste karo

const testViaWebhook = async () => {
  const response = await fetch(N8N_WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customerName: "Zara Khan",
      customerEmail: "zara@example.com",
      message: "The app keeps crashing every time I try to upload a photo, very frustrating!",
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

testViaWebhook().catch((err) => console.error("Test failed:", err.message));
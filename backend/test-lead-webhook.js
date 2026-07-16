// Lead workflow ko n8n ke webhook se test karta hai
const N8N_WEBHOOK_URL = "http://localhost:5678/webhook/new-lead"; // agar exact URL alag ho to yahan badal dena

const testLeadViaWebhook = async () => {
  const response = await fetch(N8N_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Hamza Sheikh",
      email: "hamza@bigcorp.com",
      company: "BigCorp Enterprises",
      phone: "+92 321 9876543",
      message: "We urgently need a full CRM system for our 50-person sales team, budget approved at $15000, want to start this week.",
      source: "website-form",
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

testLeadViaWebhook().catch((err) => console.error("Test failed:", err.message));

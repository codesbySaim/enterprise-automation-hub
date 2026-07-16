// Jaan-boojh kar ek vague/casual lead bhejta hai (Warm/Cold banega, Email branch trigger hoga)
const N8N_WEBHOOK_URL = "http://localhost:5678/webhook/new-lead"; // apna exact URL confirm kar lena

const testColdLead = async () => {
  const response = await fetch(N8N_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Ahmed Raza",
      email: "ahmed.raza@example.com",
      company: "",
      phone: "",
      message: "Just checking out your services, might be interested sometime in the future.",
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

testColdLead().catch((err) => console.error("Test failed:", err.message));
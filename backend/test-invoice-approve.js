const N8N_WEBHOOK_URL = "http://localhost:5678/webhook/new-invoice"; // apna exact URL confirm kar lena

const testApprove = async () => {
  const response = await fetch(N8N_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      vendorName: "CloudHost Pvt Ltd",
      invoiceNumber: "INV-2026-0200",
      invoiceDate: "2026-07-10",
      amount: 300,
      currency: "USD",
      items: "Monthly server hosting",
      source: "email-attachment",
    }),
  });
  console.log("Status:", response.status);
  const text = await response.text();
  try { console.log(JSON.stringify(JSON.parse(text), null, 2)); } catch { console.log(text); }
};

testApprove().catch((err) => console.error("Test failed:", err.message));
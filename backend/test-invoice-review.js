const N8N_WEBHOOK_URL = "http://localhost:5678/webhook/new-invoice";

const testReview = async () => {
  const response = await fetch(N8N_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      vendorName: "Unknown Vendor XYZ",
      invoiceNumber: "INV-9999",
      invoiceDate: "2026-07-10",
      amount: 25000,
      currency: "USD",
      items: "Miscellaneous consulting services",
      source: "email-attachment",
    }),
  });
  console.log("Status:", response.status);
  const text = await response.text();
  try { console.log(JSON.stringify(JSON.parse(text), null, 2)); } catch { console.log(text); }
};

testReview().catch((err) => console.error("Test failed:", err.message));
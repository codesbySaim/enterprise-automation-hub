const testInvoice = async () => {
  const response = await fetch("http://localhost:5000/api/invoices/process", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-n8n-token": "my_super_secret_123",
    },
    body: JSON.stringify({
      vendorName: "CloudHost Pvt Ltd",
      invoiceNumber: "INV-2026-0142",
      invoiceDate: "2026-06-25",
      amount: 450,
      currency: "USD",
      items: "Monthly server hosting + CDN charges",
      source: "email-attachment",
    }),
  });

  const data = await response.json();
  console.log("Status:", response.status);
  console.log(JSON.stringify(data, null, 2));
};

testInvoice().catch((err) => console.error("Test failed:", err.message));
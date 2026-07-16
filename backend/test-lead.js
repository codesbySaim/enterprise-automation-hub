const testLead = async () => {
  const response = await fetch("http://localhost:5000/api/leads/process", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-n8n-token": "my_super_secret_123",
    },
    body: JSON.stringify({
      name: "Sara Ahmed",
      email: "sara@company.com",
      company: "TechVerse Solutions",
      phone: "+92 300 1234567",
      message: "We need a custom CRM for our sales team of 20 people, budget around $5000, looking to start next month.",
      source: "website-form",
    }),
  });

  const data = await response.json();
  console.log("Status:", response.status);
  console.log(JSON.stringify(data, null, 2));
};

testLead().catch((err) => console.error("Test failed:", err.message));
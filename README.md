# 🤖 Enterprise Operations Hub — AI-Powered Business Automation

n8n + LLM (OpenAI) + Node.js + MongoDB se bana ek intelligent business automation system, jisme multiple modules **ek hi backend aur ek hi database** share karte hain.

**Modules included:**
1. **Support Ticket Automation** — Customer message aata hai → AI usko categorize/analyze karta hai → auto-reply ya team ko alert bhejta hai.
2. **Lead Qualification & Mini-CRM** — Website lead form fill hota hai → AI buying intent score karta hai → Hot lead ho to sales team ko turant alert, Warm/Cold ho to nurture email sequence mein.
3. **Invoice Processing** — Naya invoice aata hai → AI data validate karta hai, duplicate/anomaly check karta hai, category assign karta hai → Auto-approve ho to payment queue + vendor email, warna Finance team ko alert.

---

## 🏗️ Architecture

**Module 1 — Support Ticket Automation**
```
Customer Message (Email/Form/WhatsApp)
          │
          ▼
    n8n Webhook
          │
          ▼
  Node.js Backend API  ──────►  OpenAI API (categorize + sentiment + reply draft)
          │
          ▼
     MongoDB (ticket save)
          │
          ▼
   n8n decides next step
      /            \
Critical/High?   Normal
   │                │
Slack Alert     Auto-Email Reply
```

**Module 2 — Lead Qualification & Mini-CRM**
```
Website Lead Form (name, email, company, requirement)
          │
          ▼
    n8n Webhook
          │
          ▼
  Node.js Backend API  ──────►  OpenAI API (intent score + budget signal + Hot/Warm/Cold)
          │
          ▼
     MongoDB (lead save)
          │
          ▼
   n8n decides next step
      /            \
  Hot Lead?       Warm/Cold
   │                │
Slack Alert     Nurture Email
(Sales Team)     Sequence
```

**Module 3 — Invoice Processing**
```
New Invoice (Email Attachment/Vendor Portal/Manual Upload)
          │
          ▼
    n8n Webhook
          │
          ▼
  Node.js Backend API  ──────►  OpenAI API (data validation + anomaly check + category + approval)
          │
          ▼
    MongoDB (invoice save)
          │
          ▼
   n8n decides next step
      /            \
Auto-approve?   Needs Review / Reject
   │                │
Vendor Email     Slack Alert
+ Payment Queue  (Finance Team)
```

---

## 📁 Project Structure

```
support-automation/
├── backend/
│   ├── config/db.js                    → MongoDB connection
│   ├── models/
│   │   ├── Ticket.js                   → Support ticket schema
│   │   ├── Lead.js                     → Lead / mini-CRM schema
│   │   └── Invoice.js                  → Invoice schema
│   ├── controllers/
│   │   ├── llmController.js            → AI logic for tickets (OpenAI calls)
│   │   ├── leadController.js           → AI logic for lead scoring (OpenAI calls)
│   │   └── invoiceController.js        → AI logic for invoice review (OpenAI calls)
│   ├── routes/
│   │   ├── ticketRoutes.js             → Ticket API endpoints
│   │   ├── leadRoutes.js               → Lead API endpoints
│   │   └── invoiceRoutes.js            → Invoice API endpoints
│   ├── server.js                       → Main server file (teeno modules yahin mount hote hain)
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
├── n8n-workflow/
│   ├── support-automation-workflow.json      → Import-ready n8n workflow (Module 1)
│   ├── lead-qualification-workflow.json      → Import-ready n8n workflow (Module 2)
│   └── invoice-processing-workflow.json      → Import-ready n8n workflow (Module 3)
├── dashboard/
│   └── index.html                            → Single-file ops dashboard (teeno modules ek jagah)
├── docker-compose.yml                        → Free self-hosted n8n (Docker)
└── README.md
```

---

## ⚙️ Setup Steps (Step by Step)

### Step 1: MongoDB Install/Setup
Do options hain:
- **Local**: [MongoDB Community](https://www.mongodb.com/try/download/community) install karein
- **Cloud (recommended, free)**: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) pe free account banayein, connection string copy karein

### Step 2: Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Ab `.env` file kholein aur ye fill karein:
- `MONGO_URI` → apna MongoDB connection string
- `OPENAI_API_KEY` → https://platform.openai.com/api-keys se le lein
- `N8N_SECRET_TOKEN` → koi bhi random string likh dein (e.g. `my_super_secret_123`)

### Step 3: Backend Run karein
```bash
npm run dev
```
Agar sab sahi hai to terminal mein dikhega:
```
✅ MongoDB Connected: ...
✅ Server running on http://localhost:5000
```

### Step 4: Backend Test karein (n8n se pehle)

**Ticket module test:**
```bash
curl -X POST http://localhost:5000/api/tickets/process \
  -H "Content-Type: application/json" \
  -H "x-n8n-token: my_super_secret_123" \
  -d '{
    "customerName": "Ali Khan",
    "customerEmail": "ali@example.com",
    "message": "My payment was deducted twice, please refund urgently!",
    "source": "web-form"
  }'
```
Response mein AI ka category, sentiment, priority aur reply dikhna chahiye.

**Lead module test:**
```bash
curl -X POST http://localhost:5000/api/leads/process \
  -H "Content-Type: application/json" \
  -H "x-n8n-token: my_super_secret_123" \
  -d '{
    "name": "Sara Ahmed",
    "email": "sara@company.com",
    "company": "TechVerse Solutions",
    "phone": "+92 300 1234567",
    "message": "We need a custom CRM for our sales team of 20 people, budget around $5000, looking to start next month.",
    "source": "website-form"
  }'
```
Response mein AI ka buyingIntentScore, leadCategory (Hot/Warm/Cold), aur suggestedNextStep dikhna chahiye.

**Invoice module test:**
```bash
curl -X POST http://localhost:5000/api/invoices/process \
  -H "Content-Type: application/json" \
  -H "x-n8n-token: my_super_secret_123" \
  -d '{
    "vendorName": "CloudHost Pvt Ltd",
    "invoiceNumber": "INV-2026-0142",
    "invoiceDate": "2026-06-25",
    "amount": 450,
    "currency": "USD",
    "items": "Monthly server hosting + CDN charges",
    "source": "email-attachment"
  }'
```
Response mein AI ka isDataComplete, isAnomaly, expenseCategory, aur approvalRecommendation (Auto-approve/Needs Review/Reject) dikhna chahiye.

### Step 5: n8n Setup
1. [n8n Cloud](https://n8n.io) pe free account banayein YA khud install karein: `npx n8n`
2. n8n dashboard mein **Workflows → Import from File** karein
3. Teeno workflows import karein:
   - `n8n-workflow/support-automation-workflow.json`
   - `n8n-workflow/lead-qualification-workflow.json`
   - `n8n-workflow/invoice-processing-workflow.json`
4. Har workflow ke "Call Backend API" node mein URL check karein (agar backend deployed hai to `localhost` ki jagah real URL daalein)
5. Environment variable `N8N_SECRET_TOKEN` n8n settings mein set karein (same value jo `.env` mein hai)
6. Slack/Email nodes mein apni credentials connect karein
7. Teeno workflows ko **Activate** karein

### Step 6: Test End-to-End
Webhook URL (n8n workflow ke Webhook node se milega) pe POST request bhejein — pura flow chalega: AI process → DB save → Auto-reply/Alert.

### Step 7: Dashboard kholein
`dashboard/index.html` ko seedha browser mein double-click karke khol lein — koi build/install nahi chahiye. Ye teeno modules (Support/Leads/Invoices) ka live pipeline view, stats breakdown, aur recent records dikhata hai.
- Default: **Demo Data** mode ON hai, taake bina backend chalaye bhi UI portfolio screenshots ke liye ready dikhe.
- Live data ke liye "● DEMO DATA" button click karke off karein, upar wale input mein apna backend URL confirm karein (`http://localhost:5000`), aur "Sync now" dabayein. Har 30 seconds mein auto-refresh bhi hota hai.

---

## 💻 Poora Project Run Karna (VS Code) — Step by Step

### A) Backend chalana (VS Code mein)

1. Zip file extract karein, poora `support-automation` folder VS Code mein kholein (`File → Open Folder`)
2. Node.js installed hona chahiye ([nodejs.org](https://nodejs.org) se LTS version le lein — install ke baad terminal mein `node -v` check kar lein)
3. VS Code ka terminal kholein: `` Ctrl + ` `` (ya `View → Terminal`)
4. Backend folder mein jayein aur dependencies install karein:
   ```bash
   cd backend
   npm install
   ```
5. `.env` file banayein:
   ```bash
   cp .env.example .env
   ```
   VS Code mein `.env` file kholein aur ye 3 cheezein fill karein:
   - `MONGO_URI` → [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) pe free account bana kar connection string le lein (local MongoDB bhi chalega agar install hai)
   - `OPENAI_API_KEY` → https://platform.openai.com/api-keys se le lein
   - `N8N_SECRET_TOKEN` → koi bhi random string (e.g. `my_super_secret_123`) — **yahi value `docker-compose.yml` mein bhi match honi chahiye**
6. Backend start karein:
   ```bash
   npm run dev
   ```
   Terminal mein ye dikhna chahiye:
   ```
   ✅ MongoDB Connected: ...
   ✅ Server running on http://localhost:5000
   ```
7. Test karein (naya VS Code terminal tab kholein, `` Ctrl+Shift+` ``) — Step 4 wale curl commands upar use kar sakte hain, ya Postman/Thunder Client (VS Code extension) use karein.

### B) Dashboard dekhna
`dashboard/index.html` pe right-click → **"Reveal in File Explorer"** ya seedha double-click — browser mein khul jayega. Demo Data mode already ON hai.

---

## 🐳 n8n Free Self-Hosting (Docker) — n8n Cloud paid hai, isliye local Docker se chalayenge

n8n Cloud ka free trial khatam hone ke baad paid ho jata hai, lekin **self-hosted n8n Docker se completely free** hai (koi execution/workflow limit nahi khud ke machine pe). Steps:

### Step 1: Docker install karein
[Docker Desktop](https://www.docker.com/products/docker-desktop/) download aur install karein (Windows/Mac/Linux teeno ke liye available hai). Install ke baad terminal mein check karein:
```bash
docker -v
```

### Step 2: n8n container start karein
Project root (`support-automation/`) mein pehle se `docker-compose.yml` file maujood hai. Terminal mein:
```bash
docker compose up -d
```
Ye n8n ko background mein start kar dega, aur uska data (workflows/credentials) ek Docker volume mein persist hoga — container restart/stop karne pe data delete nahi hoga.

### Step 3: n8n dashboard kholein
Browser mein: **http://localhost:5678**
Pehli baar mein n8n owner account banayega (naam/email/password) — ye sirf local login hai, kahin bahar nahi jata.

### Step 4: Workflows import karein
n8n mein: **Workflows → Import from File** (ya `+` button → Import) — teeno files ek-ek karke import karein:
- `n8n-workflow/support-automation-workflow.json`
- `n8n-workflow/lead-qualification-workflow.json`
- `n8n-workflow/invoice-processing-workflow.json`

### Step 5: ⚠️ Important — Backend URL fix karein
Backend aapke **host machine** pe chal raha hai (`localhost:5000`), lekin n8n ek **Docker container** ke andar chal raha hai — container ke andar se `localhost` ka matlab container khud hota hai, host machine nahi. Isliye har workflow ke **"Call Backend API"** node mein URL change karein:
```
❌ http://localhost:5000/api/tickets/process
✅ http://host.docker.internal:5000/api/tickets/process
```
(Lead aur Invoice workflow mein bhi yahi tabdeeli — `/api/leads/process` aur `/api/invoices/process` ke sath)

Ye sab teeno workflows mein karna hoga.

### Step 6: Credentials aur activate
1. Slack/Email nodes mein apni credentials connect karein (ya abhi ke liye disable/skip kar sakte hain agar sirf backend test karna hai)
2. Har workflow ko top-right **"Active"** toggle se ON karein
3. Webhook node pe click karke uska URL copy karein (e.g. `http://localhost:5678/webhook/new-ticket`) — isi pe curl/Postman se test request bhej kar poora flow (webhook → AI → DB → alert) verify karein

### Docker ke useful commands
```bash
docker compose up -d       # n8n start (background)
docker compose logs -f     # live logs dekhna
docker compose down        # n8n stop (data safe rehta hai)
docker compose down -v     # n8n stop + saara data delete (fresh start)
```

---

## 🚀 Future Add-ons (portfolio mein "Roadmap" section ke liye)
- [ ] WhatsApp Business API integration
- [ ] Multi-language support (Urdu/English detection)
- [ ] PDF/OCR invoice parsing (abhi structured data leta hai)
- [ ] Dashboard mein auth/login layer

---

## ✅ Modules Completed
- [x] Support Ticket Automation
- [x] Lead Qualification & Mini-CRM
- [x] Invoice Processing
- [x] Unified Ops Dashboard

---

## 🛠️ Tech Stack
`n8n` `Node.js` `Express` `MongoDB` `OpenAI API` `REST APIs` `Webhooks`

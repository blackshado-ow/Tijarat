# Tijarat — AI-Powered Market Viability Agent

> **Helping first-time entrepreneurs make informed business decisions without letting AI make those decisions for them.**

**Tijarat** is an evidence-backed market research and demand validation platform for first-time founders. Instead of generating static, black-box AI advice, Tijarat guides entrepreneurs through a transparent 3-step pipeline—**Check Idea → Review & Add Sources → Interactive Viability Report**—where founders can edit assumptions, reject irrelevant competitors, track validation experiments, and drill down into any finding with contextual AI Q&A.
https://tijarat-3iyd.onrender.com/
---

## Key Features

- **3-Step Evidence-First Pipeline**
  1. **Check & Scope Idea:** Validates idea clarity, target geography, customer segment, and price point.
  2. **Review, Remove & Add Sources:** Surfaces live web snippets and benchmarks so founders approve, exclude, or add their own sources *before* report synthesis.
  3. **Interactive Viability Report:** Generates a structured, evidence-tagged report grounded in the approved sources.
- **Human-in-the-Loop ("Review, Correct & Approve")**
  - Edit **Target City**, **Price Point (₹)**, and **Income Tier**, approve/flag sections, or **reject irrelevant competitors**—watching the **Viability Score** and insights recalculate in real time.
  - **Edit Idea & Re-Analyze:** Pivot the title, description, or customer segment anytime while preserving validation progress and Q&A history.
- **Simulated 6-Month Unit Economics & Break-Even Projection**
  - Interactive Revenue vs. Cost chart with live **Month-1 Customers** and **Fixed Cost** sliders that dynamically update the estimated break-even month.
- **Hover-to-Ask Contextual Q&A**
  - Hover over any report card (*"Click for further information"*) and click to open a focused AI Q&A modal grounded in that exact section. All Q&A threads are saved per idea.
- **Evidence & Sources (Anti-Hallucination)**
  - Claims include source snippets, external links, and confidence badges (`High`, `Medium`, `Needs Validation`).
- **Actionable Demand Validation Playbook**
  - Generates a 5-question customer interview script, landing-page smoke-test copy, and an interactive validation checklist saved per idea.
- **Auth, Profile Idea Counter & Side-by-Side Comparison**
  - Email/password authentication + **1-Click Guest / Instant Demo** (pre-seeded with sample ideas).
  - Top-right **Profile Icon** displays **Unique Ideas Analyzed** → opens **Idea History** with **Compare 2 Ideas** side-by-side charts and tables.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend & API** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| **Data Visualization** | Recharts, Lucide React |
| **Database & ORM** | SQLite + Prisma ORM |
| **Authentication** | HTTP-only JWT cookies (`jose`), `bcryptjs`, 1-Click Demo Mode |
| **AI Engine (Open-Source)** | Hugging Face Router API (`Qwen/Qwen2.5-72B-Instruct`) + Smart Fallback Engine |
| **Live Web Evidence** | DuckDuckGo Instant Answer API |

---

## Architecture Pipeline

```text
[1. Auth & Profile] ──► Login / Sign Up / 1-Click Instant Demo
        │
        ▼
[2. Step 1: Check Idea] ──► POST /api/ideas/research (scope check + web evidence)
        │
        ▼
[3. Step 2: Review & Add Sources] ──► Founder approves/excludes/adds sources
        │
        ▼
[4. Step 3: Synthesize Report] ──► POST /api/ideas (Hugging Face LLM + SQLite)
        │
        ├──► Review, Correct & Approve ──► Live score & break-even recalculation
        ├──► Click Any Card ──► Contextual AI Q&A saved to Idea History
        └──► Profile Icon ──► Unique Idea Count ──► Idea History & 2-Idea Compare
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your Hugging Face token (optional—without `HF_TOKEN`, Tijarat runs in Smart Fallback mode automatically):
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
HF_TOKEN="hf_your_token_here"
HF_MODEL="Qwen/Qwen2.5-72B-Instruct"
```

### 3. Initialize the SQLite Database
```bash
npx prisma generate
npx prisma db push
```

### 4. Run the Development Server
```bash
npm run dev
```
Open `http://localhost:3000` and click **1-Click Guest / Instant Demo** or create a founder account.

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/        # login, register, demo, logout, me
│   │   └── ideas/       # CRUD, /research pre-check, /[id]/qa drill-down
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AuthModal.tsx
│   ├── IdeaHistoryView.tsx
│   ├── IdeaIntakeForm.tsx
│   ├── LoginPage.tsx
│   ├── Navbar.tsx
│   ├── QaDrawer.tsx
│   └── ReportView.tsx
├── lib/
│   ├── auth.ts
│   ├── demo-seed.ts
│   ├── huggingface.ts
│   ├── prisma.ts
│   ├── recalculate.ts
│   ├── research.ts
│   └── serializers.ts
└── types/
    └── vyvsay.ts
```

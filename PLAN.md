# Collectly — Business Plan

## 1. What We're Building

**Collectly** — AI-powered invoice follow-up and promise-to-pay tracker for B2B service firms.

Small agencies, consultancies, freelancers, and subcontractors send invoices and then chase payments manually over email and WhatsApp. Collectly automates the entire follow-up sequence, tracks promise-to-pay commitments, escalates overdue accounts, and surfaces a real-time cash-flow dashboard.

**Tagline:** Stop chasing. Start collecting.

---

## 2. Why This Idea (2027 Market Case)

### The Pain
- Small B2B firms spend 5–15 hours/week chasing unpaid invoices
- Involuntary churn from failed payments costs subscription businesses ~5–10% revenue
- "Awkward follow-up" is the #1 reason small businesses delay collections
- 64% of small businesses experience cash flow problems from late payments

### The Data (why this ranks #2 for 2027)

| Signal | Value | Source |
|--------|-------|--------|
| Demand per product | 13.8 high/critical feature requests | BigIdeasDB / Capterra |
| Micro-SaaS saturation | 13.5% (low = open market) | Stripe Index |
| B2B median revenue/subscription | $29 vs $8 for B2C | TrustMRR (n=1,492) |
| Category growth | Fintech SaaS among top growers | Multiple 2026 reports |
| Existing competitor revenue | AR automation tools at $500K–$5M ARR | BigIdeasDB validation |

### Why Vertical + AI Wins in 2027
- Horizontal CRM/tools are commoditized
- AI agents that *do the work* (send follow-ups, negotiate, reconcile) beat dashboards
- Buyers want outcome-based pricing: pay per invoice chased, not per seat
- Workflow depth (integrations, payment history, escalation logic) is the moat

---

## 3. Target Customer

**Primary:** Small B2B service firms (2–50 employees)
- Marketing/creative agencies
- Consultancies (management, engineering, design)
- Subcontractors and field service businesses
- Freelancers and solo practitioners billing $10K+/month

**Secondary:** Accounting firms managing AR for their clients

**Buyer persona:**
- Founder, ops manager, or finance lead
- Already using QuickBooks / Xero / Wave
- Pain: "I know I'm owed money but I hate chasing it"
- Willing to pay $50–200/mo if it recovers even one extra invoice/month

---

## 4. Product Roadmap

### MVP (Months 1–3)
- Connect invoice data (QuickBooks, Xero, CSV import)
- AI-drafted follow-up emails (human approves before send)
- Payment status dashboard
- Overdue alerts and escalation schedule
- Promise-to-pay tracking

### V1 (Months 4–6)
- Multi-channel follow-ups (email, SMS, WhatsApp)
- AI voice/call summaries for phone collections
- Client-facing payment portal (pay in 1 click)
- Stripe / payment link integration
- Basic reporting and cash-flow forecast

### V2 (Months 7–12)
- AI negotiation agent (payment plans, settlements)
- Multi-currency support
- White-label for accounting firms
- API and webhooks
- Embedded finance: offer invoice financing / BNBN for B2B

---

## 5. Business Model

### Pricing (outcome-aligned)

| Plan | Price | Includes |
|------|-------|----------|
| **Starter** | $49/mo | 50 active invoices, email follow-ups, dashboard |
| **Growth** | $129/mo | 200 invoices, multi-channel, AI drafts, payment portal |
| **Pro** | $249/mo | Unlimited invoices, AI negotiation, API, white-label |
| **Enterprise** | Custom | Dedicated success, custom integrations, SLA |

### Revenue Streams
1. **Subscriptions** (primary) — 70% of revenue
2. **Transaction fees** — 1% on payments collected through Collectly (optional)
3. **Recovery commission** — 5–10% of "extra" recovered revenue (outcome pricing tier)
4. **White-label** — accounting firms resell at their own price

### Unit Economics (Target at scale)
- CAC: $200–400 (content + outbound + partner referrals)
- LTV: $3,000–6,000 (24–36 mo avg lifetime at $129/mo, <5% churn)
- LTV:CAC ratio: >10:1
- Gross margin: >85% (SaaS)

---

## 6. Go-To-Market Strategy

### Phase 1: Pre-Launch (Months -2 to 0)
- Landing page with waitlist + "recover your first invoice free" offer
- 50 customer discovery interviews (agencies, freelancers, accountants)
- Content: "The real cost of unpaid invoices" calculator + blog
- Build in public on Twitter/X and LinkedIn

### Phase 2: Launch (Months 1–3)
- Product Hunt + Hacker News launch
- Free tier: chase 10 invoices/month forever (viral loop)
- Partner with 5 accounting firms for co-marketing
- Cold outreach: 100 agencies/week with personalized Loom demos
- SEO: target "invoice follow-up software," "chase unpaid invoices," "AR automation for agencies"

### Phase 3: Growth (Months 4–12)
- Referral program: 1 month free for each referral
- Integration marketplace (QuickBooks, Xero, Stripe, HubSpot)
- Case studies with real recovery numbers
- Paid ads: LinkedIn + Google (bottom-funnel keywords)
- Community: "Cash Flow for Agencies" newsletter + Slack

### Phase 4: Scale (Year 2)
- Expand verticals: legal, healthcare billing, construction
- International (UK, EU, AU — huge late-payment pain)
- Embedded finance products
- Accounting firm channel partnerships (white-label)

---

## 7. Competitive Landscape

| Competitor | Weakness Collectly exploits |
|------------|----------------------------|
| **Chase** (invoice follow-up) | Email-only, no AI, no promise-to-pay |
| **Gusto/Bill.com** | Broad AP/AR, not focused on *chasing* |
| **Stripe Billing** | Payment collection, not follow-up sequences |
| ** spreadsheets + Gmail** | The status quo — manual, inconsistent, awkward |
| **Debt collectors** | Expensive (25–50%), reputation damage, last resort |

**Our edge:** AI-first follow-up + promise-to-pay intelligence + outcome pricing. We sit between "do nothing" and "hire a collector."

---

## 8. Team (Start Here)

### Phase 1: Solo / Co-founder (Months 0–6)
- **You:** CEO + product + sales (talking to customers daily)
- **AI coding agent (opencode):** build the product
- **Fractional designer:** brand + UI (or DIY with Figma + our brand kit)

### Phase 2: First Hires (Months 6–12)
- 1 full-stack engineer
- 1 customer success / support (part-time → full-time)
- 1 content marketer / SEO

### Phase 3: Scale (Year 2)
- VP Sales, solutions engineers, more engineers
- Total team: 8–15 people to hit $1M ARR

---

## 9. Tools & Tech Stack

### Product / Engineering

| Layer | Tool | Why |
|-------|------|-----|
| **Frontend** | Next.js (React) + Tailwind CSS | Fast to ship, great DX, SEO-friendly landing pages |
| **Backend** | Node.js (NestJS or Hono) | Same language as frontend, great for APIs |
| **Database** | PostgreSQL (Neon serverless) | Relational for invoices/customers; scales to zero when idle |
| **Auth** | Better Auth or Clerk | Fast setup, session management, org support |
| **AI / LLM** | OpenAI GPT or Anthropic Claude via API | Draft follow-ups, extract invoice data, negotiation scripts |
| **Email sending** | Resend or Postmark | Reliable transactional + follow-up email delivery |
| **SMS / WhatsApp** | Twilio | Multi-channel follow-ups (V1) |
| **Payments** | Stripe | Subscriptions + payment collection inside product |
| **File storage** | Cloudflare R2 or AWS S3 | Invoice PDFs, attachments |
| **Cron / queues** | BullMQ (Redis) | Scheduled follow-up sequences, retries |
| **Search** | MiniSearch or Meilisearch | Fast invoice/client search |

### AI Agent Workflow (How We Build)

| Tool | Role |
|------|------|
| **opencode** | Primary coding agent — writes features, refactors, tests |
| **GitHub** | Version control, issues, PRs, CI |
| **GitHub Actions** | Automated tests + deploys on push |
| **Playwright** | E2E tests (invoice flow, login, dashboard) |

### Design & Brand

| Tool | Role |
|------|------|
| **Canva** | Brand assets, social graphics, pitch decks, logo variations |
| **Figma** | Product UI design, design system, prototypes |
| **.design/ folder** | Source of truth for logos, tokens, brand guidelines |

### Business Operations

| Tool | Role |
|------|------|
| **Stripe** | Collectly's own billing + customer payment processing |
| **Notion** | Internal wiki, product specs, meeting notes |
| **Linear or GitHub Issues** | Task tracking and sprints |
| **Plausible or Umami** | Privacy-friendly website analytics |
| **PostHog** | Product analytics + feature flags + session replay |
| **Crisp or Intercom** | Customer support chat (launch) |
| **Cal.com** | Demo bookings with prospects |
| **Loom** | Personalized sales demos and onboarding videos |

### Growth & Marketing

| Tool | Role |
|------|------|
| **Framer or Next.js** | Landing page + blog (SEO) |
| **Plausible** | Analytics without cookie banners |
| **ConvertKit or Beehiiv** | Email newsletter ("Cash Flow for Agencies") |
| **Apollo or Smartlead** | Cold outreach for early B2B sales |
| **Twitter/X + LinkedIn** | Build-in-public, founder-led growth |
| **Product Hunt** | Launch day distribution |

### Infrastructure

| Tool | Role |
|------|------|
| **Vercel** | Frontend hosting + serverless functions |
| **Neon** | Serverless PostgreSQL |
| **Upstash** | Redis for queues/rate-limiting |
| **Cloudflare** | DNS, CDN, R2 storage |

### Estimated Monthly Tool Costs (Pre-Revenue)

| Category | Cost |
|----------|------|
| Vercel (Hobby) | $0 |
| Neon (Free tier) | $0 |
| Upstash (Free tier) | $0 |
| GitHub (Free) | $0 |
| Domain (collectly.com/.io) | ~$15/yr |
| Resend (Free tier) | $0 |
| Stripe | 2.9% + 30¢ per transaction (only when we get paid) |
| PostHog (Free tier) | $0 |
| Canva (Free tier) | $0 |
| **Total to launch** | **~$15/year + transaction fees** |

We keep fixed costs near zero until revenue. AI API costs (~$20–50/mo during dev) are the main variable expense.

---

## 10. Financial Projections (Conservative)

| Metric | Month 6 | Month 12 | Month 24 |
|--------|---------|----------|----------|
| Paying customers | 20 | 80 | 300 |
| MRR | $2,000 | $10,000 | $40,000 |
| ARR | $24,000 | $120,000 | $480,000 |
| Churn | <8% | <5% | <4% |
| Runway need | $15K | $40K | Funded or profitable |

**Break-even:** ~Month 10–14 with lean costs (solo founder + AI-built product)

**Exit options (Year 3–5):**
- $1M–5M ARR → acquisition by Bill.com, Stripe, FreshBooks, Xero ($8–12M valuation at 8–12x ARR)
- $5M+ ARR → raise growth capital or stay profitable independent

---

## 11. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Incumbents add AI follow-up | Move fast, own the niche workflow, build integrations moat |
| Low willingness to pay | Outcome pricing ("we only charge if we collect") |
| AI errors in customer emails | Human-in-the-loop approval by default; AI suggests, human sends |
| Data security (financial data) | SOC 2 from day 1 roadmap; encryption; minimal data retention |
| Slow sales cycle | Self-serve + free tier; reduce friction to first value |

---

## 12. Immediate Next Steps (This Week)

1. ✅ Create repo + brand identity (done)
2. ⬜ Validate: interview 10 agency owners / freelancers about invoice chasing
3. ⬜ Build landing page + waitlist (I can build this now)
4. ⬜ Build MVP dashboard skeleton (I can build this now)
5. ⬜ Set up Stripe test mode for payments
6. ⬜ Register collectly.com / collectly.io (check availability)

---

## 13. The Vision

**Year 1:** The go-to invoice follow-up tool for small B2B firms.
**Year 2:** Expand to full AR automation + embedded payments.
**Year 3:** The financial operating system for small service businesses — invoices, payments, financing, and cash-flow intelligence in one place.

We don't just chase invoices. We give small businesses their time and cash flow back.

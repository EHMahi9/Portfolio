# Ebnul Hasan Mahi — Software Engineering Portfolio

A production developer portfolio for **Ebnul Hasan Mahi**, a Software Engineering undergraduate (DIU) and Full-Stack & AI Systems Engineer based in Dhaka, Bangladesh.

Built with **React 18, TypeScript, Vite, and Vercel Serverless Functions**, highlighting verified full-stack products, deterministic AI/RAG engineering, security hardening, and automated test coverage.

---

## Featured Engineering Projects

### 1. [Hospital Doctor Duty Roster](https://hospital-doctor-duty-roster.vercel.app/)
- **Domain**: Healthcare Operations & Scheduling
- **Core Stack**: React, TypeScript, FastAPI, PostgreSQL, Docker
- **Summary**: Production scheduling platform featuring constraint-based shift conflict resolution, fairness scoring, leave workflows, clinic PDF/XLSX exports, and PostgreSQL schema migrations.

### 2. [Dr. Md. Momenul Islam Health Assistant](https://drmomenul.vercel.app/) *(Flagship)*
- **Domain**: Bilingual Clinical Information, Surgical Study & Neural Voice AI
- **Live App & Case Study**: [`drmomenul.vercel.app`](https://drmomenul.vercel.app/) · [Architecture Case Study](https://www.ebnulhasanmahi.me/projects/dr-momenul-islam)
- **Core Stack**: React, TypeScript, FastAPI, PostgreSQL 16 TLS, Docker, Nginx, `multilingual-e5-small`, `bge-reranker-v2-m3`, `OpenVoiceV2`, `IndicF5`
- **Summary**: Hybrid live platform combining free anonymous public NHS guidance (`14` topics, `119` chunks across Bangla, Banglish & English) with RBAC-gated Extractive Surgical Study Mode (`7,962` chunks from Ward Notes & Bailey & Love, 5-turn atomic SQL quota ledger) and a neural voice tribute sidecar—backed by 120+ automated safety, RBAC, retrieval, and voice tests.

### 3. [Multi-AI Autonomous Council](https://github.com/EHMahi9/Multi-AI-Orchestrator)
- **Domain**: AI Orchestration & Verification Cockpit
- **Core Stack**: Electron, TypeScript, React 19, Node.js, Security
- **Summary**: Desktop workstation coordinating ChatGPT, Gemini, DeepSeek, and Claude in a blind cross-critique Council-MoA with canonical `PathGuard` containment and 133 passing automated tests.

### Supporting Projects
- **[NoboGhat](https://noboghatbangladesh.vercel.app/):** Inland waterway logistics platform (Next.js, Spring Boot, MySQL, JWT) with row-locked cargo capacity tracking.
- **[StudyPDF](https://github.com/EHMahi9/StudyPDF):** Client-side Markdown/KaTeX/Bengali-shaped Active Recall PDF engine verified by 53 automated Vitest tests.
- **[HeliosTrack](https://helios-track-distributed-solar-moni.vercel.app/):** Real-time solar telemetry dashboard (Node.js, Socket.io 5s updates, MySQL, Chart.js).

---

## Technical Architecture

- **Frontend**: React 18, TypeScript, Vite with SSR prerendering (`scripts/prerender-routes.cjs`) for `/`, `/resume`, and `/projects/dr-momenul-islam`
- **Typography & Styling**: Inter + JetBrains Mono, custom CSS property system with light/dark persistence
- **API & Security**: Hardened serverless handlers (`api/contact.js`, `api/quick-audit.js`) with SSRF DNS/IP validation, bounded response streaming, rate limiting, Turnstile verification, and strict CSP/security headers (`vercel.json`)

---

## Development & Verification

```bash
npm install
npm run dev
npm test
node --test tools/api-security.test.js
npm run build
npm run preview
```

---

## License & Attribution

Designed and developed by **Ebnul Hasan Mahi**.

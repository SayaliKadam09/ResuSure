# VeriProof — The Resume Signal-to-Noise & Proof-of-Work Auditor

> **Stop Hiring ChatGPT. Start Verifying Real Builders.**  
> Built for **Campus & Industries | Build Smarter Ecosystems** — bridging **Campus Placement Preparation** and **Industry Hiring Workflows**.

---

## 1. Problem Statement

Generative AI tools have flooded campus placement drives and entry-level hiring funnels with homogenous, buzzword-heavy resumes (*"spearheaded cross-functional synergy"*, *"leveraged cutting-edge AI-powered microservices"*, *"improved efficiency by 85%"*).

- **For Campus Placement Cells & Students:** Students copy LLM-generated bullet templates that look polished on paper but collapse immediately under live technical interrogation.
- **For Industry Recruiters & Engineering Managers:** Hiring teams waste hours screening candidates whose resumes conceal missing baselines, shallow architectural understanding, and unverified scale claims.

---

## 2. Chosen Vertical

**Hybrid: Campus Placement Preparation & Industry Hiring Automation**

VeriProof serves both sides of the hiring ecosystem in one deterministic tool:
1. **Students / Placement Prep:** Audit your resume before submitting, strip AI clichés via the **"De-Slop" Rewrite Coach**, and rehearse defending your boldest claims under a **30-second countdown drill**.
2. **Recruiters / Technical Interviewers:** Run instant **Authenticity X-Rays**, compare two candidates head-to-head in the **Recruiter Arena**, and auto-generate targeted **Lie-Detector Trap Questions** from a candidate's exact bullet points.

---

## 3. Solution & Approach

VeriProof executes **100% client-side deterministic NLP heuristics** in the browser with **zero API keys**, **zero external backend calls**, and **sub-second audit latency**.

### Core Modules
1. **Authenticity X-Ray (`src/utils/analyzer.ts`)**
   - **Lexical Cliché Extraction:** Matches multi-word LLM tells, inflated verbs, hype adjectives, and soft-skill boilerplate (`🔴 AI Slop`).
   - **Claim Verification:** Flags unsupported percentage gains, absolute multipliers (`10x`, `100%`), and vague scale claims (`millions of users`) lacking baselines (`🟡 Unverified Claims`).
   - **Proof-of-Work Telemetry:** Detects concrete measurement units (`ms`, `p95`/`p99`, `req/s`, `KB`/`MB`/`GB`), before→after deltas (`from 340ms to 19ms`), public artifact links (`github.com/...`), and systems primitives (`Redis`, `PgBouncer`, `B-tree`, `k6`, `OpenTelemetry`) (`🟢 Verified Proof`).
   - **Signal-to-Noise Formula:**
     ```text
     SignalToNoise = clamp(
       44 + ProofTelemetry(units, baselines, uniqueTechStack) - (AI_Slop * 6.2 + Unverified * 4.8),
       4,
       98
     )
     ```
   - **"De-Slop" Rewrite Coach:** Ranks the top 3 weakest bullets by `(slopHits * 3 + unverifiedHits * 2.5 - proofHits * 1.5)` and pairs each with a domain-matched, metrics-first rewrite template.

2. **Recruiter Arena (`src/components/RecruiterArenaTab.tsx`)**
   - Live split-screen comparison across **Metric Density**, **Tech Depth**, **Originality**, and **Cliché Resistance**, accompanied by an automated **Hiring Committee Verdict**.

3. **5-Question "Lie-Detector" Defense Drill (`src/utils/drillGenerator.ts`)**
   - Automatically extracts the 5 boldest or least substantiated lines from the active resume and generates 5 skeptical hiring-manager trap questions tailored to those exact claims.
   - Includes a **30-second countdown timer** per question and a deterministic **Credibility Grader** that rewards concrete technical nouns, numerical measurements, and causal reasoning markers (`because`, `measured`, `trade-off`, `bottleneck`) while penalizing vague hedging (`basically`, `kind of`, `just used`, `somehow`).

---

## 4. Technology Stack

- **Frontend Framework:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS (Dark-Mode Cyber/Editorial UI)
- **Icons:** Lucide React
- **NLP & Scoring Engine:** Pure TypeScript deterministic regex/lexical pipeline (zero external LLM APIs, zero runtime database)

---

## 5. Key Assumptions

1. **Plain-Text / Markdown Resume Input:** Users paste resume text or upload `.txt`/`.md` files directly in the browser; PDF binary parsing is intentionally omitted to keep bundle size ultra-light (`< 1 MB` source repo) and zero-dependency.
2. **Heuristic Scoring Transparency:** Deterministic rules prioritize *explainability* and *zero-latency reproducibility* over opaque probabilistic LLM scoring. Every flagged phrase displays the exact rule reason on hover/click.
3. **English Technical Resume Corpus:** Cliché dictionaries, telemetry unit regexes, and causal defense markers are tuned for English software/engineering resumes.

---

## 6. Local Setup & Deployment Guide

### Prerequisites
- Node.js 18+ and npm

### Local Development
```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Type-check and build production bundle
npm run build

# 4. Preview production build locally
npm run preview
```

### One-Click Deployment (Vercel / Netlify)
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** None required (`0` API keys)

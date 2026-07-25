# 🚀 AI CareerPilot

**An AI-powered career preparation platform** — resume analysis, AI-generated mock interviews, job search, and performance analytics, all in one place.

Built to help students and job-seekers prepare smarter: analyze your resume against a target role, practice with AI-generated interview questions (personal development or company-specific), search live job openings, and track your progress over time — all backed by a secure, anti-cheating-aware testing environment.

---

## 📁 Repository Structure

```
AI-CareerPilot/
├── Frontend/           # React + Vite client application
└── BackendCode/        # Spring Boot REST API
```

This is a **monorepo** — both the client and server live here, deployed independently (frontend on Vercel, backend on Render).

🔗 **Live demo:** [ai-career-pilot-five.vercel.app](https://ai-career-pilot-five.vercel.app/)

---

## ✨ Features

### 📄 Resume Intelligence
- Upload and store resumes securely (stored as bytes in PostgreSQL — no filesystem dependency, survives redeploys)
- AI-powered **ATS score** analysis against any target role
- Skill-gap detection with **missing skills**, **strengths**, **areas for improvement**, and **actionable recommendations**
- Manage multiple saved resumes with quick switch/delete

### 🎯 AI Mock Interviews
- **Two tracks**: Personal Development (resume-based) or Company-Specific (role + target company simulation)
- Auto-generated **MCQ, fill-in-the-blank, and short-answer** questions via Gemini
- Full **exam-hall integrity mode**:
  - 🖥️ Fullscreen enforcement with exit detection
  - 🔒 Tab-switch / window-blur detection
  - 🚫 Copy/paste and right-click disabled
  - ⌨️ Devtools shortcut interception
  - ⏱️ Auto-submit on timeout, violation, or page abandonment
- Question-by-question evaluation with **explanations for both correct and incorrect answers**
- Full audit trail: `COMPLETED`, `ABANDONED`, or `TERMINATED_CHEATING` states, all visible in history — nothing silently disappears

### 💼 Job Search
- Live job search via the **Adzuna API**, with role, location, skill, and experience-range filtering
- **Redis-backed caching** (7-day TTL) to minimize external API calls
- Per-user, per-search history — automatically expires in sync with the underlying cached data (no stale local state)
- Skill-match scoring against your resume
- Export results to **CSV** or **PDF**
- Live search-term highlighting across results

### 📊 Analytics & Insights
- Animated score rings for average/best performance
- Interactive performance trend chart, grouped by day / week / month / year
- Full interview/Test history browser, including flagged/incomplete attempts
- **Integrity dashboard**: violation counts, breakdown by type, and direct links to affected test evaluations

### 🔐 Authentication & Security
- Session-based authentication with protected routes
- Per-user data isolation across resumes, tests, and job search history
- CORS configured centrally for cross-origin frontend/backend deployment

### 🌗 UI/UX
- Full **dark/light theme** support
- Fully responsive — desktop, tablet, and mobile (including large-phone and small-phone tiers)
- Smooth, purposeful animation via Framer Motion (score rings, page transitions, progress bars)

---

## 🛠️ Tech Stack

### Frontend (`/frontend`)
| Layer | Technology |
|---|---|
| Framework | React (Vite) |
| Routing | React Router |
| Animation | Framer Motion |
| Icons | Lucide React |
| PDF export | jsPDF |
| Styling | Custom CSS (CSS variables for theming) |

### Backend (`/BackendCode`)
| Layer | Technology |
|---|---|
| Framework | Spring Boot |
| Database | PostgreSQL (hosted on [Neon](https://neon.tech)) |
| ORM | Spring Data JPA / Hibernate |
| Caching | Redis (hosted on [Upstash](https://upstash.com)) |
| AI | Google Gemini API |
| Job Data | Adzuna API |
| Build | Maven |
| Containerization | Docker |
### Infrastructure
| Service | Role |
|---|---|
| **Render** | Backend hosting (Docker-based deployment) |
| **Vercel** | Frontend hosting |
| **Neon** | Managed PostgreSQL |
| **Upstash** | Managed Redis |

---

## 🏗️ Architecture Highlights

- **Stateless, cache-aware job search** — search results are hashed by query parameters and cached in Redis; identical searches within the TTL window skip the external API entirely.
- **LLM output hardening** — every Gemini call that expects structured JSON goes through a retry-with-validation wrapper, since LLM output is non-deterministic. This prevents intermittent parse failures from surfacing as user-facing errors.
- **Timezone-safe timestamps** — all persisted timestamps use `Instant` (UTC-anchored), not `LocalDateTime`, so test timers and history remain accurate regardless of where the server or the user's browser is located.
- **Byte-based file storage** — resumes are stored as `BLOB`/`bytea` data directly in the database rather than on disk, ensuring uploaded files survive container restarts and redeployments on ephemeral-filesystem hosting.
- **Exam integrity by design** — mock test state transitions (`IN_PROGRESS → COMPLETED / ABANDONED / TERMINATED_CHEATING`) are enforced server-side, not just in the UI, so a client-side bypass can't fake a clean completion.
- **Containerized backend** — the Spring Boot application is packaged with Docker, ensuring consistent development, testing, and deployment environments across local machines and cloud hosting.
---

## 🚀 Getting Started

### Prerequisites
- Node.js (18+) and npm
- JDK 17+
- A PostgreSQL instance (e.g., Neon)
- A Redis instance (e.g., Upstash)
- API keys: Google Gemini, Adzuna

### Backend Setup
```bash
cd BackendCode
# Configure application.properties with your DB, Redis, and API credentials
./mvnw clean install
./mvnw spring-boot:run
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

Both the frontend and backend rely on environment variables for credentials and endpoints — **never commit real secrets to the repository**.

Configure the required values in:
- **Backend:** `src/main/resources/application.properties`
- **Frontend:** `.env`

See the backend `application.properties` and frontend `.env` configuration for the full list of required values, including:
- PostgreSQL database connection
- Redis connection
- Google Gemini API key
- Adzuna App ID and App Key
- Backend API URL
---

## 📌 Project Status

🚧 **Actively Developed**

AI CareerPilot is continuously evolving with new features, performance improvements, and architectural enhancements. The project serves as a real-world full-stack application demonstrating AI integration, cloud-native deployment, scalable backend design, secure authentication, caching strategies, and modern frontend development.

---

## 📄 Copyright & Usage

© 2026 Atharva Karemore. All rights reserved.

This project was developed as a personal academic and portfolio project. The source code is publicly available for learning, reference, and demonstration purposes.
You may view the project and learn from its implementation, but you may not copy, redistribute, or use substantial portions of the source code for commercial purposes without prior permission from the author.

<p align="center">Built with focus on real engineering tradeoffs — not just feature checkboxes.</p>
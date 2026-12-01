# GitTogether — Complete Viva Storytelling, Architecture & Tech Stack Guide

> **Tagline:** *"From 'I Want to Participate' to 'We Are Ready to Build' — An AI-Assisted, Consent-Based Hackathon Team Formation & Collaboration Platform."*

This guide prepares you to explain **GitTogether** to your external examiner in a **confident storytelling flow** — starting from onboarding & AI resume parsing, moving through every product feature, and finishing with a crystal-clear **System Architecture & Tech Stack** breakdown.

---

## 1. The 30-Second Opening Hook (Start Like a Product Founder)

> *"Sir/Ma'am, every college student wants to participate in hackathons, but the biggest bottleneck isn't coding — it's **team formation**. Today, students spam WhatsApp and Discord groups like 'Frontend dev here, anyone need a member?' Half the time, 3 designers team up with zero backend developers, teammates ghost mid-hackathon, or teams argue over IP and project ownership.*
>
> *We built **GitTogether** to solve this end-to-end: **AI Resume Onboarding → Squad-Fit Matching → Real-Time Chat → Hackathon Radar & Calendar Sync → Team Balance Analytics → Live Digital Team Contract → AI Idea Forge.***"

---

## 2. The End-to-End Storytelling Walkthrough (Follow "Aarav's Journey")

### Chapter 1: Frictionless Entry (`Landing` → `AuthPage`)
* **Routes:** `/` → `/auth`
* **Story:** Aarav clicks **"Start Matching"**. He can sign in with **1-Click Google Auth** (Firebase OAuth → backend `/api/google-login`) or **Create Account / Sign In** via Email + Password (`/api/signup`, `/api/login` using `bcryptjs` + 24h JWT).
* **Technical Polish:** `AuthContext` decodes and checks JWT `exp` on load, automatically clearing expired tokens so users never see broken 403 states. New accounts route straight to `/onboarding` (`isOnboarded: false`), while onboarded users go to `/dashboard`.

---

### Chapter 2: The Magic Moment — AI Resume Parsing & Onboarding (`/onboarding`)
*(Highlight this first if the examiner asks what makes onboarding fast & smart!)*

Instead of forcing students through tedious forms, Step 2 accepts a **PDF Resume** (or 1-click **"Test live extraction with Sample Resume"** for instant demos) and runs our **3-Layer Hybrid Extraction Pipeline** (`POST /api/resume/parse`):

1. **In-Memory Upload (`multer.memoryStorage`, 5 MB limit):**
   * The PDF stays in RAM (`req.file.buffer`) — no temporary disk files.
2. **Layer 1 — Text Extraction (`pdf-parse`):**
   * Extracts raw text from the PDF buffer.
3. **Layer 2 — Instant Deterministic Heuristic Extractor (`< 10 ms`):**
   * Scans 80+ curated tech keywords (`React`, `TypeScript`, `Node.js`, `Python`, `MongoDB`, `Docker`, etc.), extracts `GitHub` and `LinkedIn` URLs via regex, and infers the primary role (`Frontend`, `Backend`, `AI/ML`, `FullStack`, etc.).
4. **Layer 3 — Google Gemini Flash Enrichment + Native PDF Fallback:**
   * Calls **Google Gemini Flash** (`responseMimeType: "application/json"`, `4.5 s` timeout) to extract `{ name, college, role, bio, github, linkedin, portfolio, skills }` and merges cleanly with heuristic results.
   * **Fault Tolerance:** If `pdf-parse` fails on a Canva-exported or scanned PDF (`bad XRef entry` / <25 chars), `parseResumeFromPdfBuffer` falls back to Gemini's native PDF reader + raw PDF operator text scanner.
5. **Fast Final Save (`POST /api/onboarding`):**
   * Step 1 captures Name, College (with **OpenStreetMap Nominatim** geocoding to `[lng, lat]` GeoJSON coordinates), Role, and Bio.
   * Step 2 shows the **AI Extracted Profile Preview** (Role badge, auto-filled links, and skill pills) right away.
   * Step 3 sets **Hackathon Mode** (`Beast` 🔥 / `Chill` ☕ / `Newbie` 🎓).
   * Step 4 lets Aarav refine his skill tags and passes `skipAiParsing: "true"` to `/api/onboarding`, saving to MongoDB in **~100 ms** without re-parsing!

---

### Chapter 3: Smart Discovery, Squad Fit & Real-Time Chat (`/dashboard`)
* **Discovery & Ranking (`Squad Score`):**
  * Candidates are scored against Aarav's stack using **set-theoretic skill-gap complementarity** ($C \setminus U$ — skills the candidate brings that Aarav lacks + role-diversity bonus).
  * Each card displays **`XX% Squad Fit`** and **`Fills gap: Node.js, Docker`** (plus a full **"Why You Match"** breakdown inside the profile modal).
* **Filtering, Shortcuts & Search:**
  * Role filter pills (`All`, `Frontend`, `Backend`, `FullStack`, `AI/ML`, `Design`), **Same Campus** filter (with MongoDB GeoJSON `2dsphere` `/api/users/nearby` support), **Keyboard Shortcuts** (`←` Pass, `→` Connect), **Restore Deck** (`POST /api/users/reset-swipes`), and global **Search** (`UserSearch`) accessible from any sidebar page.
* **Mutual Consent Swipe & Socket.io:**
  * Swipes hit `POST /api/swipe`. Left swipes store `swipedLeft`. Right swipes store `swipedRight`; only when **both** users swipe right does MongoDB record a mutual match and Socket.io emits `match_found` — triggering the **"IT'S A MATCH!"** confetti celebration!
  * **Connections Drawer (`MatchesSidebar`)** shows searchable **Matches**, **Received Requests**, and **Sent Requests** (`GET /api/requests`), and opens **Real-Time 1-on-1 Chat** (`ChatInterface`) with MongoDB message history and file attachments (`POST /api/upload-chat-file`).

---

### Chapter 4: Hackathon Radar & Synced Schedule (`/dashboard/hackathons` & `/dashboard/calendar`)
* **Hackathon Radar:** Calls `GET /api/live-hackathons` (`findHack.js` powered by Gemini Flash + curated India hackathon fallback) with **24-hour localStorage caching** and status filters (`All`, `Live`, `Open`, `Upcoming`).
* **One-Click Calendar Sync:** Clicking **"Save"** on a hackathon calls `POST /api/calendar`, which also creates a dated `Event` in MongoDB so it appears immediately in **My Calendar**.
* **My Calendar Features:** Interactive date picker with highlighted event days, **Countdown Badges** (`Today`, `Tomorrow`, `In Xd`), type filter pills (`All`, `Hackathon`, `Meeting`, `Deadline`), notes support, and **1-Click `.ICS` Calendar Export** (opens in Google Calendar / Outlook / Apple Calendar!).

---

### Chapter 5: Team Balance Analytics (`/dashboard/team-analysis`)
* Combines **your own profile** (`/api/user/me`) + **your matched squad** (`/api/matches`) to plot a 6-axis **Recharts Radar Chart** (`Frontend`, `Backend`, `Design`, `DevOps`, `AI`, `Communication`).
* Displays **Squad Score / 100**, **Domain Coverage** pills (`Backend: 50%`, etc.), actionable gap insights, and 1-click navigation buttons (**`Idea Forge →`** and **`Team Contract →`**).

---

### Chapter 6: Real-Time Digital Team Contract & Karma Score (`/dashboard/contract`)
* **Team Formation:** Turn matches into an official team (`POST /api/team/create`), notifying teammates via Socket.io (`team_formed`).
* **Live Co-Editing:** Teammates join Socket.io room `team_<teamId>`. Edits to **Article I (Roles & Responsibilities)** and **Article II (IP Ownership & Decision Rules)** broadcast instantly (`PUT /api/team/:teamId/contract` → `contract_updated`).
* **Digital Signing & Lock:** **Article III** tracks a **Live Signature Progress Bar** (`Signed: X / Y`). Once all members sign (`POST /api/team/:teamId/sign`), the contract locks (`status: "Signed"`), unlocking **A4 PDF Print/Export** and **One-Click GitHub Repo** creation (`POST /api/team/:teamId/github-repo` with GitHub New Repo template fallback).
* **Karma Score Accountability:** Every user starts at **100 Karma**. Leaving a `Signed` team (`DELETE /api/team/leave`) deducts **-20 Karma** server-side.

---

### Chapter 7: The Idea Forge (`/dashboard/ideas`)
* Auto-loads **your skills + matched teammates' skills** and adapts team size (`1–6`).
* `aiService.js` adjusts Gemini Flash prompt architecture based on squad size (low-code/API mashups for 1–2 devs vs multi-platform ecosystems for 4+ devs).
* Each Blueprint modal includes Executive Summary, Core Features, Tech Stack, **Add Milestone to Calendar** (syncs straight to `MyCalendar`), and **Initialize Repository** (copies Markdown blueprint & opens GitHub New Repo pre-filled).

---

## 3. Complete System Architecture

```
+-----------------------------------------------------------------------------+
|                     CLIENT LAYER (React 18 + Vite + TS)                     |
|  Pages: Landing, AuthPage, Onboarding, Dashboard, HackathonPage,            |
|         MyCalendar, IdeaSpark, TeamAnalysis, TeamAgreement, Settings        |
|  State: AuthContext (JWT validation), React Router v6, Socket.io Client     |
|  UI:    Tailwind CSS, shadcn/ui (Radix), Framer Motion, Recharts, Sonner    |
+--------------------------------------+--------------------------------------+
                                       |
                        HTTPS REST + WebSocket (Socket.io)
                                       |
+--------------------------------------v--------------------------------------+
|                   API & REAL-TIME LAYER (Node.js + Express 5)               |
|  • Middleware: CORS allowlist, express.json, verifyToken (JWT)              |
|  • Upload:     Multer memoryStorage (5 MB PDF & chat attachments)           |
|  • Socket.io:  Personal rooms (userId) + Team rooms (team_<teamId>)         |
|  • Routes:                                                                  |
|      Auth:       POST /api/signup, /api/login, /api/google-login            |
|      Onboarding: POST /api/resume/parse, POST /api/onboarding               |
|      Matching:   GET /api/users, /api/users/nearby, /api/requests,          |
|                  POST /api/swipe, POST /api/users/reset-swipes,             |
|                  GET /api/matches, DELETE /api/matches/:partnerId           |
|      Collab:     GET /api/messages/:partnerId, POST /api/upload-chat-file,  |
|                  GET /api/team, POST /api/team/create,                      |
|                  PUT /api/team/:id/contract, POST /api/team/:id/sign,       |
|                  POST /api/team/:id/github-repo, DELETE /api/team/leave     |
|      AI & Plan:  POST /api/idea-spark, GET /api/live-hackathons,            |
|                  POST /api/calendar, GET/POST/DELETE /api/events            |
+------------------+-----------------------------------+----------------------+
                   |                                   |
                   v                                   v
+--------------------------------------+  +-----------------------------------+
|      DATABASE LAYER (MongoDB)        |  |   EXTERNAL AI & GEO SERVICES      |
|  Collections (Mongoose):             |  |  • Google Gemini Flash API        |
|  • users (GeoJSON 2dsphere index,    |  |    - Resume JSON & PDF vision     |
|    skills[], swipedRight/Left,       |  |    - Hackathon Radar discovery    |
|    matches[], karmaScore, resume)    |  |    - Idea Forge blueprints        |
|  • teams (members[], embedded        |  |  • Firebase Auth (Google OAuth)   |
|    agreement w/ signedMembers[])     |  |  • OpenStreetMap Nominatim        |
|  • messages (sender, receiver, ts)   |  |    (College geocoding lat/lng)    |
|  • events & calendars (userId, date) |  |  • GitHub REST API (optional)     |
+--------------------------------------+  +-----------------------------------+
```

---

## 4. Detailed Tech Stack & "Why We Chose It" (Examiner Q&A Ready)

| Layer | Technology | Purpose in GitTogether | Why This Choice? |
|---|---|---|---|
| **Frontend Framework** | **React 18 + TypeScript + Vite** | Modular component UI, type-safe API payloads, instant HMR & production bundling (`esbuild` strips `console`/`debugger` in prod). | Faster dev/build than CRA; TypeScript prevents runtime shape mismatches across pages. |
| **Styling & Motion** | **Tailwind CSS + shadcn/ui (Radix) + Framer Motion** | Dark cyberpunk glassmorphism, accessible modals/selects, spring swipe card physics & `useMotionValue` drag gestures. | Full ownership of accessible UI primitives + 60fps gesture-driven swipe cards. |
| **Data Visualization** | **Recharts (`RadarChart`)** | 6-axis squad technical balance visualization on `TeamAnalysis`. | Declarative React SVG charts that resize responsively out of the box. |
| **Backend Runtime** | **Node.js + Express 5** | RESTful API server handling auth, matching, team contracts, AI orchestration, and static `/uploads`. | Unified JS/TS ecosystem with non-blocking async I/O ideal for concurrent WebSocket + AI calls. |
| **Real-Time Engine** | **Socket.io v4** | Instant match popups (`match_found`), 1-on-1 chat (`send_message` / `receive_message`), and live team contract sync (`contract_updated`, `member_signed`, `team_formed`). | Automatic room management (`join_room`, `join_team`) and reconnection support without manual WS framing. |
| **Database** | **MongoDB + Mongoose (`2dsphere`)** | Stores user profiles, skill arrays, swipe graphs, embedded team agreements, chat logs, and calendar events. | Document model maps naturally to nested `agreement.memberDetails` & `skills[]`, and `2dsphere` supports native `$near` geospatial queries. |
| **Resume & AI Engine** | **`pdf-parse` + `multer` + `@google/generative-ai` (Gemini Flash)** | Extracts PDF text in memory, runs <10 ms heuristic skill/URL scan, enriches via Gemini JSON mode (`4.5 s` timeout) with native PDF fallback. | Hybrid AI + deterministic design guarantees sub-second response and 100% uptime even under API latency/rate limits. |
| **Auth & Security** | **Firebase Google OAuth + `jsonwebtoken` + `bcryptjs`** | Password hashing (12 salt rounds), 24h signed JWTs checked by `verifyToken` middleware, and Google popup login. | Combines effortless Google onboarding with stateless API authorization. |
| **Geolocation** | **OpenStreetMap Nominatim API** | Autocompletes colleges and resolves `[longitude, latitude]` without requiring a paid Google Maps billing key. | Free, open-data geocoding integrated directly with MongoDB GeoJSON. |

---

## 5. Top 10 Quick-Fire Viva Q&A

1. **Q: How does resume parsing work and why is there zero delay now?**
   * **A:** Step 2 calls a dedicated `POST /api/resume/parse` route (instead of running onboarding twice). It extracts PDF text via `pdf-parse`, runs a `<10 ms` regex/dictionary scan over 80+ technologies and URLs, and enriches via Gemini Flash (`4.5 s` timeout, JSON mode) with a `parseResumeFromPdfBuffer` fallback for non-standard PDFs. Step 4 final submit sets `skipAiParsing: "true"` and finishes in ~100 ms.
2. **Q: How is Squad Score calculated?**
   * **A:** Set-theoretic skill-gap complementarity ($C \setminus U$: counting skills the candidate brings that the current user lacks) + role-diversity bonus + shared-stack synergy, surfaced right on each `SwipeCard` (`Fills gap: ...`).
3. **Q: How do you prevent ghosting after team formation?**
   * **A:** Digital Team Agreements lock roles, IP rules, and decision rules once signed by all members, and leaving a `Signed` team deducts **20 Karma points** server-side.
4. **Q: How does location-based matching work?**
   * **A:** Nominatim resolves college coordinates into MongoDB GeoJSON `Point` (`[lng, lat]`) indexed with `2dsphere`, queried via `$near`.
5. **Q: What happens if Gemini API hits a quota limit during a demo?**
   * **A:** Every AI module has a strict timeout + deterministic fallback: Resume Parsing falls back to the 80-skill heuristic + PDF buffer extractor; Idea Spark uses `FALLBACK_IDEAS`; Hackathon Radar uses curated India hackathons + 24h caching.
6. **Q: How are real-time updates scoped so messages don't leak?**
   * **A:** Each socket joins `join_room(userId)` for personal matches/DMs and `join_team("team_" + teamId)` for team contracts, verified by JWT on REST writes.
7. **Q: How does Hackathon Radar sync with My Calendar?**
   * **A:** Saving a hackathon (`POST /api/calendar`) writes to both `Calendar` and `Event` (`type: "Hackathon"`) collections, and `MyCalendar` also supports `.ics` export for external calendars.
8. **Q: How do you ensure browser console cleanliness in production?**
   * **A:** All debug `console` logs were removed from `client/src`, Radix dialogs include `DialogDescription`, `SwipeCard` converts base64 PDFs to `Blob` URLs safely, and `vite.config.ts` drops `console` and `debugger` in production builds.
9. **Q: Why store small PDFs as Data URLs instead of local disk?**
   * **A:** Ephemeral cloud containers wipe local `uploads/` on restart; capping at 5 MB Data URLs guarantees persistence across restarts.
10. **Q: How does Team Balance help before coding starts?**
    * **A:** It combines the user's own profile + matched teammates into a 6-axis Recharts Radar Chart, highlights domain gaps (e.g., missing Backend), and links straight to Idea Forge and Team Contract.

---

## 6. 5-Minute Live Demo Script

1. **Landing (`/`) → Auth (`/auth`):** Explain the WhatsApp-group chaos problem → click **Create Account** (or Google Login) to jump into fresh onboarding.
2. **Onboarding (`/onboarding`):**
   * **Step 1:** Type Name, pick College from dropdown (sets GeoJSON coords), Role, Bio.
   * **Step 2:** Click **"Test live extraction with Sample Resume"** (or drop any PDF) → show **<1s extraction** + **AI Extracted Profile Preview** chips & auto-filled links!
   * **Step 3:** Select **Beast Mode**.
   * **Step 4:** Show pre-selected AI skills → click **Start Matching** (~100 ms save!).
3. **Dashboard (`/dashboard`):** Point out **Squad Fit %**, **`Fills gap:`** chip, Role & Campus filters, keyboard swiping (`←` / `→`), **Connections** drawer, and **Real-Time Chat**.
4. **Hackathons & Calendar:** Click **Initialize Scan** → Save a hackathon → open **My Calendar** from the sidebar → show synced event, countdown badge, and **Export .ICS**.
5. **Team Balance (`/dashboard/team-analysis`):** Show 6-axis Radar Chart, Domain Coverage badges, and click **Idea Forge →**.
6. **Idea Forge (`/dashboard/ideas`):** Show auto-loaded squad skills → **Initialize Forge** → open a Blueprint → show **Add Milestone to Calendar** & **Initialize Repository**.
7. **Team Contract (`/dashboard/contract`) & Settings (`/dashboard/settings`):** Show Article I/II/III, live signature progress bar, A4 PDF export, and Karma Score (`100/100`).

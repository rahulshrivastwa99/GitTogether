# GitTogether — End-to-End Storytelling & Viva Presentation Guide

> **Tagline:** *"From 'I Want to Participate' to 'We Are Ready to Build' — An AI-Assisted, Consent-Based Hackathon Team Formation & Collaboration Platform."*

Use this guide to explain **GitTogether** to your external examiner in a crisp, confident, **storytelling way** — starting from how a student signs in and parses their resume during onboarding, all the way to forming a balanced squad, signing a digital contract, and shipping a hackathon project.

---

## 1. The Opening Hook (How to Start Your Viva in 30 Seconds)

> *"Sir/Ma'am, every college student wants to participate in hackathons, but the hardest part isn't writing code — it's finding the right team. Today, students spam random WhatsApp and Discord groups like 'Frontend dev here, anyone needs a member?' Half the time, 3 designers end up together with zero backend developers, or teammates ghost mid-hackathon, or fight over project ownership.*
>
> *We built **GitTogether** to turn that chaos into a structured, end-to-end pipeline: **AI Resume Onboarding → Smart Skill-Gap Matching → Real-Time Chat → Team Balance Analytics → Live Digital Team Contract → AI Idea Forge & Hackathon Radar.**"*

---

## 2. The End-to-End Story (Follow "Aarav's Journey" Page by Page)

Tell the examiner the entire product as one continuous story of **Aarav**, a 2nd-year CS student preparing for Smart India Hackathon:

### Chapter 1: Frictionless Entry (`Landing` → `AuthPage`)
* **Route:** `/` → `/auth`
* **What happens:** Aarav clicks **"Start Matching"**. He can either do **1-click Google Sign-In** (powered by Firebase Auth + backend JWT verification) or **Create Account / Sign In** with email & password (`bcryptjs` hashing + 24-hour signed JWT stored in `AuthContext`).
* **Why it's solid:** Expired or invalid JWT tokens are automatically cleared by `AuthContext`, and new users are automatically routed straight to `/onboarding` (`isOnboarded: false`), while returning users go directly to `/dashboard`.

---

### Chapter 2: The Magic Moment — AI Resume Parsing & Fast Onboarding (`/onboarding`)
*(Examiners love this part — explain it clearly!)*

Normally, students hate filling out long 15-field profile forms. On GitTogether's **4-step Onboarding Wizard**, Aarav simply drops his **PDF Resume** in Step 2, and our **3-Layer Hybrid Extraction Pipeline** (`POST /api/resume/parse`) fills out his profile in under 1 second:

1. **In-Memory Upload (`multer.memoryStorage`, 5 MB limit):**
   * The PDF stays in RAM (`req.file.buffer`) — zero temporary files cluttering the server disk.
2. **Layer 1 — Text Extraction (`pdf-parse`):**
   * Extracts the raw text layer from the PDF buffer.
3. **Layer 2 — Instant Deterministic Heuristic Extractor (`< 10 ms`):**
   * Scans the text against 80+ curated technologies (`React`, `Node.js`, `Python`, `Docker`, `MongoDB`, etc.), extracts GitHub & LinkedIn URLs via regex, and infers the primary role (`Frontend`, `Backend`, `AI/ML`, `FullStack`, etc.).
4. **Layer 3 — Google Gemini Flash Enrichment + Native PDF Fallback:**
   * Sends the text to **Google Gemini Flash** (with `responseMimeType: "application/json"` and a strict 4.5-second timeout) to extract structured `{ name, college, role, bio, github, linkedin, portfolio, skills }` and merges them cleanly with the heuristic results.
   * **Fault Tolerance:** Even if the student uploads a Canva-exported or scanned PDF where `pdf-parse` throws an XRef error, our backend automatically falls back to `parseResumeFromPdfBuffer` (Gemini's native PDF reader + raw PDF operator text scanner).
5. **Instant Final Save (`POST /api/onboarding`):**
   * Aarav reviews his pre-filled identity, selects his college via **OpenStreetMap Nominatim** (saving GeoJSON `[longitude, latitude]` coordinates with a MongoDB `2dsphere` index), picks his **Hackathon Mode** (`Beast` 🔥 / `Chill` ☕ / `Newbie` 🎓), confirms his tech tags, and clicks **"Start Matching"**.
   * Because the resume was already parsed in Step 2, Step 4 passes `skipAiParsing: "true"` and saves to MongoDB in **~100 ms** — zero double-parsing delay!

---

### Chapter 3: Smart Discovery, Squad Score & Real-Time Chat (`/dashboard`)
* **What happens:** Aarav lands on the **Swipe Arena**.
* **How candidates are ranked (`Squad Score`):**
  * Instead of showing random profiles, GitTogether calculates a **Squad Score (%)** between Aarav's stack and each candidate's stack using **set-theoretic skill-gap complementarity** ($C \setminus U$, i.e., skills the candidate brings that Aarav *lacks*, plus a role-diversity bonus).
  * If Aarav is a React frontend dev, a Node.js/MongoDB backend dev gets a higher **Squad Fit %** than another React-only dev!
* **Filtering & Search:**
  * Aarav can filter by role (`All`, `Frontend`, `Backend`, `FullStack`, `AI/ML`, `Design`), toggle **Same Campus**, or press **Search** (`UserSearch` command palette) from any sidebar page.
* **Mutual Consent Matching & Socket.io:**
  * Swiping left records `swipedLeft` (and can be restored anytime via **Restore Deck**).
  * Swiping right calls `POST /api/swipe`. Only when **both** students swipe right on each other does MongoDB record a mutual match and Socket.io emits a real-time `match_found` event — triggering the **"IT'S A MATCH!"** confetti celebration!
  * From **Connections** (`MatchesSidebar`), Aarav can view **Matches**, **Received Requests**, and **Sent Requests**, accept/decline requests, and open **1-on-1 Real-Time Chat** (`ChatInterface`) with persistent MongoDB history and file attachments (`/api/upload-chat-file`).

---

### Chapter 4: Hackathon Radar & Synced Personal Calendar (`/dashboard/hackathons` & `/dashboard/calendar`)
* **What happens:** Once Aarav has matches, they need an event to compete in.
* **Hackathon Radar:** Calls `GET /api/live-hackathons` (`findHack.js` powered by Gemini Flash + curated India hackathon fallback) with **24-hour local caching** so repeated page visits cost zero API calls.
* **One-Click Calendar Sync:** Clicking **"Save"** on any hackathon posts to `POST /api/calendar`, which saves the hackathon AND automatically creates a dated `Event` in MongoDB so it immediately appears highlighted on **My Calendar** (`/dashboard/calendar`), alongside custom team meetings and deadlines.

---

### Chapter 5: Squad Balance Analytics (`/dashboard/team-analysis`)
* **What happens:** Before locking in the team, Aarav opens **Team Balance**.
* **How it works:** Combines **Aarav's own profile + his matched teammates** and plots a 6-axis **Recharts Radar Chart** across **Frontend, Backend, Design, DevOps, AI, and Communication**, giving a live **Squad Score / 100** and dynamic gap insights (e.g., *"Backend gap detected"* or *"Strong AI/ML capability"*).

---

### Chapter 6: Real-Time Digital Team Contract & Karma Score (`/dashboard/contract`)
* **What happens:** To prevent mid-hackathon dropouts, ghosting, and IP fights, Aarav forms an official squad with his matches (`POST /api/team/create`).
* **Real-Time Collaboration:** All teammates join a dedicated Socket.io room (`team_<teamId>`).
  * They assign each member's **Role & Primary Responsibilities** (Article I).
  * They choose **IP Ownership** (`Open Source`, `Joint Ownership`, `Leader Owned`) and **Decision Making** (`Majority Vote`, `Leader Decides`, `Unanimous`) (Article II).
  * Clicking **Save & Broadcast** (`PUT /api/team/:teamId/contract`) updates every teammate's screen live via `contract_updated`.
  * Each member clicks **"I Agree & Sign Contract"** (`POST /api/team/:teamId/sign`). Once every member signs, the contract locks (`status: "Signed"`), unlocks **PDF Print/Export** (`window.print()` A4 layout) and **One-Click GitHub Repo** creation.
* **Karma Score Accountability:** Every user starts with **100 Karma**. If a member abandons a **Signed** team (`DELETE /api/team/leave`), the backend automatically deducts **-20 Karma** (`karmaScore`), visible on their profile card and Settings!

---

### Chapter 7: The Idea Forge (`/dashboard/ideas`)
* **What happens:** Now the squad is formed and aligned — what should they build?
* **How it works:** **Idea Spark** automatically pre-loads Aarav and his matched teammates' combined tech stack. He picks a sector (`Fintech`, `Health`, `EdTech`, `Web3`, `AI`, `Open`), adjusts Squad Size (`1–6`), and clicks **"Initialize Forge"**.
* **Dynamic Prompt Engineering:** `aiService.js` adapts the AI architecture recommendation to squad size (low-code/high-impact for 1–2 devs, multi-service ecosystems for 4+ devs) using Gemini Flash JSON mode (with curated server-side fallback ideas). Clicking **"Initialize Repository"** copies the MVP blueprint and opens GitHub New Repo pre-filled!

---

## 3. High-Level System Architecture

```
+-------------------------------------------------------------------------+
|                        FRONTEND (React 18 + Vite + TS)                  |
|  Landing | Auth | 4-Step Onboarding | Swipe Dashboard | Chat | Calendar |
|  Hackathon Radar | Team Balance (Recharts) | Digital Contract | Ideas   |
|  State: AuthContext (JWT) + Socket.io Client + Tailwind / Framer Motion |
+------------------------------------+------------------------------------+
                                     | HTTPS REST + WebSockets (Socket.io)
                                     v
+-------------------------------------------------------------------------+
|                    BACKEND API (Node.js + Express 5 + Socket.io)        |
|  Auth Middleware (JWT)  |  Multer (Memory PDF Upload & Chat Files)      |
|  /api/resume/parse      |  /api/onboarding  |  /api/users & /nearby     |
|  /api/swipe & /requests |  /api/team/*      |  /api/idea-spark & /live  |
+------------------+----------------------------+-------------------------+
                   |                            |
                   v                            v
+----------------------------------+  +-----------------------------------+
|      MONGODB ATLAS (Mongoose)    |  |     EXTERNAL AI & GEO SERVICES    |
|  • users (GeoJSON 2dsphere idx)  |  |  • Google Gemini Flash API        |
|  • teams (embedded agreements)   |  |    (Resume, Ideas, Hackathons)    |
|  • messages, events, calendars   |  |  • Firebase Auth (Google OAuth)   |
|                                  |  |  • OpenStreetMap Nominatim Geo    |
+----------------------------------+  +-----------------------------------+
```

### Tech Stack Summary Table
| Layer | Technologies Used | Why We Chose It |
|---|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts | Fast SPA builds, type safety, smooth swipe physics & radar visualizations. |
| **Backend** | Node.js, Express 5, Socket.io, Multer, `pdf-parse` | Non-blocking I/O for concurrent REST APIs, real-time WebSocket rooms, and in-memory PDF parsing. |
| **Database** | MongoDB + Mongoose (`2dsphere` GeoJSON index) | Flexible schema for skill arrays & embedded team agreements, plus native geospatial `$near` queries. |
| **AI Engine** | Google Gemini Flash (`@google/generative-ai`) + Heuristic Parser | Structured JSON mode for resume extraction, hackathon discovery, and MVP ideation, backed by instant deterministic fallbacks. |
| **Auth** | Firebase Google OAuth + JWT (`jsonwebtoken`) + `bcryptjs` | Seamless 1-click Google sign-in alongside standard email/password authentication. |

---

## 4. Top 12 Viva Questions & Crisp Answers

1. **Q: How does resume parsing work on your onboarding page, and how do you handle slow AI or bad PDFs?**
   * **A:** When a user drops a PDF on Step 2, it hits `POST /api/resume/parse` using `multer` memory storage. First, `pdf-parse` extracts the text layer. Then a fast heuristic extractor (<10 ms) scans 80+ tech keywords and GitHub/LinkedIn links, while Gemini Flash (4.5 s timeout, JSON mode) enriches role, bio, college, and skills. If `pdf-parse` fails on a scanned/Canva PDF, `parseResumeFromPdfBuffer` falls back to Gemini's native PDF reader + buffer scanner. On Step 4 final submit, `skipAiParsing: "true"` avoids re-parsing, saving in ~100 ms.

2. **Q: Why did you build a Swipe interface instead of auto-assigning teams?**
   * **A:** Research shows forced team assignment causes dissatisfaction and dropouts. GitTogether uses **algorithmic recommendation + human consent**: we rank cards by **Squad Score**, but a match only happens when both students mutually swipe right.

3. **Q: How is Squad Score calculated?**
   * **A:** It uses set-theoretic **skill-gap complementarity** ($C \setminus U$ — counting skills the candidate brings that the current user lacks) combined with a role-diversity bonus (e.g., Frontend + Backend) and light shared-stack synergy.

4. **Q: How does location-based matching work?**
   * **A:** During onboarding, OpenStreetMap Nominatim returns the college's latitude and longitude. We store it in MongoDB as GeoJSON `Point` (`[longitude, latitude]`) with a `2dsphere` index, enabling `$near` radius queries on `/nearby` and `/api/users/nearby`.

5. **Q: Why use Socket.io instead of polling?**
   * **A:** Polling wastes bandwidth and creates lag. Socket.io gives instant bidirectional events using personal rooms (`join_room(userId)` for matches & chat messages) and team rooms (`join_team("team_" + teamId)` for live contract edits and signatures).

6. **Q: What prevents teammates from ghosting after forming a team?**
   * **A:** Two mechanisms: (1) A **Digital Team Agreement** that locks roles, IP rules, and decision rules once all members sign, and (2) **Karma Score** — every user starts at 100, and leaving a `Signed` team deducts **20 Karma points** server-side.

7. **Q: How do you handle Gemini API rate limits or downtime during a live demo?**
   * **A:** Every AI touchpoint has a strict timeout (`4.5s–7s`) and graceful fallback: Resume Parsing has the local heuristic extractor, Idea Spark has curated `FALLBACK_IDEAS`, and Hackathon Radar has curated India hackathons + 24-hour local caching.

8. **Q: Why store JWT in AuthContext and validate expiration?**
   * **A:** Each API route is protected by `verifyToken` middleware. On the client, `AuthContext` decodes the JWT payload, checks `exp`, and clears expired sessions automatically so users never hit broken 403 states.

9. **Q: How does Team Balance (`TeamAnalysis`) work?**
   * **A:** It fetches both the logged-in user (`/api/user/me`) and their matched squad (`/api/matches`), evaluates skills and roles across 6 dimensions (Frontend, Backend, Design, DevOps, AI, Communication), plots a Recharts Radar Chart, and displays missing-skill warnings.

10. **Q: Why did you store the resume as Base64 in MongoDB instead of local disk?**
    * **A:** Cloud hosts like Render use ephemeral filesystems where local `uploads/` files disappear on restart. Storing small PDFs (capped at 5 MB) as Data URLs ensures resumes persist reliably, and `SwipeCard` converts them to `Blob` URLs to open safely in browser tabs.

---

## 5. Tomorrow's 5-Minute Live Demo Script (Click-by-Click)

1. **Open `/` (Landing Page):** Briefly explain the problem ("WhatsApp chaos → structured squad building") and click **Get Started**.
2. **On `/auth`:** Click **Create Account** (or **Continue with Google**), register a fresh account → automatically enters **`/onboarding`**.
3. **On `/onboarding`:**
   * **Step 1:** Enter Name, search College (`DTU` / `IIT Delhi` from dropdown to set GeoJSON coordinates), Role, Bio → **Continue**.
   * **Step 2:** Drop a sample PDF Resume → show the examiner how **live extraction finishes in ~1 second** and auto-fills skills, role, and GitHub/LinkedIn links! → **Continue**.
   * **Step 3:** Pick **Beast Mode** → **Continue**.
   * **Step 4:** Show the pre-selected AI skills, add 1 manual skill, click **Start Matching** (saves in ~100 ms!).
4. **On `/dashboard`:** Point out **Squad Fit %** badges, filter pills (`Backend`, `AI/ML`, `Same Campus`), swipe right on profiles, open **Connections** & **Chat**, and open **Hacker Overview** drawer.
5. **Sidebar Tour (30 sec each):**
   * **Hackathons** → click **Initialize Scan** → open Details → click **Save**.
   * **My Calendar** → show the saved hackathon synced automatically!
   * **Idea Spark** → show auto-loaded squad skills → click **Initialize Forge** → open a Blueprint!
   * **Team Balance** → show the 6-axis Radar Chart & Squad Score.
   * **Team Contract** → explain Article I/II/III, Socket.io live signing, PDF export, and Karma Score penalty.
   * **Settings** → show Karma badge (`100/100`) and editable profile.

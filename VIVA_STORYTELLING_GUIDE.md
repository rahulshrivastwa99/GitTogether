# GitTogether — Complete Hinglish Storytelling, Architecture & Viva Guide

> **Ek Line Mein Project:** *"From 'Mujhe Hackathon Karna Hai' to 'Hamari Squad Build Karne Ke Liye Ready Hai' — ek AI-assisted, consent-based hackathon team formation aur collaboration platform."*

Bhai, yeh guide specifically kal ke **practical viva** ke liye likhi hai. Isko padh ke tu external examiner ko ek **story ki tarah** poora project explain kar sakta hai — starting from onboarding par resume parsing se lekar, end-to-end team banane, contract sign karne, aur project idea ship karne tak.

---

## 1. Opening Hook (Pehle 30 Seconds Mein Examiner Ko Impress Kaise Karein)

Examiner jab bole *"Apne project ke baare mein batao"*, toh aise start karna:

> *"Sir/Ma'am, college students jab hackathon mein participate karna chahte hain, toh sabse badi problem coding nahi hoti — **sahi team banana** hota hai. Aaj ke time pe students random WhatsApp aur Discord groups mein spam karte hain ki 'Frontend dev hoon, kisi ko team member chahiye?' Result yeh hota hai ki ya toh 3 designers ek hi team mein aa jaate hain aur backend koi nahi kar paata, ya beech hackathon mein teammates ghost kar jaate hain, ya baad mein project ownership aur prize split pe ladai hoti hai.*
>
> *Isi real-world problem ko solve karne ke liye humne **GitTogether** banaya hai. Yeh sirf ek team finder nahi, balki ek **complete end-to-end hackathon pipeline** hai: **AI Resume Onboarding → Smart Skill-Gap Matching → Real-Time Chat → Hackathon Radar & Calendar Sync → Team Balance Analytics → Live Digital Team Contract → AI Idea Forge.***"

---

## 2. Poora End-to-End Workflow (Aarav Ki Story Ke Saath)

Examiner ko poora app ek student **Aarav** (2nd year CS student, React developer) ki journey se samjhao:

### Chapter 1: Frictionless Entry (`Landing` → `AuthPage`)
* **Pages:** `/` → `/auth`
* **Story:** Aarav platform par aata hai aur **"Start Matching"** click karta hai. Wahan uske paas 2 options hain:
  1. **1-Click Google Login** (Firebase OAuth → backend `POST /api/google-login`), ya
  2. **Email/Password Sign Up & Login** (`POST /api/signup` aur `/api/login` — `bcryptjs` password hashing + 24-hour signed JWT token).
* **Smart Check:** Hamara `AuthContext` frontend pe JWT token ki expiry (`exp`) automatic check karta hai. Agar user pehli baar aaya hai (`isOnboarded: false`), toh woh seedha `/onboarding` par jaata hai; agar already onboarded hai, toh seedha `/dashboard` par.

---

### Chapter 2: Sabse Bada Highlight — Simple 3-Step Onboarding, Resume Hyperlink Parser & GitHub Dev Score (`/onboarding`)
*(Yahan examiner sabse zyada dhyan deta hai — isko solid tareeke se bolna!)*

Aksar students 15-field ka lamba form dekh ke onboarding chhod dete hain. Isliye humne ek **super-clean 3-Step Onboarding Wizard** banaya hai:

1. **Step 1 — Basics & College:**
   * Aarav apna naam, primary role, short bio aur college daalta hai. **OpenStreetMap Nominatim API** college ke exact **Latitude aur Longitude** nikaalti hai, jo MongoDB mein **GeoJSON `[longitude, latitude]`** format mein `2dsphere` index ke saath save hote hain.
2. **Step 2 — Resume Extractor & Mandatory GitHub Proof-of-Work:**
   * **Resume PDF Parsing (`POST /api/resume/parse`):** Aarav bas apna **PDF Resume** drop karta hai (ya viva demo ke liye *"Test live extraction with Sample Resume"* click karta hai).
     * Backend (`multer.memoryStorage`) **3-Layer Hybrid Pipeline** chalata hai:
       1. **`pdf-parse`** raw text extract karta hai **+ `extractPdfUriLinks`** PDF ke hidden clickable `/URI` annotations (jaise resume ke clickable GitHub/LinkedIn icon links) bhi nikaalta hai!
       2. **Instant Heuristic Parser (`< 10 ms`)** 80+ tech keywords (`React`, `Node.js`, `Python`, `Docker`, `MongoDB`, etc.) aur links scan karta hai.
       3. **Google Gemini Flash** (JSON mode, `4.5s` timeout) skills, role, bio, college enrich karta hai — aur scanned/Canva PDF ke liye `parseResumeFromPdfBuffer` fallback ready hai.
   * **Mandatory GitHub Analyzer & Dev Score (`POST /api/github/analyze`):**
     * GitTogether par fake profiles rokne ke liye **GitHub Mandatory** hai — aur UI par clear message hai: *"Don't have a GitHub account? Make one on github.com/signup to get your Dev Score!"*
     * Jaise hi GitHub URL PDF se detect hota hai ya user daalta hai, hamara **`githubService.js`** GitHub REST API (`/users/{username}` & `/repos`) + GitHub contributions graph (`/users/{username}/contributions`) se real metrics nikaalta hai:
       * **Public Repos**, **Total Stars**, **365-Day Commits**, **Active Days**, aur **Top Languages** (jo automatic skills mein add ho jaati hain!).
       * In sab ke base par ek **0–100 Dev Score** aur **Activity Level (`High` / `Medium` / `Low`)** calculate hokar MongoDB mein save hota hai!
3. **Step 3 — Skills & Hackathon Mode:**
   * Resume + GitHub Top Languages se auto-populated tech stack verify karke Aarav apna vibe mode choose karta hai (**Beast** 🔥 / **Chill** ☕ / **Newbie** 🎓) aur **"Start Matching"** click karta hai.
   * Kyunki resume Step 2 pe hi parse ho chuka tha, Step 3 `skipAiParsing: "true"` bhejta hai aur **`POST /api/onboarding`** sirf **~100 ms** mein save ho jaata hai!

---

### Chapter 3: Smart Discovery, Squad Fit & Real-Time Chat (`/dashboard`)
  * **Cards Kaise Rank Hote Hain (`Squad Score` + `Dev Score`):**
  * Aarav jab Dashboard par aata hai, toh cards random nahi aate! Har candidate ke liye **Squad Score (%)** calculate hota hai **Set-Theoretic Skill-Gap Complementarity ($C \setminus U$)** + **Role Diversity Bonus** + **GitHub Dev Score proof boost** se.
  * Har `SwipeCard` par clear dikhta hai: **`92% Squad Fit`**, **`⚡ 100 Karma`**, **`💻 84 Dev`**, aur **`Fills gap: Node.js, Docker`**. Avatar click karne par modal mein **GitHub Proof-of-Work Stats** (`Repos`, `Stars`, `Commits`, `Active Days`) aur **"Why You Match"** breakdown dono dikhte hain.
* **Filters, Shortcuts & Search:**
  * Role pills (`All`, `Frontend`, `Backend`, `FullStack`, `AI/ML`, `Design`), **Same Campus** toggle (GeoJSON `2dsphere` `/api/users/nearby`), **Keyboard Shortcuts** (`←` Pass, `→` Connect), empty deck par **Restore Deck** (`POST /api/users/reset-swipes`), aur global **UserSearch** (`Ctrl`/Sidebar Search se kisi bhi page se open hota hai).
* **Mutual Consent Swipe & Socket.io Celebration:**
  * Aarav right swipe karta hai (`POST /api/swipe`). Jab **dono** users ek-doosre ko right swipe karte hain, tabhi MongoDB mein mutual match banta hai aur **Socket.io** turant `match_found` event fire karta hai — jisse **"IT'S A MATCH!"** confetti popup + sound play hota hai!
  * **Connections Drawer (`MatchesSidebar`)** mein Aarav searchable **Matches**, **Received Requests**, aur **Sent Requests** (`GET /api/requests`) dekh sakta hai, aur **1-on-1 Real-Time Chat** (`ChatInterface`) start kar sakta hai — jisme chat history MongoDB mein save hoti hai aur files share karne ke liye `/api/upload-chat-file` built-in hai.

---

### Chapter 4: Hackathon Radar & Synced Personal Calendar (`/dashboard/hackathons` & `/dashboard/calendar`)
* **Hackathon Radar:**
  * Aarav **"Initialize Scan"** click karta hai → `GET /api/live-hackathons` (`findHack.js` — Gemini Flash + curated India hackathons fallback) upcoming hackathons laata hai.
  * Result **24 hours ke liye localStorage mein cache** rehta hai taaki baar-baar API calls waste na hon.
* **1-Click Calendar Sync & `.ICS` Export:**
  * Kisi bhi hackathon par **"Save"** click karne par `POST /api/calendar` usko MongoDB ke `Calendar` AND `Event` dono collections mein save kar deta hai — toh woh turant **My Calendar** (`/dashboard/calendar`) mein dikhne lagta hai!
  * **My Calendar** par Aarav ko **Countdown Badges** (`Today`, `Tomorrow`, `In 16d`), **Type Filter Pills** (`All`, `Hackathon`, `Meeting`, `Deadline`), custom events + notes add karne ka form, aur **1-Click `Export .ICS`** milta hai jisse woh poora schedule Google Calendar ya Outlook mein import kar sakta hai.

---

### Chapter 5: Team Balance Analytics (`/dashboard/team-analysis`)
* Match karne ke baad Aarav check karta hai ki unki team balanced hai ya nahi.
* **Team Balance** page **Aarav ki khud ki profile** (`/api/user/me`) + **matched teammates** (`/api/matches`) ko combine karke **Recharts 6-Axis Radar Chart** banata hai: **Frontend, Backend, Design, DevOps, AI, Communication**.
* Saath mein **Squad Score / 100**, **Domain Coverage pills**, weak-area alerts (*"Backend gap detected"*), aur direct buttons (**`Idea Forge →`** aur **`Team Contract →`**) milte hain.

---

### Chapter 6: Real-Time Digital Team Contract & Karma Score (`/dashboard/contract`)
* **Team Formation:** Aarav apne matches select karke official squad banata hai (`POST /api/team/create`). Teammates ko Socket.io se live `team_formed` notification jaata hai.
* **Live Co-Editing:** Saare members ek shared Socket.io room (`team_<teamId>`) join karte hain:
  * **Article I:** Har member ka Role & Responsibility set hota hai.
  * **Article II:** IP Ownership (`Open Source`, `Joint Ownership`, `Leader Owned`) aur Decision Rule (`Majority Vote`, `Leader Decides`, `Unanimous`) lock hota hai.
  * **Save & Broadcast** (`PUT /api/team/:teamId/contract`) dabate hi sabhi teammates ki screen par real-time `contract_updated` update aa jaata hai.
* **Digital Signature & Accountability:**
  * **Article III** mein **Live Signature Progress Bar** (`Signed: 1 / 3`) dikhta hai. Jab saare members **"I Agree & Sign Contract"** (`POST /api/team/:teamId/sign`) kar dete hain, contract `Signed` status pe lock ho jaata hai — aur **A4 Printable PDF Export** + **One-Click GitHub Repo** unlock ho jaata hai!
  * **Karma Score System:** Har user **100 Karma** se start karta hai. Agar koi member ek **Signed** team ko beech mein chhod ke bhaagta hai (`DELETE /api/team/leave`), toh backend automatically uske **-20 Karma** deduct kar deta hai!

---

### Chapter 7: The Idea Forge (`/dashboard/ideas`)
* Ab team ready hai, contract signed hai — ab **"Banayein Kya?"**
* **Idea Spark** page automatically **Aarav aur uske matched teammates ki combined skills** pre-load kar leta hai!
* Aarav sector (`Fintech`, `Health`, `EdTech`, `Web3`, `AI`, `Open`) aur squad size (`1–6`) select karke **"Initialize Forge"** dabata hai.
* `aiService.js` squad size ke hisaab se prompt adjust karta hai (1–2 devs ke liye fast API/low-code MVP, 4+ devs ke liye full multi-platform ecosystem) aur Gemini Flash JSON mode se 3 complete Project Blueprints laata hai (server fallback ke saath).
* Blueprint kholne par 2 killer buttons milte hain:
  1. **`Add Milestone to Calendar`** → seedha `MyCalendar` mein sprint deadline add ho jaati hai!
  2. **`Initialize Repository`** → Markdown blueprint clipboard pe copy karke GitHub New Repo page pre-filled open kar deta hai!

---

## 3. Complete System Architecture (Exam Board Par Banane Ke Liye)

```
+-----------------------------------------------------------------------------+
|                    FRONTEND (React 18 + TypeScript + Vite)                  |
|  Pages: Landing, AuthPage, Onboarding, Dashboard, HackathonPage,            |
|         MyCalendar, IdeaSpark, TeamAnalysis, TeamAgreement, Settings        |
|  State: AuthContext (JWT + Expiry Check), Socket.io Client, React Router    |
|  UI:    Tailwind CSS, shadcn/ui (Radix), Framer Motion, Recharts, Sonner    |
+--------------------------------------+--------------------------------------+
                                       |  HTTPS REST + WebSockets (Socket.io)
+--------------------------------------v--------------------------------------+
|                  BACKEND API (Node.js + Express 5 + Socket.io)              |
|  • Middleware: CORS allowlist, express.json, verifyToken (JWT)              |
|  • File Layer: Multer memoryStorage (5 MB PDF & chat file uploads)          |
|  • Socket.io:  Personal rooms (userId) + Team rooms (team_<teamId>)         |
|  • Core APIs:                                                               |
|     - Auth:       POST /api/signup, /api/login, /api/google-login           |
|     - Onboarding: POST /api/resume/parse, POST /api/onboarding              |
|     - Matching:   GET /api/users, /api/users/nearby, /api/requests,         |
|                   POST /api/swipe, POST /api/users/reset-swipes             |
|     - Chat/Team:  GET /api/messages/:id, POST /api/upload-chat-file,        |
|                   GET/POST/PUT/DELETE /api/team/*                           |
|     - AI & Plan:  POST /api/idea-spark, GET /api/live-hackathons,           |
|                   POST /api/calendar, GET/POST/DELETE /api/events           |
+------------------+-----------------------------------+----------------------+
                   |                                   |
                   v                                   v
+--------------------------------------+  +-----------------------------------+
|      DATABASE (MongoDB + Mongoose)   |  |    EXTERNAL AI & GEO SERVICES     |
|  • users (GeoJSON 2dsphere index,    |  |  • Google Gemini Flash API        |
|    skills[], swipedRight/Left,       |  |    - Resume JSON & PDF vision     |
|    matches[], karmaScore, resume)    |  |    - Idea Forge & Hackathon Radar |
|  • teams (embedded agreement schema) |  |  • Firebase Auth (Google OAuth)   |
|  • messages, events, calendars       |  |  • OpenStreetMap Nominatim Geo    |
+--------------------------------------+  +-----------------------------------+
```

---

## 4. Tech Stack Breakdown (Har Technology Kyun Use Kari?)

| Layer | Technology | Kaam Kya Hai? | Kyun Choose Kiya? |
|---|---|---|---|
| **Frontend** | **React 18 + TypeScript + Vite** | Fast SPA UI, type-safe API models, fast builds (`esbuild` production build mein `console`/`debugger` drop karta hai). | TypeScript bugs ko compile time pe pakad leta hai; Vite CRA se 10x fast hai. |
| **UI & Motion** | **Tailwind CSS + shadcn/ui + Framer Motion** | Dark glassmorphic UI, accessible dialogs/selects, aur smooth swipe-card drag physics. | Custom styling control + Tinder-like card physics bina heavy external libs ke. |
| **Charts** | **Recharts (`RadarChart`)** | `TeamAnalysis` par 6-axis squad skill balance graph dikhata hai. | Responsive SVG charts jo React state update hote hi animate hote hain. |
| **Backend** | **Node.js + Express 5** | Saare REST APIs, JWT auth middleware, file upload aur AI orchestration handle karta hai. | Event-driven non-blocking I/O concurrent chat aur AI calls ke liye best hai. |
| **Real-Time** | **Socket.io v4** | Live match popups (`match_found`), 1-on-1 chat (`send_message`), aur team contract sync (`contract_updated`, `member_signed`). | Personal rooms (`userId`) aur team rooms (`team_<id>`) easily manage hote hain. |
| **Database** | **MongoDB + Mongoose (`2dsphere`)** | User profiles, skill arrays, swipe history, nested team contracts, messages, events store karta hai. | Document schema nested `agreement` objects ke liye natural hai + `2dsphere` native `$near` geo queries deta hai. |
| **Resume & AI** | **`pdf-parse` + `multer` + `@google/generative-ai`** | In-memory PDF text extraction + `<10 ms` heuristic scan + Gemini Flash (`4.5 s` timeout, JSON mode) + native PDF buffer fallback. | Hybrid pipeline speed bhi deta hai aur Gemini down/slow hone par bhi fail nahi hota. |
| **Auth** | **Firebase Google OAuth + JWT + `bcryptjs`** | 1-click Google login + salted password hashing (12 rounds) + stateless 24h JWT tokens. | Fast onboarding + har backend route `verifyToken` se secure rehta hai. |
| **Geolocation** | **OpenStreetMap Nominatim** | College autocomplete aur `[lng, lat]` coordinates nikaalta hai bina paid Google Maps key ke. | Free, open-source geocoding jo seedha MongoDB GeoJSON ke saath work karta hai. |

---

## 5. Top 10 Examiner Viva Questions (Hinglish + Crisp Technical Answers)

1. **Q: Onboarding pe resume parsing kaise hoti hai aur fast kaise banaya?**
   * **A:** *"Sir, Step 2 pe PDF drop hote hi humara dedicated `POST /api/resume/parse` endpoint chalta hai `multer.memoryStorage` ke saath. Pehle `pdf-parse` text nikaalta hai, phir ek `<10 ms` heuristic parser 80+ tech keywords aur GitHub/LinkedIn links scan karta hai, aur parallel mein Gemini Flash JSON mode (`4.5s` timeout) se role, bio aur skills enrich hoti hain. Agar kisi PDF mein XRef error aaye toh `parseResumeFromPdfBuffer` fallback chalta hai. Step 4 pe `skipAiParsing: true` bhejte hain toh final save ~100 ms mein ho jaata hai."*

2. **Q: Auto team-assignment ki jagah Swipe UI kyun banaya?**
   * **A:** *"Sir, forced team assignment se participants unsatisfied rehte hain aur dropout badhta hai. Humne hybrid approach li hai: algorithm **Squad Score** se best complementary logon ko upar rank karta hai, lekin team tabhi banti hai jab dono humans mutually right-swipe karke consent dein."*

3. **Q: Squad Score kaise calculate hota hai?**
   * **A:** *"Set-theoretic complementarity ($C \setminus U$) se — matlab candidate ke paas kitni aisi skills hain jo mere paas nahi hain, plus role diversity bonus (Frontend + Backend) aur thoda overlap synergy. Isi wajah se card pe '92% Squad Fit' aur 'Fills gap: Node.js, Docker' dikhta hai."*

4. **Q: Location-based matching kaise kaam karti hai?**
   * **A:** *"Onboarding mein OpenStreetMap Nominatim se college ke coordinates `[longitude, latitude]` lekar MongoDB mein GeoJSON `Point` ke roop mein store karte hain with `2dsphere` index, jisse `$near` operator se nearby candidates milte hain."*

5. **Q: Real-time chat aur contract ke liye Socket.io hi kyun, polling kyun nahi?**
   * **A:** *"Polling server par unnecessary load daalti hai aur latency hoti hai. Socket.io persistent WebSocket connection rakhta hai: user `join_room(userId)` se instant match alerts aur DM messages leta hai, aur `join_team('team_' + teamId)` se live contract updates."*

6. **Q: Koi teammate beech hackathon mein bhaag gaya toh kya hoga?**
   * **A:** *"Iske liye hamara **Digital Team Contract** aur **Karma Score** hai. Contract sign hone ke baad roles aur IP rules lock ho jaate hain, aur agar koi `Signed` team ko chhodta hai toh server-side uska **Karma Score 100 se -20** deduct ho jaata hai, jo uski public profile badge par dikhta hai."*

7. **Q: Agar viva demo ke time Gemini API slow ho ya quota khatam ho jaaye toh app crash hogi kya?**
   * **A:** *"Nahi sir, humne har AI service mein strict timeout (`4.5s–7s`) aur deterministic fallback lagaya hai: Resume Parser heuristic mode pe switch ho jaata hai, Idea Forge curated fallback blueprints deta hai, aur Hackathon Radar curated upcoming hackathons + 24h cache use karta hai."*

8. **Q: Hackathon Radar aur My Calendar aapas mein kaise connected hain?**
   * **A:** *"Hackathon Radar pe 'Save' click karne par `POST /api/calendar` hackathon ko `Calendar` aur `Event` dono MongoDB collections mein sync kar deta hai. Phir `MyCalendar` mein woh countdown badge (`In Xd`) ke saath dikhta hai aur user poora schedule `.ics` file ke roop mein Google Calendar ke liye export bhi kar sakta hai."*

9. **Q: Resume PDF ko disk folder ki jagah MongoDB mein Base64 Data URL kyun store kiya?**
   * **A:** *"Cloud servers jaise Render par local filesystem ephemeral hota hai — restart par `uploads/` delete ho jaata hai. 5 MB limit ke saath Data URL MongoDB mein safely persist rehta hai, aur frontend `SwipeCard` usko `Blob` URL mein convert karke securely new tab mein open karta hai."*

10. **Q: Production console errors zero rakhne ke liye kya kiya?**
    * **A:** *"Saare debug `console.log`s hata diye, Radix dialogs mein proper `DialogDescription` add kiya, `AuthContext` mein expired JWT handling lagayi, aur `vite.config.ts` mein production build ke liye `esbuild: { drop: ['console', 'debugger'] }` configure kiya."*

---

## 6. Kal Ka 5-Minute Live Demo Flow (Bas Yeh Steps Follow Karna)

1. **Landing (`/`) → Auth (`/auth`):** Problem batao → **Create Account** (ya Google Login) karke seedha Onboarding mein jao.
2. **Onboarding (`/onboarding`):**
   * **Step 1:** Name, College search (dropdown se select karo taaki lat/lng save ho), Role, Bio.
   * **Step 2:** **"Test live extraction with Sample Resume"** click karo (ya apna PDF drop karo) → examiner ko **<1 sec extraction + hidden PDF link detection + live GitHub Dev Score Card (`Repos`, `Stars`, `Commits`, `Active Days`, `Dev Score/100`)** dikhao! Agar kisi ka GitHub nahi hai toh `github.com/signup` link bhi dikhao.
   * **Step 3:** Resume + GitHub se auto-populated Skills verify karo, **Beast Mode** select karo, aur **Start Matching** click karo (~100 ms save!).
3. **Dashboard (`/dashboard`):** **`XX% Squad Fit`**, **`Fills gap:`**, role filters, `←`/`→` keyboard swipe, **Connections** drawer, aur **Chat** dikhao.
4. **Hackathons → My Calendar:** **Initialize Scan** → kisi hackathon pe **Save** → sidebar se **My Calendar** khol ke synced event + countdown + **Export .ICS** dikhao.
5. **Team Balance → Idea Forge → Team Contract → Settings:**
   * Radar chart + Domain Coverage dikhao → **Idea Forge →** click karo.
   * Auto-loaded squad skills se **Initialize Forge** chalao → Blueprint mein **Add Milestone to Calendar** dikhao.
   * **Team Contract** pe Article I/II/III + Signature Progress Bar + PDF Export explain karo, aur **Settings** mein Karma Score (`100/100`) dikhao!

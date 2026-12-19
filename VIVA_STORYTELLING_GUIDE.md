# GitTogether — Complete Hinglish Storytelling, Architecture & Viva Master Guide

> **Ek Line Mein Project:** *"From 'Mujhe Hackathon Karna Hai' to 'Hamari Squad Build Karne Ke Liye Ready Hai' — ek AI-assisted, proof-of-work verified, aur consent-based hackathon team formation platform."*

Bhai, yeh updated guide kal ke **practical viva** ke liye ekdam **100% latest features ke hisaab se** ready ki hai. Isme **Hinglish storytelling script**, **updated System Architecture diagram**, **complete Tech Stack + Formulas**, **12 Examiner Q&As**, aur **exact 5-minute live demo flow** hai.

---

## 1. Opening Hook (Pehle 30 Seconds Mein Examiner Ko Impress Kaise Karein)

Examiner jab bole *"Apne project ke baare mein batao"*, toh bilkul confident hokar story ki tarah start karna:

> *"Sir/Ma'am, college students jab hackathon mein participate karna chahte hain, toh sabse badi problem coding nahi hoti — **ek balanced aur reliable team banana** hota hai. Aaj ke time pe students random WhatsApp ya Discord groups mein message daalte rehte hain ki 'Frontend dev hoon, team chahiye?' Result yeh hota hai ki ya toh 3 frontend devs ek saath aa jaate hain aur backend koi nahi kar paata, ya fake profiles aa jaati hain, ya beech hackathon mein teammates ghost kar dete hain, ya phir last mein ownership aur prize split pe issue hota hai.*
>
> *Isi real-world problem ko solve karne ke liye humne **GitTogether** banaya hai. Yeh sirf ek team finder nahi, balki ek **complete end-to-end hackathon collaboration pipeline** hai: **Resume + Mandatory GitHub Verification → Skill-Gap Swipe Matching & `Ctrl+K` Discovery → Auto-Greeting Socket.io Chat → Hackathon Radar & `.ics` Calendar Sync → 6-Axis Team Balance → Live Signed Team Contract → AI Idea Forge.***"

---

## 2. Poora End-to-End Workflow (Hinglish Storytelling Script — Aarav Ki Journey)

Examiner ko poora flow ek student **Aarav** (CS student, React & Node builder) ki real story se samjhao:

### Chapter 1: Polished Entry & Global Theme System (`/` → `/auth`)
* **Pages:** `Landing` (`/`) → `AuthPage` (`/auth`)
* **Hinglish Script:**
  > *"Sir, Aarav jab GitTogether open karta hai toh sabse pehle use ek clean Dark-first glassmorphic interface milta hai — saath mein navbar aur sidebar par ek **Global Light/Dark Theme Toggle** hai jo `ThemeProvider` ke through `localStorage` mein user ki preference save rakhta hai.*
  > *`"Start Matching"` click karke Aarav `/auth` page par aata hai. Yahan 2 fast paths hain: **1-Click Google OAuth** (`Firebase → POST /api/google-login`) ya **Email/Password Signup/Login** (`bcryptjs` 12-round salt hashing + 24h JWT token).*
  > *Hamara `AuthContext` frontend pe JWT token expiry (`exp`) automatic check karta hai. Agar user pehli baar aaya hai (`isOnboarded: false`), toh woh automatic `/onboarding` pe redirect hota hai; otherwise seedha `/dashboard` par."*

---

### Chapter 2: Smart 3-Step Onboarding — Instant College Search, GenZ Bio, Resume Parser & Mandatory GitHub Score (`/onboarding`)
*(Viva mein yeh aapka **sabse strong highlight** hai — har technical detail confidence ke saath bolna!)*

* **Step 1 — Basics & Instant College Lookup:**
  > *"Sir, aksar students lamba form dekh kar chhod dete hain. Isliye humne sirf **3 clean steps** rakhe hain.*
  > *Step 1 par Aarav apna naam, role aur **College** choose karta hai. Yahan humne **Hybrid Autocomplete (`LocationSearch`)** banaya hai: 60+ major Indian & global colleges (IIT, NIT, IIIT, DTU, VIT, NSUT, BITS, etc.) built-in curated hain jo **`0 ms`** mein abbreviation (`dtu`, `vit`, `nsut`) type karte hi results dete hain, aur agar koi rare college ho toh background mein **OpenStreetMap Nominatim API** (`180 ms` debounce) se coordinates nikaal leti hai. Yeh `[longitude, latitude]` MongoDB mein **GeoJSON Point (`2dsphere` index)** ke roop mein save hote hain nearby campus matching ke liye!*
  > *Time bachane ke liye humne **Short Bio** mein **1-Click GenZ Coding Bio Presets** dropdown bhi diya hai (jaise `'Built on coffee, git commits & 2AM debugging'`), jisse user 1 second mein vibe-ready bio pick ya customize kar sakta hai."*

* **Step 2 — Resume PDF + Mandatory GitHub Proof-of-Work (`POST /api/resume/parse` & `POST /api/github/analyze`):**
  > *"Step 2 mein humne UI bilkul clean rakha hai. Aarav apna **PDF Resume** drop karta hai (ya demo ke liye **'Try Sample PDF'** click karta hai) aur chahe toh apna **Portfolio URL** aur **LinkedIn** bhi add kar sakta hai.*
  > *PDF drop hote hi backend (`multer.memoryStorage`) **3-Layer Hybrid Extraction Pipeline** chalata hai:*
  > 1. *`pdf-parse` raw text nikaalta hai **+ `extractPdfUriLinks`** PDF ke `/Annots` / `/URI` objects scan karke hidden clickable GitHub/LinkedIn icon links bhi dhoondh leta hai!*
  > 2. *Ek **`<10 ms` Deterministic Heuristic Parser** 80+ tech keywords (`React`, `Python`, `Docker`, `MongoDB`, etc.) aur URLs turant extract karta hai.*
  > 3. *Parallel mein **Google Gemini Flash** (JSON mode, `4.5s` timeout) role, bio, aur skills enrich karta hai — aur Canva/scanned PDFs ke liye native `parseResumeFromPdfBuffer` fallback rehta hai.*
  > *Iske baad aata hai hamara **Anti-Fake-Profile Check — Mandatory GitHub Profile (`*`)**! Agar kisi ke paas account nahi hai, toh UI par seedha `'No GitHub? Create one →'` (`github.com/signup`) link dikhta hai. Jaise hi username/URL milta hai, hamara **`githubService.js`** GitHub REST API + Contributions Graph se **Public Repos, Total Stars, 365-Day Commits, Active Days, aur Top Languages** nikaal kar **0–100 Dev Score** aur **Activity Level (`High`/`Medium`/`Low`)** compute karta hai!"*

* **Step 3 — Auto-Populated Skills & Mode Selection (`POST /api/onboarding`):**
  > *"Step 3 par Resume + GitHub Top Languages se skills pehle se auto-selected milti hain. Aarav apna mode choose karta hai (**Beast** 🔥 / **Chill** ☕ / **Newbie** 🎓) aur **'Start Matching'** dabata hai. Kyunki resume Step 2 pe hi parse ho chuka tha, frontend `skipAiParsing: 'true'` bhejta hai — aur final profile + Base64 Resume PDF Data URL MongoDB mein **`~100 ms`** mein save ho jaata hai!"*

---

### Chapter 3: Smart Squad Ranking, In-App Resume & Portfolio Preview, `Ctrl+K` Hub & Auto-Chat (`/dashboard`)
* **1. Ranking Algorithm (`Squad Score` + `Dev Score`):**
  > *"Dashboard par cards random nahi aate. Har developer card ke liye frontend pe **Squad Score (%)** calculate hota hai **Set-Theoretic Skill-Gap Complementarity ($C \setminus U$)** + **Role Diversity Bonus** (e.g., Frontend + Backend) + **GitHub Dev Score boost** se.*
  > *Card ke front par clearly **`93% Squad Fit`**, **`💻 Dev Score`**, **`⚡ Karma Score`**, aur **`Fills gap: Figma, UI/UX`** dikhta hai."*

* **2. In-App Resume Preview & Portfolio Action Pills (`SwipeCard`):**
  > *"Examiner ko sabse acchi cheez jo swipe card par dikhti hai: har card ke footer aur profile modal par **clickable `Resume` aur `Portfolio` pill buttons** hain! **`Resume`** click karte hi ek **in-app PDF Preview Modal** open hota hai jo MongoDB mein saved Base64 PDF Data URL ko clean client-side `Blob URL` mein convert karke `<iframe>` mein dikha deta hai — bina kisi page leave kiye user teammate ka resume aur live portfolio check kar sakta hai."*

* **3. `Ctrl+K` Developer Discovery & Top Dev Leaderboard (`UserSearch`):**
  > *"Tinder-style swiping ke saath humne sidebar par **Spotify/Spotlight-style `Ctrl+K` Search Hub** bhi diya hai! Isse Aarav kisi bhi developer ko **Name, College (`DTU`, `VIT`), Role, ya Skill (`React`, `PyTorch`)** se turant dhoondh sakta hai, **`🏆 Top Dev Score`** chip dabake platform ke top GitHub coders ki leaderboard ranking dekh sakta hai, ya Quick Actions se seedha Idea Forge / Hackathons par jump kar sakta hai."*

* **4. Mutual Consent Match, 7.5s Confetti Celebration & Auto-Greeting Socket Room (`POST /api/swipe` + `MatchDialog` + `ChatInterface`):**
  > *"Aarav `←` Pass / `→` Connect (ya swipe) karta hai. Jab **dono** users ek-doosre ko right swipe karte hain:*
  > 1. *Backend mutual match save karke **Socket.io** se real-time **`match_found`** event fire karta hai.*
  > 2. *Saath hi backend automatically MongoDB mein ek **initial `"Hi! 👋 We matched on GitTogether — let's build something awesome together!"`** message save karke **dono users ke Socket rooms (`io.to(userId)`) mein turant bhej deta hai**, taaki chat room ready mile!*
  > 3. *Screen par **7.5-second continuous confetti celebration + Web Audio major-chord sound** pop hota hai aur **'Start Chatting'** dabate hi real-time chat + file sharing + 1-tap icebreakers open ho jaate hain."*

---

### Chapter 4: Hackathon Radar & Synced Personal Calendar (`/dashboard/hackathons` & `/dashboard/calendar`)
> *"Team banne ke baad Aarav **Hackathon Radar** par **'Initialize Scan'** dabata hai (`GET /api/live-hackathons` — Gemini Flash + curated India hackathon fallback, **24-hour localStorage cache** ke saath). Kisi bhi hackathon par **'Save'** dabate hi backend `POST /api/calendar` us event ko MongoDB ke `Calendar` aur `Event` dono collections mein sync kar deta hai — toh woh turant **My Calendar** mein countdown badge (`Today`, `In 5d`), type filters (`Hackathon`, `Meeting`, `Deadline`), aur **`Export .ICS`** button (Google Calendar/Outlook import ke liye) ke saath dikhta hai."*

---

### Chapter 5: Team Balance Analytics (`/dashboard/team-analysis`)
> *"**Team Balance** page par Aarav ki khud ki profile (`/api/user/me`) + uske saare matches (`/api/matches`) combine karke ek **Recharts 6-Axis Radar Chart** banta hai: **Frontend, Backend, Design, DevOps, AI, Communication**. Niche **Domain Coverage pills** aur actionable alerts (*e.g., 'Backend gap detected'*) dikhte hain, aur wahin se **Idea Forge** ya **Team Contract** par jaane ke direct buttons hain."*

---

### Chapter 6: Live Digital Team Contract & Karma Score (`/dashboard/contract`)
> *"Yahan team formalities hoti hain:*
> * *Aarav matched teammates ko select karke squad create karta hai (`POST /api/team/create`) — teammates ko live Socket.io notification jaata hai.*
> * *Saare members ek shared team Socket room (`team_<teamId>`) join karte hain: **Article I (Roles)**, **Article II (IP Ownership & Decision Rule)** live sync hote hain.*
> * ***Article III** par **Live Signature Progress Bar (`Signed: 2 / 3`)** chalta hai. Sabhi ke sign hote hi (`POST /api/team/:teamId/sign`) contract **`Signed`** status par lock ho jaata hai aur **Printable A4 PDF Export + GitHub Repo Launch** unlock hota hai.*
> * ***Accountability (Karma Score):** Har builder **100 Karma** se start karta hai. Agar koi `Signed` contract tod kar team chhodta hai (`DELETE /api/team/leave`), toh backend uska **-20 Karma** deduct kar deta hai jo sabke Swipe Cards par dikhta hai!"*

---

### Chapter 7: The Idea Forge (`/dashboard/ideas`)
> *"Last step: **'Banayein Kya?'** — **Idea Spark** page automatic aapke squad ki combined tech stack load kar leta hai. Sector (`AI`, `Fintech`, `Health`, `Web3`, etc.) aur Squad Size (`1–6`) select karke **'Initialize Forge'** click karne par `aiService.js` squad size ke hisaab se realistic 3 Project Blueprints generate karta hai. Har blueprint ke andar 2 direct integration buttons hain:*
> * ***`Add Milestone to Calendar`*** → seedha `MyCalendar` mein sprint deadline save karta hai.
> * ***`Initialize Repository`*** → Markdown README blueprint clipboard par copy karke pre-filled GitHub New Repo page open kar deta hai."*

---

## 3. Complete App Architecture (Full-Stack + Data Flow + Sequence)

### A. End-to-End System Architecture (`Frontend <-> Backend <-> AI / GitHub / DB`)

```mermaid
flowchart TD
    subgraph Client ["1. Frontend Client (React 18 + TypeScript + Vite)"]
        Ctx["State & Theme: AuthContext (JWT + Exp Check) | ThemeContext (Dark/Light LocalStorage)"]
        Shell["Responsive Navigation: Navbar | DashboardSidebar (Desktop + Mobile Hamburger Drawer)"]
        V1["Entry & Onboarding: Landing | AuthPage | 3-Step Onboarding (LocationSearch + GenZ Bio)"]
        V2["Discovery & Chat: Dashboard (computeSquadScore + SwipeCard PDF Preview) | Ctrl+K UserSearch | ChatInterface"]
        V3["Collaboration & AI: HackathonPage | MyCalendar (.ICS Export) | TeamAnalysis | TeamAgreement | IdeaSpark | Settings"]
    end

    subgraph Server ["2. Backend Server (Node.js + Express 5 + Socket.io v4)"]
        MW["Security & Upload Layer: CORS Allowlist | verifyToken (JWT) | bcryptjs (12) | Multer MemoryStorage (5MB)"]
        AuthAPI["Auth APIs: POST /api/signup | /api/login | /api/google-login"]
        OnboardAPI["Onboarding & GitHub: POST /api/resume/parse | POST /api/github/analyze | POST /api/onboarding"]
        MatchAPI["Discovery & Swipe: GET /api/users | /api/users/nearby | /api/requests | POST /api/swipe | reset-swipes"]
        TeamAPI["Chat & Contract: GET /api/messages | /api/upload-chat-file | /api/team/* | DELETE /api/team/leave (-20 Karma)"]
        PlanAPI["AI & Calendar: GET /api/live-hackathons | POST /api/calendar | /api/events | POST /api/idea-spark"]
        Socket["Socket.io Server: Personal Rooms (userId) & Team Rooms (teamId)"]
    end

    subgraph Services ["3. Backend Intelligence Services"]
        GemSvc["geminiService.js: pdf-parse + /URI Link Extractor + <10ms Regex + Gemini Flash"]
        GitSvc["githubService.js: Repos + Stars + 365d Commits + Active Days -> 0-100 Dev Score"]
        IdeaSvc["aiService.js: Squad-Sized Prompt + JSON Mode Blueprints + Fallback"]
        HackSvc["findHack.js: Live Hackathon Scanner + Curated India Fallback"]
    end

    subgraph DataExt ["4. Database & External APIs"]
        Mongo["MongoDB Atlas: users (2dsphere GeoJSON) | teams (Agreement) | messages | calendars | events"]
        Ext["External Services: GitHub REST & Graph | Google Gemini Flash | Firebase Auth | Nominatim + 60+ College Index"]
    end

    Ctx --> Shell
    Shell --> V1
    Shell --> V2
    Shell --> V3

    V1 -->|REST| AuthAPI
    V1 -->|PDF + URL| OnboardAPI
    V2 -->|REST| MatchAPI
    V2 <-->|WebSocket| Socket
    V3 -->|REST| TeamAPI
    V3 -->|REST| PlanAPI
    V3 <-->|WebSocket| Socket

    AuthAPI --> MW
    OnboardAPI --> MW
    MatchAPI --> MW
    TeamAPI --> MW

    OnboardAPI --> GemSvc
    OnboardAPI --> GitSvc
    PlanAPI --> IdeaSvc
    PlanAPI --> HackSvc

    GemSvc --> Ext
    GitSvc --> Ext
    IdeaSvc --> Ext
    HackSvc --> Ext

    AuthAPI --> Mongo
    OnboardAPI --> Mongo
    MatchAPI --> Mongo
    TeamAPI --> Mongo
    PlanAPI --> Mongo
    Socket --> Mongo
```

### B. Complete End-to-End Runtime Flow (`Onboarding -> Match -> Auto-Chat -> Contract -> Launch`)

```mermaid
sequenceDiagram
    actor U as Student (Browser / Mobile)
    participant FE as React UI (Onboarding & Dashboard)
    participant API as Express 5 API + Services
    participant IO as Socket.io Server
    participant DB as MongoDB Atlas
    participant EXT as Gemini + GitHub API

    U->>FE: Sign in (Google OAuth / Email)
    FE->>API: POST /api/google-login or /api/login
    API->>DB: Verify user & issue 24h JWT
    U->>FE: Step 1 (0ms College + GenZ Bio) & Step 2 (Drop PDF + GitHub)
    FE->>API: POST /api/resume/parse (Memory PDF Buffer)
    API->>EXT: pdf-parse + /URI links + Gemini Flash + GitHub Dev Score
    EXT-->>FE: Auto-filled Skills, Links & 0-100 Dev Score (< 1s)
    FE->>API: POST /api/onboarding (skipAiParsing: true + GeoJSON [lng, lat])
    API->>DB: Persist Profile, Base64 Resume PDF & Dev Score

    FE->>API: GET /api/users & /api/users/nearby ($near 2dsphere)
    DB-->>FE: Return unswiped profiles (computed Squad Score ranking)
    U->>FE: Preview Resume PDF / Portfolio or Ctrl+K Top Dev Search
    U->>FE: Swipe Right -> POST /api/swipe
    API->>DB: Mutual match saved in both matches[] + Auto "Hi!" Message saved
    API->>IO: Emit match_found + receive_message to both user rooms
    IO-->>FE: 7.5s Confetti Popup + Live Chat opens with Auto-"Hi!"

    U->>FE: Create Squad -> Team Contract & Sign
    FE->>IO: Join team_<teamId> & broadcast contract_updated / member_signed
    API->>DB: Lock Contract at 100% Signed (or -20 Karma if abandoned)
    U->>FE: Idea Spark + Hackathon Radar -> Save Event -> Export .ICS
```

### C. Board Par Architecture Explain Karne Ke 4 Crisp Points
1. **Layered Clean Architecture:** Presentation (`React 18 + Contexts`), Transport (`REST + Socket.io`), Intelligence (`geminiService`, `githubService`, `aiService`, `findHack`), aur Persistence (`MongoDB 2dsphere`) cleanly separated hain.
2. **Real-Time Room Topology:** Har user login par 2 tarah ke Socket rooms hote hain — personal room (`userId`) DM & `match_found` alerts ke liye, aur shared team room (`team_<teamId>`) live Digital Contract co-editing aur signatures ke liye.
3. **Hybrid Speed + Resilience:** College search `0ms` local index + Nominatim se chalta hai; Resume parsing `<10ms` regex + `/URI` extractor + Gemini Flash timeout fallback se chalta hai; Resume PDF Base64 Data URL MongoDB mein rehta hai jisse client-side `Blob` preview milta hai bina disk loss ke.
4. **Cross-Device & Accessible UI:** Centralized `ThemeContext` Dark/Light mode save karta hai aur `DashboardSidebar` desktop collapsible rail aur mobile Hamburger `<Sheet>` drawer dono handle karta hai.

```
+-----------------------------------------------------------------------------------+
|                      QUICK REFERENCE SUMMARY DIAGRAM (ASCII)                      |
|  [React SPA: Auth/Theme/Swipe/Ctrl+K/Chat/Balance/Contract/Calendar/IdeaSpark]    |
|                                   |  REST + Socket.io                             |
|  [Express 5 + Multer + JWT] --> [Services: Gemini | GitHub DevScore | HackRadar]  |
|                                   |                                               |
|  [MongoDB Atlas: users(2dsphere) | teams(Agreement) | messages | calendars]       |
+-----------------------------------------------------------------------------------+
```

---

## 4. Tech Stack & Core Logic Summary

| Layer | Technology | Role in GitTogether | Why Selected? |
|---|---|---|---|
| **Frontend** | **React 18 + TypeScript + Vite** | SPA architecture, type-safe state, `esbuild` console/debugger stripping | Compile-time type safety + ultra-fast HMR & small prod chunks. |
| **Styling & UX** | **Tailwind CSS + shadcn/ui + Framer Motion** | Global `ThemeContext` (Dark default + Light toggle), Tinder swipe drag physics, Confetti | Accessible Radix primitives + zero-lag spring swipe gestures. |
| **Analytics** | **Recharts (`RadarChart`)** | 6-axis Team Balance radar & coverage analysis | Declarative, responsive SVG visualization. |
| **Backend & Sockets** | **Node.js + Express 5 + Socket.io v4** | REST APIs, real-time match notifications, auto-Hi room broadcast, live contracts | Persistent room-based pub/sub (`userId` & `team_<id>`). |
| **Database** | **MongoDB + Mongoose (`2dsphere`)** | User profiles, GeoJSON coordinates, embedded contracts, chat messages, events | Schema flexibility + native `$near` campus geospatial queries. |
| **PDF & AI Pipeline** | **`pdf-parse` + `multer` + Gemini Flash** | Text + `/URI` hyperlink extraction, `<10ms` regex scan + `4.5s` Gemini + PDF buffer fallback | Never blocks onboarding even if AI API is slow/offline. |
| **Proof-of-Work** | **GitHub REST + Contributions Scraper (`githubService.js`)** | Calculates real `Dev Score (0–100)` from repos, stars, commits, active days | Prevents fake profiles; verifies real coding consistency. |
| **Geolocation** | **Hybrid 60+ College Index + Nominatim** | Instant `0ms` college autocomplete + coordinate geocoding | Works on short names (`DTU`, `VIT`) without paid Maps keys. |

---

## 5. Top 12 Examiner Viva Questions & Crisp Answers

1. **Q: Onboarding par Resume Parsing + GitHub Extraction kaise kaam karta hai?**
   * **A:** *"Sir, Step 2 par PDF upload hote hi `POST /api/resume/parse` memory buffer par `pdf-parse` se text aur `extractPdfUriLinks` se PDF ke `/URI` annotations (hidden icon links) nikaalta hai. `<10 ms` regex heuristic + Gemini Flash (`4.5s` timeout) se skills aur links nikaal kar backend automatically GitHub metrics analyze karta hai aur Step 3 par `skipAiParsing: true` bhej ke `~100 ms` mein save kar deta hai."*

2. **Q: GitHub ko mandatory kyun kiya aur Dev Score (0–100) kaise nikalta hai?**
   * **A:** *"Sir, hackathons mein kaafi log fake skills likh dete hain. `githubService.js` GitHub REST API se `public_repos`, `stargazers_count`, `followers`, aur contribution graph se 365-day `commits` & `activeDays` laata hai — aur weighted formula se `0–100` Dev Score deta hai. Agar account nahi hai, toh onboarding par direct `github.com/signup` prompt diya hai."*

3. **Q: College search fast kaise kiya? Nominatim slow nahi padta kya?**
   * **A:** *"Bilkul sir, pehle pure Nominatim par lag tha — isliye humne **Hybrid Search** lagaya: 60+ major engineering colleges & abbreviations (`DTU`, `VIT`, `NSUT`, `BITS`, `IIT`, `NIT`) local memory mein indexed hain jo `0 ms` par match karte hain, aur background Nominatim sirf rare colleges ke liye chalta hai."*

4. **Q: Squad Score formula kaise decide karta hai ki kaun best teammate hai?**
   * **A:** *"Set-Theoretic Complementarity ($C \setminus U$) se — yaani candidate ki unique skills jo mere paas nahi hain, plus role diversity bonus (Frontend + Backend), aur verified GitHub Dev Score boost. Card par clearly `Fills gap: ...` bhi dikhta hai."*

5. **Q: Resume PDF ko bina extra external storage (AWS S3/disk) ke profile card par kaise preview karte ho?**
   * **A:** *"Cloud servers par local `uploads/` restart par delete ho jaata hai. Hum 5 MB PDF ko Data URL mein MongoDB mein store karte hain, aur `SwipeCard` par `'Resume'` click hone par frontend `atob` se `Blob` aur `URL.createObjectURL` bana kar safe in-app `<iframe>` modal mein preview karta hai."*

6. **Q: Match hone par Socket.io mein kya-kya hota hai?**
   * **A:** *"Mutual right-swipe par backend dono users ko `matches` array mein add karta hai, `io.to(targetUserId).emit('match_found')` se 7.5-second confetti celebration trigger karta hai, aur automatically MongoDB mein initial `'Hi!'` greeting message save karke dono users ke Socket rooms mein broadcast kar deta hai."*

7. **Q: Auto team-assignment ki jagah Swipe UI + `Ctrl+K` Search dono kyun rakhe?**
   * **A:** *"Swipe UI algorithmically ranked **consent-based discovery** deta hai, aur **`Ctrl+K` UserSearch Hub** ek Spotlight command palette + **Top Dev Score Leaderboard** ki tarah kaam karta hai taaki aap specific college (`DTU`), skill (`PyTorch`), ya highest-scoring developer ko directly find kar sakein."*

8. **Q: Team Balance aur Team Contract features kya solve karte hain?**
   * **A:** *"**Team Balance** 6-axis Recharts Radar se skill gaps dikhata hai (e.g. 'Backend missing'), aur **Team Contract** real-time Socket.io room (`team_<teamId>`) par Roles, IP rules aur Digital Signatures lock karta hai. Agar koi Signed team chhodta hai toh **Karma Score `-20`** penalize hota hai."*

9. **Q: Hackathon Radar aur My Calendar kaise synced hain?**
   * **A:** *"**Hackathon Radar** 24h cached events dikhata hai; 'Save' par `POST /api/calendar` hackathon ko `Calendar` + `Event` collections mein store karta hai, jo **My Calendar** par countdown pills ke saath dikhta hai aur `.ics` file bankar Google Calendar mein export ho sakta hai."*

10. **Q: Agar Gemini API quota ya internet issue aaye viva demo mein toh?**
    * **A:** *"Har AI call mein `4.5s–7s` timeout + deterministic fallback hai: Resume heuristic mode mein chalta hai, Hackathon Radar curated list deta hai, aur Idea Forge squad-size-tuned fallback blueprints serve karta hai — app kabhi crash nahi hoti."*

11. **Q: Global Dark/Light Theme kaise implement kiya hai?**
    * **A:** *"Ek centralized `ThemeContext` `localStorage` (`'gittogether-theme'`) se default `'dark'` state manage karta hai aur root `<html>` classlist toggle karta hai; saare pages Semantic CSS tokens (`bg-background`, `text-foreground`, `dark:*`) use karte hain."*

12. **Q: Console warnings/errors aur security kaise handle kari?**
    * **A:** *"Saare debug `console.*` hata diye, Vite prod config mein `esbuild: { drop: ['console', 'debugger'] }` lagaya, passwords `bcryptjs` (12 rounds) se hash hote hain, har private endpoint `verifyToken` JWT middleware se protected hai, aur Radix modals mein proper `DialogDescription` hai."*

---

## 6. Kal Ka Exact 5-Minute Live Demo Script

1. **Intro (30s):** Landing (`/`) dikhao → Navbar mein **Light/Dark Theme Toggle** flip karke dark par wapas aao → **Auth (`/auth`)** se Create Account / Login.
2. **Onboarding Spotlight (90s):**
   * **Step 1:** Name daalo → College box mein sirf `"dtu"` ya `"vit"` type karo aur **0ms instant dropdown** dikhao → **⚡ GenZ Bio** dropdown se 1-click bio choose karo → Next.
   * **Step 2:** **Try Sample PDF** (ya apna PDF) upload karo → `<1s` skill extraction + **Preview** dikhao → GitHub **`Analyze`** se **live Dev Score Card (`Repos`, `Stars`, `Commits`, `Active`, `/100 Score`)** aur Portfolio URL dikhao → Next.
   * **Step 3:** Auto-selected skills + Mode (**Beast**) → **Start Matching**.
3. **Dashboard, Resume Preview & `Ctrl+K` (60s):**
   * Card par **`XX% Squad Fit`**, **`Fills gap`**, aur bottom **`Resume`** button click karke **in-app PDF Preview Modal** + **`Portfolio`** button dikhao.
   * Sidebar se **Search (`Ctrl+K`)** khol ke **`🏆 Top Dev Score`** leaderboard filter dikhao.
   * Right swipe (`→`) par mutual match dikha ke **7.5s Confetti + Auto `"Hi!"` in Socket Chat Room** dikhao.
4. **End-to-End Collaboration Suite (60s):**
   * **Hackathons → Save → My Calendar (`In Xd` badge + `Export .ICS`)**.
   * **Team Balance** (6-axis Radar) → **Idea Forge** (`Initialize Forge` + `Add Milestone to Calendar`) → **Team Contract** (Live Progress Bar + PDF Export) → **Settings** (Karma Score `100/100` & Resume upload).

> **Last Tip:** Calm rehna, examiner ko code ki files nahi balki **user story + architecture flow** pe le jaana — jab aap *Hybrid Resume Parser + Mandatory GitHub Dev Score + In-App Blob Preview + Socket Auto-Greeting + Signed Contract Karma System* ek saath connect karke bologe, viva 10/10 jaayega!

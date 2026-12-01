const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

const KNOWN_SKILLS = [
  "React", "Next.js", "Vue", "Angular", "Svelte", "TypeScript", "JavaScript",
  "HTML", "CSS", "Tailwind CSS", "Redux", "Node.js", "Express", "NestJS",
  "Python", "Django", "Flask", "FastAPI", "Java", "Spring Boot", "C++", "C#",
  "Go", "Rust", "PHP", "Laravel", "Ruby", "Rails", "Swift", "Kotlin", "Flutter",
  "React Native", "MongoDB", "PostgreSQL", "MySQL", "SQLite", "Redis", "Prisma",
  "GraphQL", "REST API", "Socket.io", "Firebase", "Supabase", "AWS", "Azure",
  "GCP", "Docker", "Kubernetes", "Terraform", "CI/CD", "Git", "GitHub", "Linux",
  "TensorFlow", "PyTorch", "Scikit-Learn", "Keras", "OpenCV", "LangChain",
  "Machine Learning", "Deep Learning", "NLP", "RAG", "LLMs", "Data Science",
  "Pandas", "NumPy", "SQL", "Power BI", "Tableau", "Solidity", "Web3",
  "Ethereum", "Hardhat", "Figma", "UI/UX", "Cybersecurity", "Penetration Testing",
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractPdfUriLinks(buffer) {
  if (!buffer) return [];
  try {
    const raw = buffer.toString("latin1");
    const uris = new Set();
    const matches = raw.matchAll(/\/URI\s*\(([^)]+)\)/g);
    for (const m of matches) {
      const uri = String(m[1] || "").trim();
      if (uri.startsWith("http") || uri.includes("github.com") || uri.includes("linkedin.com")) {
        uris.add(uri);
      }
    }
    return Array.from(uris);
  } catch {
    return [];
  }
}

function heuristicResumeExtract(pdfText, pdfLinks = []) {
  const text = String(pdfText || "");
  const combinedSource = `${text}\n${pdfLinks.join("\n")}`;
  const skills = [];

  for (const skill of KNOWN_SKILLS) {
    const pattern = new RegExp(`(^|[^A-Za-z0-9])${escapeRegex(skill)}([^A-Za-z0-9]|$)`, "i");
    if (pattern.test(text)) {
      skills.push(skill);
    }
  }

  const githubMatch = combinedSource.match(
    /https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_-]+|github\.com\/[A-Za-z0-9_-]+/i
  );
  const linkedinMatch = combinedSource.match(
    /https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+|linkedin\.com\/in\/[A-Za-z0-9_-]+/i
  );
  const portfolioLink = pdfLinks.find(
    (u) =>
      /^https?:\/\//i.test(u) &&
      !/(github\.com|linkedin\.com|mailto:|google\.com|gmail\.com)/i.test(u)
  );

  const normalizeUrl = (u) => {
    if (!u) return "";
    return u.startsWith("http") ? u : `https://${u}`;
  };

  // Infer primary role from detected skills
  const lower = skills.join(" ").toLowerCase();
  let role = "FullStack";
  if (/(pytorch|tensorflow|scikit-learn|machine learning|deep learning|nlp|llms|langchain)/.test(lower)) {
    role = "AI/ML";
  } else if (/(flutter|react native|swift|kotlin)/.test(lower)) {
    role = "Mobile";
  } else if (/(docker|kubernetes|terraform|aws|ci\/cd)/.test(lower) && !/(react|next\.js)/.test(lower)) {
    role = "DevOps";
  } else if (/(node\.js|express|django|flask|fastapi|spring boot|mongodb|postgresql)/.test(lower) && !/(react|next\.js|vue|angular)/.test(lower)) {
    role = "Backend";
  } else if (/(react|next\.js|vue|angular|tailwind|figma)/.test(lower) && !/(node\.js|express|django|mongodb|postgresql)/.test(lower)) {
    role = "Frontend";
  } else if (/(pandas|numpy|tableau|power bi|data science)/.test(lower)) {
    role = "Data";
  } else if (/(cybersecurity|penetration testing)/.test(lower)) {
    role = "Cybersecurity";
  }

  // Extract first non-empty reasonable line as candidate name hint
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 3 && l.length <= 48 && !/@|http|resume|curriculum|vitae|phone|\d{5}/i.test(l));
  const nameHint = lines[0] && /^[A-Za-z .'-]+$/.test(lines[0]) ? lines[0] : "";

  return {
    name: nameHint,
    college: "",
    role,
    bio: skills.length > 0 ? `Builder experienced in ${skills.slice(0, 4).join(", ")}.` : "",
    github: normalizeUrl(githubMatch?.[0] || ""),
    linkedin: normalizeUrl(linkedinMatch?.[0] || ""),
    portfolio: portfolioLink || "",
    skills,
  };
}

const VALID_ROLES = [
  "Frontend",
  "Backend",
  "FullStack",
  "AI/ML",
  "Data",
  "Cybersecurity",
  "Mobile",
  "DevOps",
  "Design",
];

const parseResumeData = async (pdfText, pdfLinks = []) => {
  const heuristic = heuristicResumeExtract(pdfText, pdfLinks);
  const trimmedText = String(pdfText || "").slice(0, 7000).trim();

  if (!trimmedText || !genAI) {
    return {
      ...heuristic,
      parserMode: "heuristic",
    };
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `
      Extract structured developer onboarding data from this resume text.
      Return ONLY a single JSON object with these exact keys:
      {
        "name": "Candidate full name or empty string",
        "college": "College or university name or empty string",
        "role": "One of: Frontend, Backend, FullStack, AI/ML, Data, Cybersecurity, Mobile, DevOps, Design",
        "bio": "1 short crisp sentence (max 140 chars) summarizing their builder profile",
        "github": "Full GitHub URL if found, else empty string",
        "linkedin": "Full LinkedIn URL if found, else empty string",
        "portfolio": "Personal portfolio website URL if found (not github/linkedin), else empty string",
        "skills": ["Array of up to 15 technical skills (languages, frameworks, databases, tools)"]
      }

      Resume Text:
      ${trimmedText}
    `;

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Resume AI extraction timeout")), 4500)
    );

    const result = await Promise.race([
      model.generateContent(prompt),
      timeoutPromise,
    ]);

    const parsed = JSON.parse(result.response.text());
    const aiSkills = Array.isArray(parsed?.skills)
      ? parsed.skills.map((s) => String(s).trim()).filter(Boolean)
      : [];

    // Merge heuristic + AI skills cleanly (dedup case-insensitively)
    const mergedMap = new Map();
    for (const s of [...aiSkills, ...heuristic.skills]) {
      const key = s.toLowerCase();
      if (!mergedMap.has(key)) mergedMap.set(key, s);
    }

    const aiRole = VALID_ROLES.includes(parsed?.role) ? parsed.role : heuristic.role;

    return {
      name: String(parsed?.name || heuristic.name || "").trim(),
      college: String(parsed?.college || heuristic.college || "").trim(),
      role: aiRole,
      bio: String(parsed?.bio || heuristic.bio || "").slice(0, 160).trim(),
      github: String(parsed?.github || heuristic.github || "").trim(),
      linkedin: String(parsed?.linkedin || heuristic.linkedin || "").trim(),
      portfolio: String(parsed?.portfolio || heuristic.portfolio || "").trim(),
      skills: Array.from(mergedMap.values()).slice(0, 18),
      parserMode: "ai+heuristic",
    };
  } catch (err) {
    console.warn("⚠️ Gemini resume extraction fallback:", err.message);
    return {
      ...heuristic,
      parserMode: "heuristic",
    };
  }
};

const extractSkillsFromPDF = async (pdfText) => {
  const data = await parseResumeData(pdfText);
  return data.skills;
};

function extractReadableTextFromBuffer(buffer) {
  const raw = buffer.toString("latin1");
  // Extract text inside PDF text operators (...) and readable ASCII runs
  const parenMatches = Array.from(raw.matchAll(/\(([^()\\]{2,120})\)/g)).map(
    (m) => m[1]
  );
  if (parenMatches.length > 0) {
    return parenMatches.join(" ");
  }
  return raw.replace(/[^\x20-\x7E\n]+/g, " ").replace(/\s+/g, " ");
}

const parseResumeFromPdfBuffer = async (buffer, pdfLinks = []) => {
  if (!genAI) {
    return {
      ...heuristicResumeExtract(extractReadableTextFromBuffer(buffer), pdfLinks),
      parserMode: "heuristic",
    };
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `
      Extract structured developer onboarding data from this PDF resume.
      Return ONLY a single JSON object with these exact keys:
      {
        "name": "Candidate full name or empty string",
        "college": "College or university name or empty string",
        "role": "One of: Frontend, Backend, FullStack, AI/ML, Data, Cybersecurity, Mobile, DevOps, Design",
        "bio": "1 short crisp sentence (max 140 chars) summarizing their builder profile",
        "github": "Full GitHub URL if found, else empty string",
        "linkedin": "Full LinkedIn URL if found, else empty string",
        "portfolio": "Personal portfolio website URL if found (not github/linkedin), else empty string",
        "skills": ["Array of up to 15 technical skills"]
      }
    `;

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Gemini PDF buffer timeout")), 6000)
    );

    const result = await Promise.race([
      model.generateContent([
        prompt,
        {
          inlineData: {
            data: buffer.toString("base64"),
            mimeType: "application/pdf",
          },
        },
      ]),
      timeoutPromise,
    ]);

    const parsed = JSON.parse(result.response.text());
    const skills = Array.isArray(parsed?.skills)
      ? parsed.skills.map((s) => String(s).trim()).filter(Boolean)
      : [];

    const fallback = heuristicResumeExtract(extractReadableTextFromBuffer(buffer), pdfLinks);
    return {
      name: String(parsed?.name || fallback.name || "").trim(),
      college: String(parsed?.college || fallback.college || "").trim(),
      role: VALID_ROLES.includes(parsed?.role) ? parsed.role : fallback.role,
      bio: String(parsed?.bio || fallback.bio || "").slice(0, 160).trim(),
      github: String(parsed?.github || fallback.github || "").trim(),
      linkedin: String(parsed?.linkedin || fallback.linkedin || "").trim(),
      portfolio: String(parsed?.portfolio || fallback.portfolio || "").trim(),
      skills: skills.length ? skills.slice(0, 18) : fallback.skills,
      parserMode: "ai+pdf-vision",
    };
  } catch {
    return {
      ...heuristicResumeExtract(extractReadableTextFromBuffer(buffer), pdfLinks),
      parserMode: "heuristic",
    };
  }
};

module.exports = {
  extractSkillsFromPDF,
  parseResumeData,
  parseResumeFromPdfBuffer,
  extractPdfUriLinks,
};
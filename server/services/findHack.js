const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

const FALLBACK_HACKATHONS = [
  {
    id: "hack_sih_2026",
    title: "Smart India Hackathon 2026",
    host: "Ministry of Education & AICTE",
    location: "Pan-India (Hybrid)",
    prize: "₹1,00,000 per problem statement",
    dates: "Dec 18 - Dec 20, 2026",
    startDate: "2026-12-18",
    endDate: "2026-12-20",
    status: "Open",
    link: "https://www.sih.gov.in/",
    description:
      "India's largest nationwide innovation challenge empowering student squads to build real-world software and hardware solutions for public-sector problem statements.",
  },
  {
    id: "hack_ethindia_2026",
    title: "ETHIndia Builder Summit",
    host: "Devfolio & Ethereum Foundation",
    location: "Bengaluru, India",
    prize: "$50,000+ Bounty Pool",
    dates: "Dec 12 - Dec 14, 2026",
    startDate: "2026-12-12",
    endDate: "2026-12-14",
    status: "Live",
    link: "https://ethindia.co/",
    description:
      "36-hour flagship Web3 & AI-on-chain hackathon bringing together full-stack engineers, protocol designers, and student founders.",
  },
  {
    id: "hack_hackmit_india",
    title: "AI Genesis National Hack",
    host: "IIT Delhi TechSoc",
    location: "New Delhi, India",
    prize: "₹2,50,000 Prize Pool",
    dates: "Dec 26 - Dec 28, 2026",
    startDate: "2026-12-26",
    endDate: "2026-12-28",
    status: "Upcoming",
    link: "https://devfolio.co/hackathons",
    description:
      "Build production-ready Agentic AI, GenAI, and developer productivity tools in 36 intense hours with mentorship from industry architects.",
  },
  {
    id: "hack_finshield_2027",
    title: "FinShield Campus FinTech Hack",
    host: "IIIT Hyderabad E-Cell",
    location: "Hyderabad, India",
    prize: "₹1,50,000 + Incubation",
    dates: "Jan 10 - Jan 12, 2027",
    startDate: "2027-01-10",
    endDate: "2027-01-12",
    status: "Upcoming",
    link: "https://unstop.com/hackathons",
    description:
      "Focused on UPI security, fraud detection, automated compliance, and inclusive micro-lending solutions.",
  },
  {
    id: "hack_cloudnative_2027",
    title: "CloudNative & DevOps Sprint",
    host: "CNCF India Community",
    location: "Pune, India",
    prize: "₹1,20,000 + Cloud Credits",
    dates: "Jan 22 - Jan 24, 2027",
    startDate: "2027-01-22",
    endDate: "2027-01-24",
    status: "Open",
    link: "https://community.cncf.io/",
    description:
      "Create observability dashboards, Kubernetes operators, and zero-downtime deployment pipelines.",
  },
  {
    id: "hack_healthpulse_2027",
    title: "HealthPulse MedTech Hack",
    host: "IISc Innovation Hub",
    location: "Bengaluru, India",
    prize: "₹3,00,000 Grant",
    dates: "Feb 06 - Feb 08, 2027",
    startDate: "2027-02-06",
    endDate: "2027-02-08",
    status: "Upcoming",
    link: "https://devpost.com/hackathons",
    description:
      "Interdisciplinary healthcare hackathon combining medical imaging, diagnostics, and accessible patient care apps.",
  },
];

async function findHackathons() {
  if (!genAI) {
    return FALLBACK_HACKATHONS;
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" },
    });

    const currentDate = new Date().toISOString().split("T")[0];

    const prompt = `
      You are a specialized event data API. 
      Today's date is: ${currentDate}.
      
      Task: Find 6 major real or highly probable upcoming tech hackathons in India.
      
      Requirements:
      1. Dates must be in the future relative to ${currentDate}.
      2. IDs must be strings (e.g., "hack_01").
      3. Status must be one of: "Live", "Upcoming", "Open".
      4. Return a strictly valid JSON array.

      Schema:
      [
        {
          "id": "string",
          "title": "string",
          "host": "string",
          "location": "string",
          "prize": "string",
          "dates": "string (e.g. 'Jan 10-12, 2027')",
          "startDate": "YYYY-MM-DD",
          "endDate": "YYYY-MM-DD",
          "status": "string",
          "link": "string (valid URL)",
          "description": "string (short summary)"
        }
      ]
    `;

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Gemini Hackathon Radar timeout")), 6000),
    );

    const result = await Promise.race([
      model.generateContent(prompt),
      timeoutPromise,
    ]);

    const hackathons = JSON.parse(result.response.text());
    if (!Array.isArray(hackathons) || hackathons.length === 0) {
      return FALLBACK_HACKATHONS;
    }

    return hackathons.map((hack) => ({
      ...hack,
      id: String(hack.id || `hack_${Math.random().toString(36).slice(2, 11)}`),
      status: hack.status || "Upcoming",
    }));
  } catch (error) {
    console.warn("⚠️ Hackathon Radar using curated fallback:", error.message);
    return FALLBACK_HACKATHONS;
  }
}

module.exports = { findHackathons };
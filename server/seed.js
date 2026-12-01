// server/seed.js
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Robust .env resolution: supports running from root (node server/seed.js) or inside server (node seed.js)
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
if (!process.env.MONGO_URI) {
  require("dotenv").config();
}

const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  console.error("❌ Error: MONGO_URI is not defined in server/.env");
  process.exit(1);
}

// --- 1. Define Schema matching server/index.js ---
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String },
    college: { type: String },
    location: {
      type: { type: String, default: "Point" },
      coordinates: { type: [Number], index: "2dsphere" },
    },
    role: { type: String },
    skills: [String],
    bio: { type: String },
    linkedin: { type: String, default: "" },
    github: { type: String, default: "" },
    portfolio: { type: String, default: "" },
    resume: { type: String, default: "" },
    mode: { type: String, default: "Chill" },
    isOnboarded: { type: Boolean, default: true },
    avatarGradient: { type: String },
    karmaScore: { type: Number, default: 100 },
    swipedRight: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    swipedLeft: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    matches: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

// --- 2. 3 Rich, Detailed Hackathon Developer Cards ---
const mockUsers = [
  {
    name: "Aarav Sharma",
    email: "aarav.backend@gittogether.dev",
    role: "Backend",
    college: "IIT Delhi",
    location: {
      type: "Point",
      coordinates: [77.209, 28.6139], // [lng, lat] New Delhi
    },
    bio: "Systems & Backend Architect building sub-50ms REST/WebSocket APIs, distributed queues, and Dockerized cloud deployments. Won 2 national hackathons; looking for UI & AI builders.",
    skills: [
      "Node.js",
      "Express",
      "MongoDB",
      "PostgreSQL",
      "Redis",
      "Docker",
      "TypeScript",
      "AWS",
      "Socket.io",
    ],
    github: "https://github.com/aarav-sharma-sys",
    linkedin: "https://linkedin.com/in/aarav-sharma-backend",
    portfolio: "https://aarav-systems.dev",
    mode: "Beast",
    karmaScore: 98,
    avatarGradient: "linear-gradient(135deg, #7C3AED 0%, #A855F7 100%)",
    isOnboarded: true,
  },
  {
    name: "Sneha Reddy",
    email: "sneha.aiml@gittogether.dev",
    role: "AI/ML",
    college: "IIIT Hyderabad",
    location: {
      type: "Point",
      coordinates: [78.4867, 17.385], // [lng, lat] Hyderabad
    },
    bio: "GenAI & Applied ML Researcher specializing in multi-agent RAG pipelines, Gemini/LLM orchestration, and FastAPI model serving. SIH finalist eager to ship real-world AI products.",
    skills: [
      "Python",
      "PyTorch",
      "LangChain",
      "RAG",
      "FastAPI",
      "TensorFlow",
      "Hugging Face",
      "Vector DBs",
      "LLMs",
    ],
    github: "https://github.com/sneha-reddy-ai",
    linkedin: "https://linkedin.com/in/sneha-reddy-ml",
    portfolio: "https://sneha-genai.dev",
    mode: "Beast",
    karmaScore: 100,
    avatarGradient: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
    isOnboarded: true,
  },
  {
    name: "Riya Verma",
    email: "riya.design@gittogether.dev",
    role: "Design",
    college: "DTU Delhi",
    location: {
      type: "Point",
      coordinates: [77.1177, 28.7501], // [lng, lat] DTU Delhi
    },
    bio: "Product Designer & Frontend Engineer crafting pitch-winning interfaces, interactive prototypes, and buttery Framer Motion flows. Obsessed with clean UX and pixel-perfect dark/light systems.",
    skills: [
      "Figma",
      "UI/UX",
      "React",
      "Next.js",
      "Tailwind CSS",
      "Framer Motion",
      "TypeScript",
      "Design Systems",
    ],
    github: "https://github.com/riya-verma-ui",
    linkedin: "https://linkedin.com/in/riya-verma-design",
    portfolio: "https://riyaverma.design",
    mode: "Chill",
    karmaScore: 96,
    avatarGradient: "linear-gradient(135deg, #6366F1 0%, #A855F7 100%)",
    isOnboarded: true,
  },
];

// --- 3. Wipe All Existing Records & Seed 3 Detailed Cards ---
const seedDB = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB successfully.");

    console.log("🧹 Deleting all existing users and related records...");
    const deleteResult = await User.deleteMany({});
    console.log(`🗑️ Removed ${deleteResult.deletedCount} user records.`);

    const collectionsToClean = ["messages", "teams", "events", "calendars", "agreements"];
    for (const col of collectionsToClean) {
      if (mongoose.connection.collections[col]) {
        const res = await mongoose.connection.collection(col).deleteMany({});
        console.log(`🗑️ Cleared ${res.deletedCount} records from ${col}.`);
      }
    }

    const hashedPassword = await bcrypt.hash("password123", 10);

    const dummyResume =
      "data:application/pdf;base64,JVBERi0xLjcKCjEgMCBvYmogICUgZW50cnkgcG9pbnQKPDwKICAvVHlwZSAvQ2F0YWxvZwogIC9QYWdlcyAyIDAgUgo+PgplbmRvYmoKCjIgMCBvYmoKPDwKICAvVHlwZSAvUGFnZXwKICAvTWVkaWFCb3ggWyAwIDAgMjAwIDIwMCBdCiAgL0NvdW50IDEKICAvS2lkcyBbIDMgMCBSIF0KPj4KZW5kb2JqCgozIDAgb2JqCjw8CiAgL1R5cGUgL1BhZ2UKICAvUGFyZW50IDIgMCBSCj4+CmVuZG9iagp0cmFpbGVyCjw8CiAgL1Jvb3QgMSAwIFIKPj4KJSVFT0Y=";

    console.log("\n🌱 Seeding 3 detailed developer cards...");
    let count = 0;
    for (const userData of mockUsers) {
      await User.create({
        ...userData,
        password: hashedPassword,
        resume: dummyResume,
      });
      count++;
      console.log(
        `  👤 [${count}/3] Created: ${userData.name} (${userData.role}) - ${userData.college} | Karma: ${userData.karmaScore}`
      );
    }

    const totalNow = await User.countDocuments();
    console.log(`\n🎉 Success! Database now has exactly ${totalNow} detailed developer cards.`);
    console.log("✨ Password for seeded demo accounts: password123");

    await mongoose.connection.close();
    console.log("🔒 MongoDB connection closed cleanly.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed Error:", error);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
};

seedDB();

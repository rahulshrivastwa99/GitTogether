const express = require("express");
const mongoose = require("mongoose");
const pdf = require("pdf-parse");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
// 1. Import multer at the top
const multer = require("multer");
const path = require("path");
const fs = require("fs");
// const upload = multer({ dest: "uploads/" });
const http = require("http"); // 🔥 IMPORT HTTP
const { Server } = require("socket.io"); // 🔥 IMPORT SOCKET.IO
const axios = require("axios");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
if (!process.env.MONGO_URI) {
  require("dotenv").config();
}
const { GoogleGenerativeAI } = require("@google/generative-ai");
const app = express();
// const Team = require("./models/team"); // Add this near other model imports
const {
  generateHackathonIdeas,
  fetchAIGeneratedHackathons,
} = require("./services/aiService");
const { findHackathons } = require("./services/findHack"); // <-- Add this line
// const { generateHackathonIdeas } = require("./services/aiService");
const Calendar = require("./models/calendar");
const Agreement = require("./models/agreement");
const {
  extractSkillsFromPDF,
  parseResumeData,
  parseResumeFromPdfBuffer,
  extractPdfUriLinks,
} = require("./services/geminiService");
const { analyzeGitHubProfile } = require("./services/githubService");

// -------------------- GITHUB HELPERS --------------------
function slugifyRepoName(input) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function parseGitHubUsername(githubField) {
  if (!githubField) return null;
  const raw = String(githubField).trim();
  // Accept "username" or "https://github.com/username" or "github.com/username"
  const match = raw.match(/(?:github\.com\/)?([A-Za-z0-9-]{1,39})\/?$/i);
  return match?.[1] || null;
}

// -------------------- MIDDLEWARE --------------------

const allowedOrigins = [
  "http://localhost:8080",
  "http://localhost:5173", // For local testing
  "https://git-together-one.vercel.app", // 🔥 ADD YOUR VERCEL URL HERE
  "https://gittogether-epg7.onrender.com", // 🔥 ADD YOUR VERCEL URL HERE
];

app.use(express.json());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use((req, res, next) => {
  console.log(`📢 Incoming Request: ${req.method} ${req.url}`);
  next();
});
//---------- SOCKET.IO SETUP --------------------
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    // ❌ OLD (Wrong): origin: "allowedOrigins",
    // ✅ NEW (Correct): Remove the quotes to use your array variable
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.get("/", (req, res) => {
  res.send("GitTogether Backend is running 🚀");
});

// -------------------- MONGODB --------------------
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// -------------------- USER SCHEMA --------------------
const userSchema = new mongoose.Schema({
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
  isOnboarded: { type: Boolean, default: false },
  avatarGradient: { type: String },
  karmaScore: { type: Number, default: 100 }, // 🔥 ADDED KARMA SCORE
  devScore: { type: Number, default: 0 },
  githubStats: {
    username: { type: String, default: "" },
    publicRepos: { type: Number, default: 0 },
    totalStars: { type: Number, default: 0 },
    followers: { type: Number, default: 0 },
    totalCommits: { type: Number, default: 0 },
    activeDays: { type: Number, default: 0 },
    topLanguages: [String],
    activityLevel: { type: String, default: "Medium" },
  },
  swipedRight: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  swipedLeft: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  matches: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
});

const User = mongoose.model("User", userSchema);

// 2. 🔥 Message Schema (For Chat History)
const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const Message = mongoose.model("Message", messageSchema);

// -------------------- EVENT SCHEMA --------------------
const eventSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  date: { type: Date, required: true },
  type: {
    type: String,
    enum: ["Hackathon", "Meeting", "Deadline"],
    default: "Deadline",
  },
  description: { type: String },
});

const Event = mongoose.model("Event", eventSchema);

// -------------------- TEAM & AGREEMENT SCHEMA --------------------
const teamSchema = new mongoose.Schema({
  teamName: { type: String, required: true },
  hackathonName: { type: String, required: true },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  createdAt: { type: Date, default: Date.now }, // Shared Member List
  // Embedded Agreement (Shared by all members)
  agreement: {
    ipRule: { type: String, default: "opensource" },
    decisionRule: { type: String, default: "majority" },
    commitmentRule: { type: String, default: "balanced" },
    status: {
      type: String,
      enum: ["Draft", "Locked", "Signed"],
      default: "Draft",
    },
    signedMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Who has signed?
    memberDetails: [
      {
        // Individual commitments
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        role: String,
        hours: String,
        responsibility: String,
      },
    ],
  },
});

const Team = mongoose.models.Team || mongoose.model("Team", teamSchema);

// -------------------- SOCKET.IO LOGIC --------------------
io.on("connection", (socket) => {
  console.log(`⚡ User Connected: ${socket.id}`);

  // User joins a personal room based on their User ID
  socket.on("join_room", (userId) => {
    socket.join(userId);
    console.log(`👤 User joined room: ${userId}`);
  });

  // User joins a team room
  socket.on("join_team", (teamId) => {
    socket.join(`team_${teamId}`);
    console.log(`👥 User joined team room: team_${teamId}`);
  });

  // Handle sending messages
  socket.on("send_message", async (data) => {
    const { senderId, receiverId, content } = data;

    // 1. Save to MongoDB
    try {
      const newMessage = new Message({
        sender: senderId,
        receiver: receiverId,
        content,
      });
      await newMessage.save();

      // 2. Send to Receiver (Real-time)
      io.to(receiverId).emit("receive_message", newMessage);

      // 3. Send back to Sender (for UI update)
      io.to(senderId).emit("receive_message", newMessage);
    } catch (err) {
      console.error("Message Save Error:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });
});

// -------------------- AUTH MIDDLEWARE --------------------
const verifyToken = (req, res, next) => {
  console.log(`\n🛡️ [Middleware] Request: ${req.method} ${req.url}`);

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    console.log("❌ [Middleware] Blocked: Missing Authorization Header");
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  if (!token || token === "undefined" || token === "null") {
    console.log("❌ [Middleware] Blocked: Token is null/undefined string");
    return res.status(401).json({ message: "Auth failed" });
  }

  try {
    if (!process.env.JWT_SECRET) {
      console.error("🔥 CRITICAL ERROR: process.env.JWT_SECRET is missing!");
      throw new Error("Server misconfiguration");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    console.log("✅ [Middleware] Token Verified. User ID:", decoded.id);
    next();
  } catch (err) {
    console.log("❌ [Middleware] Verification Failed:", err.message);
    res.status(403).json({ message: "Invalid token" });
  }
};

// -------------------- ROUTES --------------------

function formatUserResponse(user) {
  return {
    id: user._id,
    _id: user._id,
    email: user.email,
    isOnboarded: Boolean(user.isOnboarded),
    name: user.name || "",
    college: user.college || "",
    role: user.role || "",
    bio: user.bio || "",
    skills: user.skills || [],
    github: user.github || "",
    linkedin: user.linkedin || "",
    portfolio: user.portfolio || "",
    mode: user.mode || "Chill",
    avatarGradient: user.avatarGradient || "",
    karmaScore: user.karmaScore ?? 100,
    devScore: user.devScore ?? 0,
    githubStats: user.githubStats || null,
  };
}

function normalizeMode(mode) {
  const m = String(mode || "Chill").trim().toLowerCase();
  if (m === "beast") return "Beast";
  if (m === "newbie") return "Newbie";
  return "Chill";
}

// 1. SIGNUP
app.post("/api/signup", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 12);

    const hex = () => Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0");
    const newUser = new User({
      email,
      password: hashedPassword,
      name: (name || "").trim() || email.split("@")[0] || "Developer",
      avatarGradient: `linear-gradient(135deg, #${hex()} 0%, #${hex()} 100%)`,
      isOnboarded: false,
    });

    await newUser.save();
    const token = jwt.sign(
      { email: newUser.email, id: newUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.status(201).json({
      token,
      user: formatUserResponse(newUser),
      message: "User created",
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating user" });
  }
});

// 2. LOGIN
app.post("/api/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { email: user.email, id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.status(200).json({
      token,
      user: formatUserResponse(user),
      message: "Login successful",
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
});

// GOOGLE LOGIN ROUTE
app.post("/api/google-login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { name, avatar } = req.body;

    let user = await User.findOne({ email });

    if (!user) {
      // Create new user automatically
      const hashedDummy = await bcrypt.hash("google_login_" + Date.now(), 10);
      user = new User({
        email,
        name: name || email.split("@")[0],
        password: hashedDummy,
        avatarGradient:
          avatar || "linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)",
        isOnboarded: false,
      });
      await user.save();
    }

    const token = jwt.sign(
      { email: user.email, id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.status(200).json({
      token,
      user: formatUserResponse(user),
      message: "Google Login successful",
    });
  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).json({ message: "Auth Failed" });
  }
});

// 1. Configure how files are stored
// ADD THIS
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit to keep your DB healthy
});

app.use("/uploads", express.static("uploads"));
// 3. ONBOARDING
// 2. Update the Onboarding Route

// Add 'upload.single("resume")' as middleware to this specific route
// const pdf = require('pdf-parse');
// const { GoogleGenerativeAI } = require("@google-generative-ai");

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 3A. GITHUB PROFILE ANALYZER ENDPOINT
app.post("/api/github/analyze", verifyToken, async (req, res) => {
  try {
    const { github } = req.body;
    if (!github || !String(github).trim()) {
      return res.status(400).json({
        valid: false,
        message: "GitHub profile is required. Create one at github.com/signup to get your Dev Score.",
      });
    }
    const stats = await analyzeGitHubProfile(github);
    if (!stats.valid) {
      return res.status(400).json(stats);
    }
    return res.status(200).json({ valid: true, stats });
  } catch (error) {
    return res.status(500).json({ valid: false, message: "GitHub analysis failed" });
  }
});

// 3B. FAST RESUME PARSING ENDPOINT (Text + PDF /URI Hyperlinks + Auto GitHub Analysis)
app.post(
  "/api/resume/parse",
  verifyToken,
  upload.single("resume"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No resume file uploaded" });
      }

      const isPdf =
        req.file.mimetype === "application/pdf" ||
        req.file.originalname.toLowerCase().endsWith(".pdf");

      if (!isPdf) {
        return res.status(400).json({
          message: "Please upload a PDF file for instant AI skill extraction.",
        });
      }

      const pdfLinks = extractPdfUriLinks(req.file.buffer);
      const parsePdf = typeof pdf === "function" ? pdf : pdf.default;
      let extractedText = "";
      try {
        const pdfData = await parsePdf(req.file.buffer);
        extractedText = (pdfData?.text || "").trim();
      } catch {
        extractedText = "";
      }

      const extracted =
        extractedText.length >= 25
          ? await parseResumeData(extractedText, pdfLinks)
          : await parseResumeFromPdfBuffer(req.file.buffer, pdfLinks);

      let githubStats = null;
      if (extracted.github) {
        const ghResult = await analyzeGitHubProfile(extracted.github);
        if (ghResult.valid) {
          githubStats = ghResult;
          // Merge top GitHub languages cleanly into suggested skills
          const merged = new Map();
          [...(extracted.skills || []), ...(ghResult.topLanguages || [])].forEach((s) => {
            const key = String(s).toLowerCase();
            if (!merged.has(key)) merged.set(key, s);
          });
          extracted.skills = Array.from(merged.values()).slice(0, 18);
        }
      }

      return res.status(200).json({
        message: "Resume parsed successfully",
        extracted,
        githubStats,
        pdfLinksCount: pdfLinks.length,
        aiSuggestedSkills: extracted.skills || [],
        parserMode: extracted.parserMode,
        textLength: extractedText.length,
      });
    } catch (error) {
      console.error("Resume Parse Error:", error.message);
      return res.status(500).json({
        message: "Could not parse PDF resume. You can select skills manually.",
      });
    }
  },
);

// 4. ONBOARDING FINAL SAVE (GitHub Mandatory + Dev Score Storage)
app.post(
  "/api/onboarding",
  verifyToken,
  upload.single("resume"),
  async (req, res) => {
    try {
      const {
        name,
        college,
        role,
        skills,
        bio,
        github,
        linkedin,
        portfolio,
        mode,
        avatarGradient,
        skipAiParsing,
        githubStats: rawGithubStats,
        lat,
        lng,
      } = req.body;

      if (!github || !String(github).trim()) {
        return res.status(400).json({
          message:
            "GitHub profile is mandatory. Create an account on github.com/signup to get your Dev Score.",
        });
      }

      let resumeData = "";
      let aiSuggestedSkills = [];

      if (req.file) {
        const shouldParse = skipAiParsing !== "true";
        if (shouldParse) {
          try {
            const pdfLinks = extractPdfUriLinks(req.file.buffer);
            const parsePdf = typeof pdf === "function" ? pdf : pdf.default;
            const data = await parsePdf(req.file.buffer);
            const extracted = await parseResumeData(data.text || "", pdfLinks);
            aiSuggestedSkills = extracted.skills || [];
          } catch (aiErr) {
            console.error(
              "AI Skill Extraction failed, continuing with save:",
              aiErr.message,
            );
          }
        }

        const b64 = Buffer.from(req.file.buffer).toString("base64");
        resumeData = `data:${req.file.mimetype};base64,${b64}`;
      }

      let parsedSkills;
      if (skills !== undefined) {
        try {
          parsedSkills = typeof skills === "string" ? JSON.parse(skills) : skills;
        } catch {
          parsedSkills = [];
        }
      }

      let resolvedGithubStats = null;
      if (rawGithubStats) {
        try {
          resolvedGithubStats =
            typeof rawGithubStats === "string"
              ? JSON.parse(rawGithubStats)
              : rawGithubStats;
        } catch {
          resolvedGithubStats = null;
        }
      }
      if (!resolvedGithubStats) {
        const ghCheck = await analyzeGitHubProfile(github);
        if (ghCheck.valid) resolvedGithubStats = ghCheck;
      }

      const updateData = {
        isOnboarded: true,
      };
      if (name !== undefined) updateData.name = name;
      if (college !== undefined) updateData.college = college;
      if (role !== undefined) updateData.role = role;
      if (bio !== undefined) updateData.bio = bio;
      if (github !== undefined) updateData.github = resolvedGithubStats?.profileUrl || github;
      if (linkedin !== undefined) updateData.linkedin = linkedin;
      if (portfolio !== undefined) updateData.portfolio = portfolio;
      if (mode !== undefined) updateData.mode = normalizeMode(mode);
      if (Array.isArray(parsedSkills)) updateData.skills = parsedSkills;
      if (avatarGradient) updateData.avatarGradient = avatarGradient;
      if (resolvedGithubStats) {
        updateData.devScore = resolvedGithubStats.devScore || 0;
        updateData.githubStats = {
          username: resolvedGithubStats.username || "",
          publicRepos: resolvedGithubStats.publicRepos || 0,
          totalStars: resolvedGithubStats.totalStars || 0,
          followers: resolvedGithubStats.followers || 0,
          totalCommits: resolvedGithubStats.totalCommits || 0,
          activeDays: resolvedGithubStats.activeDays || 0,
          topLanguages: resolvedGithubStats.topLanguages || [],
          activityLevel: resolvedGithubStats.activityLevel || "Medium",
        };
      }

      if (lat !== undefined && lng !== undefined) {
        const parsedLat = parseFloat(lat);
        const parsedLng = parseFloat(lng);

        if (
          !isNaN(parsedLat) &&
          !isNaN(parsedLng) &&
          parsedLat >= -90 &&
          parsedLat <= 90 &&
          parsedLng >= -180 &&
          parsedLng <= 180
        ) {
          updateData.location = {
            type: "Point",
            coordinates: [parsedLng, parsedLat],
          };
        }
      }

      if (resumeData) {
        updateData.resume = resumeData;
      }

      const user = await User.findByIdAndUpdate(req.user.id, updateData, {
        new: true,
      }).select("-password");

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json({
        message: "Profile updated successfully 🚀",
        user: formatUserResponse(user),
        aiSuggestedSkills,
      });
    } catch (error) {
      console.error("Onboarding Update Error:", error);
      res.status(500).json({ message: "Update failed", error: error.message });
    }
  },
);

app.get("/api/test-ai", async (req, res) => {
  try {
    // Sample text to simulate what pdf-parse would extract
    const sampleText =
      "John Doe. Skills: React, Node.js, MongoDB, Python, Docker.";

    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const prompt = `Analyze this text and return ONLY a JSON array of technical skills: ${sampleText}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const cleanedText = response
      .text()
      .replace(/```json|```/g, "")
      .trim();
    console.log("AI Testing oF resume parsing Successfull...🎉");
    res.json({
      status: "AI is working!",
      foundSkills: JSON.parse(cleanedText),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const handleNearbyQuery = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);

    if (
      !currentUser ||
      !currentUser.location ||
      !Array.isArray(currentUser.location.coordinates) ||
      currentUser.location.coordinates.length !== 2
    ) {
      return res.json([]);
    }

    const excludedIds = [
      req.user.id,
      ...(currentUser.swipedRight || []),
      ...(currentUser.swipedLeft || []),
      ...(currentUser.matches || []),
    ];

    const nearbyUsers = await User.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: currentUser.location.coordinates,
          },
          $maxDistance: 50000, // 50km campus/city radius
        },
      },
      _id: { $nin: excludedIds },
    })
      .select("-password")
      .limit(20);

    res.json(nearbyUsers);
  } catch (err) {
    console.error("Nearby fetch error:", err.message);
    res.json([]);
  }
};

app.get("/nearby", verifyToken, handleNearbyQuery);
app.get("/api/users/nearby", verifyToken, handleNearbyQuery);

// TEMP TEST ROUTE: Call this via browser to set your location instantly
app.get("/api/debug/set-location", verifyToken, async (req, res) => {
  try {
    const testLat = 28.6139; // Delhi Lat
    const testLng = 77.209; // Delhi Lng

    await User.findByIdAndUpdate(req.user.id, {
      location: {
        type: "Point",
        coordinates: [testLng, testLat],
      },
    });
    // console.log("Working good the testing");
    res.send("Location set to Delhi! Now try /api/users/nearby");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// 4. GET USERS FEED
app.get("/api/users", verifyToken, async (req, res) => {
  try {
    const myId = req.user.id;
    const currentUser = await User.findById(myId);
    if (!currentUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const excludedIds = [
      myId,
      ...(currentUser.swipedRight || []),
      ...(currentUser.swipedLeft || []),
      ...(currentUser.matches || []),
    ];

    const users = await User.find({
      _id: { $nin: excludedIds },
    })
      .select("-password")
      .limit(30);

    res.json(users);
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// RESET SWIPES (Useful for re-exploring candidates or demoing)
app.post("/api/users/reset-swipes", verifyToken, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, {
      $set: { swipedLeft: [] },
    });
    res.json({ message: "Passed profiles restored to deck" });
  } catch (err) {
    res.status(500).json({ message: "Failed to reset swipes" });
  }
});

// GET CONNECTION REQUESTS (Received & Sent)
app.get("/api/requests", verifyToken, async (req, res) => {
  try {
    const myId = req.user.id;
    const currentUser = await User.findById(myId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const matchIds = (currentUser.matches || []).map((id) => id.toString());
    const leftIds = (currentUser.swipedLeft || []).map((id) => id.toString());

    const received = await User.find({
      swipedRight: myId,
      _id: { $nin: [...matchIds, ...leftIds, myId] },
    }).select("name college role bio skills avatarGradient karmaScore devScore githubStats mode github linkedin portfolio resume");

    const sent = await User.find({
      _id: {
        $in: (currentUser.swipedRight || []).filter(
          (id) => !matchIds.includes(id.toString()),
        ),
      },
    }).select("name college role bio skills avatarGradient karmaScore devScore githubStats mode github linkedin portfolio resume");

    res.json({ received, sent });
  } catch (err) {
    console.error("Requests fetch error:", err);
    res.status(500).json({ message: "Failed to fetch requests" });
  }
});

// 5. SWIPE ACTION (🔥 FIXED MATCH LOGIC)
app.post("/api/swipe", verifyToken, async (req, res) => {
  try {
    const { targetUserId, direction } = req.body;
    const currentUserId = req.user.id;

    if (!targetUserId) {
      return res.status(400).json({ message: "targetUserId is required" });
    }

    if (direction === "left") {
      await User.findByIdAndUpdate(currentUserId, {
        $addToSet: { swipedLeft: targetUserId },
      });
      return res.json({ match: false });
    }

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!currentUser.swipedRight.some((id) => id.toString() === targetUserId)) {
      currentUser.swipedRight.push(targetUserId);
      await currentUser.save();
    }

    // Check for a mutual match
    if (targetUser.swipedRight.some((id) => id.toString() === currentUserId)) {
      if (!currentUser.matches.some((id) => id.toString() === targetUserId)) {
        currentUser.matches.push(targetUserId);
        await currentUser.save();
      }
      if (!targetUser.matches.some((id) => id.toString() === currentUserId)) {
        targetUser.matches.push(currentUserId);
        await targetUser.save();
      }

      // Notify target user in real time
      io.to(targetUserId).emit("match_found", {
        id: currentUser._id,
        name: currentUser.name,
        avatarGradient: currentUser.avatarGradient,
        role: currentUser.role,
        college: currentUser.college,
        bio: currentUser.bio,
        skills: currentUser.skills,
        karmaScore: currentUser.karmaScore,
        devScore: currentUser.devScore,
        githubStats: currentUser.githubStats,
        github: currentUser.github,
        linkedin: currentUser.linkedin,
        portfolio: currentUser.portfolio,
        resume: currentUser.resume,
        mode: currentUser.mode,
      });

      // Auto-send initial "Hi!" greeting in the Socket chat room if no prior history exists
      try {
        const existingMsg = await Message.findOne({
          $or: [
            { sender: currentUserId, receiver: targetUserId },
            { sender: targetUserId, receiver: currentUserId },
          ],
        });
        if (!existingMsg) {
          const autoHi = new Message({
            sender: currentUserId,
            receiver: targetUserId,
            content: "Hi! 👋 We matched on GitTogether — let's build something awesome together!",
          });
          await autoHi.save();
          io.to(targetUserId).emit("receive_message", autoHi);
          io.to(currentUserId).emit("receive_message", autoHi);
        }
      } catch {
        // Non-fatal: match still succeeds even if greeting save fails
      }

      return res.json({ match: true });
    }
    res.json({ match: false });
  } catch (error) {
    res.status(500).json({ message: "Swipe failed" });
  }
});

// 7. GET MY MATCHES
app.get("/api/matches", verifyToken, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id).populate(
      "matches",
      "name college role bio skills avatarGradient karmaScore devScore githubStats github linkedin portfolio resume mode",
    );

    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(currentUser.matches);
  } catch (error) {
    console.error("Fetch Matches Error:", error);
    res.status(500).json({ message: "Failed to fetch matches" });
  }
});

// 🔥 8. GET CHAT HISTORY (New Route)
app.get("/api/messages/:partnerId", verifyToken, async (req, res) => {
  try {
    const myId = req.user.id;
    const { partnerId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: partnerId },
        { sender: partnerId, receiver: myId },
      ],
    }).sort({ timestamp: 1 }); // Sort by time (oldest first)

    res.json(messages);
  } catch (error) {
    console.error("Chat Error:", error);
    res.status(500).json({ message: "Failed to load chat" });
  }
});

// 6. IDEA SPARK (AI) - Now connects directly to Gemini
app.post("/api/idea-spark", async (req, res) => {
  try {
    // 1. Extract the new "Idea Forge" parameters from frontend
    // Note: 'skills' is now an Array ["React", "AI"], 'teamSize' is a number
    const { skills, theme, teamSize, mySkills } = req.body;

    console.log(
      `🤖 AI Generating Request: ${teamSize} Units | Theme: ${theme || "General"}`,
    );

    // 2. Fallback logic (Safety Net)
    // If 'skills' array is missing, fall back to the old 'mySkills' string
    const techStack =
      skills && skills.length > 0 ? skills : mySkills || "General Tech";

    // 3. Call the UPGRADED service function
    // Pass the 3 specific parameters needed for the new prompt logic
    const ideas = await generateHackathonIdeas(techStack, theme, teamSize);

    console.log(`🤖 AI Generated Ideas Successfully...🎉`);
    res.status(200).json({ ideas });
  } catch (error) {
    console.error("❌ Controller Error:", error.message);
    res.status(500).json({ message: "AI Core Unreachable. Systems offline." });
  }
});

//8...hackathon finder
app.get("/api/live-hackathons", async (req, res) => {
  try {
    console.log("📡 Initializing Hackathon Radar Scan...");

    // 1. Call the AI function
    // (This uses the 'findHackathons' function we defined earlier)
    const hackathons = await findHackathons();

    // 2. Safety Check: Ensure AI returned a valid array
    if (!Array.isArray(hackathons)) {
      console.warn("⚠️ AI returned invalid structure, serving empty array.");
      return res.status(200).json([]); // Prevent frontend crash
    }

    // 3. Success Response
    console.log(
      `✅ Scan Complete. Detected ${hackathons.length} live signals.`,
    );
    res.status(200).json(hackathons);
  } catch (error) {
    console.error("❌ Radar Offline:", error.message);

    // 4. Clean Error Response
    // The frontend checks (!response.ok), so 500 triggers the fallback UI
    res
      .status(500)
      .json({ message: "Unable to establish uplink with event servers." });
  }
});

// -------------------- MY CALENDAR ROUTES --------------------

// GET CALENDAR EVENTS
app.get("/api/calendar", verifyToken, async (req, res) => {
  try {
    const events = await Calendar.find({ userId: req.user.id }).sort({
      date: 1,
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch calendar events" });
  }
});

// UPLOAD CHAT FILE (Local /uploads storage for real-time chat attachments)
app.post(
  "/api/upload-chat-file",
  verifyToken,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const uploadDir = path.join(__dirname, "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const safeName = `${Date.now()}-${req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const filePath = path.join(uploadDir, safeName);
      fs.writeFileSync(filePath, req.file.buffer);
      const url = `${req.protocol}://${req.get("host")}/uploads/${safeName}`;
      return res.json({ url, name: req.file.originalname });
    } catch (error) {
      console.error("Chat file upload error:", error);
      return res.status(500).json({ message: "File upload failed" });
    }
  },
);

// ADD TO CALENDAR (and sync into Event collection so MyCalendar displays it immediately)
app.post("/api/calendar", verifyToken, async (req, res) => {
  try {
    const {
      title,
      date,
      startDate,
      note,
      host,
      location,
      prize,
      description,
      link,
    } = req.body;

    const calEntry = new Calendar({
      userId: req.user.id,
      title,
      date,
      note,
      host,
      location,
      prize,
      description,
      link,
    });
    await calEntry.save();

    // Sync to Event model with a valid Date so MyCalendar renders it
    let parsedDate = startDate ? new Date(startDate) : new Date(date);
    if (isNaN(parsedDate.getTime())) {
      parsedDate = new Date();
    }
    parsedDate.setHours(12, 0, 0, 0);

    const existingEvent = await Event.findOne({
      userId: req.user.id,
      title,
      type: "Hackathon",
    });

    if (!existingEvent) {
      await Event.create({
        userId: req.user.id,
        title,
        date: parsedDate,
        type: "Hackathon",
        description: [host, location, prize].filter(Boolean).join(" • "),
      });
    }

    res.json({ message: "Successfully added to calendar" });
  } catch (error) {
    res.status(500).json({ message: "Failed to save event" });
  }
});

// DELETE FROM CALENDAR
app.delete("/api/calendar/:id", verifyToken, async (req, res) => {
  try {
    await Calendar.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete event" });
  }
});

// -------------------- EVENT ROUTES --------------------

// 12. GET MY EVENTS
app.get("/api/events", verifyToken, async (req, res) => {
  try {
    const events = await Event.find({ userId: req.user.id }).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
});

// 13. ADD NEW EVENT
app.post("/api/events", verifyToken, async (req, res) => {
  try {
    const { title, date, type, description } = req.body;
    const newEvent = new Event({
      userId: req.user.id,
      title,
      date,
      type,
      description,
    });
    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ message: "Failed to add event" });
  }
});

// 14. DELETE EVENT

app.delete("/api/events/:id", verifyToken, async (req, res) => {
  try {
    await Event.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete event" });
  }
});

// ==================== ROUTE ORGANIZATION ====================
// 1. TEAM ROUTES
// 2. AGREEMENT ROUTES
// 3. USER ROUTES
// ============================================================
// ==================== 1. TEAM ROUTES ====================

// GET MY TEAM & AGREEMENT - Auto-populate memberDetails
app.get("/api/team", verifyToken, async (req, res) => {
  try {
    const team = await Team.findOne({ members: req.user.id })
      .populate("members", "name email role")
      .populate("agreement.memberDetails.userId", "name");

    if (!team) return res.json({ found: false });

    // ✅ CRITICAL: Auto-populate memberDetails if empty
    if (
      !team.agreement.memberDetails ||
      team.agreement.memberDetails.length === 0
    ) {
      team.agreement.memberDetails = team.members.map((member) => ({
        userId: member._id,
        name: member.name,
        role: "",
        hours: "",
        responsibility: "",
      }));
    }

    console.log("📦 Team sent with populated details:", {
      teamName: team.teamName,
      memberCount: team.members.length,
      detailsCount: team.agreement.memberDetails.length,
    });

    res.json({ found: true, team });
  } catch (error) {
    console.error("Team fetch error:", error);
    res.status(500).json({ message: "Error fetching team" });
  }
});

// ==================== GITHUB ROUTES ====================
// Create a GitHub repo for a team (only after contract is fully signed)
app.post("/api/team/:teamId/github-repo", verifyToken, async (req, res) => {
  try {
    const { teamId } = req.params;
    const requesterId = req.user.id;

    const team = await Team.findOne({ _id: teamId, members: requesterId })
      .populate("members", "name email role github")
      .lean();

    if (!team) {
      return res
        .status(404)
        .json({ message: "Team not found or access denied" });
    }

    if (team?.agreement?.status !== "Signed") {
      return res.status(400).json({
        message: "Repo can be created only after the contract is Signed.",
      });
    }

    const githubToken = process.env.GITHUB_TOKEN;
    const githubOwner = process.env.GITHUB_OWNER; // e.g. "my-org" or "my-username"
    const githubOwnerType = (
      process.env.GITHUB_OWNER_TYPE || "org"
    ).toLowerCase(); // "org" | "user"

    if (!githubToken || !githubOwner) {
      return res.status(400).json({
        code: "GITHUB_NOT_CONFIGURED",
        message:
          "Server GitHub token is not configured. Opening GitHub New Repository template instead.",
        suggestedRepoName: slugifyRepoName(`${team.teamName}-${team.hackathonName}`) || "gittogether-project",
      });
    }

    const baseName = slugifyRepoName(`${team.teamName}-${team.hackathonName}`);
    const repoName =
      baseName || slugifyRepoName(team.teamName) || `team-${teamId.slice(-6)}`;

    // Create repo
    const createRepoUrl =
      githubOwnerType === "user"
        ? "https://api.github.com/user/repos"
        : `https://api.github.com/orgs/${githubOwner}/repos`;

    const repoPayload = {
      name: repoName,
      private: false,
      description: `GitTogether repo for team "${team.teamName}" (${team.hackathonName})`,
      has_issues: true,
      has_projects: true,
      has_wiki: true,
      auto_init: true,
    };

    const repoRes = await axios.post(createRepoUrl, repoPayload, {
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "GitTogether",
      },
    });

    const repoHtmlUrl = repoRes.data?.html_url;

    // Invite collaborators (best-effort)
    const memberUsernames = (team.members || [])
      .map((m) => parseGitHubUsername(m.github))
      .filter(Boolean);

    const uniqueUsernames = Array.from(new Set(memberUsernames));

    const inviteResults = [];
    for (const username of uniqueUsernames) {
      try {
        const inviteUrl = `https://api.github.com/repos/${githubOwner}/${repoName}/collaborators/${username}`;
        await axios.put(
          inviteUrl,
          { permission: "push" },
          {
            headers: {
              Authorization: `Bearer ${githubToken}`,
              Accept: "application/vnd.github+json",
              "X-GitHub-Api-Version": "2022-11-28",
              "User-Agent": "GitTogether",
            },
          },
        );
        inviteResults.push({ username, invited: true });
      } catch (e) {
        inviteResults.push({ username, invited: false });
      }
    }

    return res.json({
      message: "Repo created successfully",
      repo: { name: repoName, url: repoHtmlUrl, owner: githubOwner },
      invites: inviteResults,
    });
  } catch (error) {
    const status = error?.response?.status;
    const ghMessage =
      error?.response?.data?.message ||
      error?.response?.data?.errors?.[0]?.message ||
      null;
    console.error(
      "GitHub repo creation error:",
      status,
      ghMessage || error?.message,
    );
    return res.status(500).json({
      message: ghMessage || "Failed to create GitHub repo",
    });
  }
});

// CREATE TEAM - Initialize memberDetails after population
app.post("/api/team/create", verifyToken, async (req, res) => {
  try {
    const { teamName, hackathonName, memberIds } = req.body;

    // Validation
    if (
      !teamName?.trim() ||
      !hackathonName?.trim() ||
      !Array.isArray(memberIds)
    ) {
      return res.status(400).json({ message: "Missing required team data" });
    }

    // Check if creator is already in a team
    const existingTeamForCreator = await Team.findOne({
      members: req.user.id,
    });
    if (existingTeamForCreator) {
      return res.status(400).json({
        message: "You are already in a team. Leave your current team first.",
      });
    }

    // Check if any selected member is already in a team
    for (const memberId of memberIds) {
      const existingTeamForMember = await Team.findOne({
        members: memberId,
      });
      if (existingTeamForMember) {
        return res.status(400).json({
          message: "One or more selected members are already in a team.",
        });
      }
    }

    // Check for existing team with same name
    const existingTeam = await Team.findOne({
      teamName: teamName.trim(),
      creator: req.user.id,
    });
    if (existingTeam) {
      return res
        .status(400)
        .json({ message: "Team with this name already exists" });
    }

    // Deduplicate members
    const allMembers = Array.from(
      new Set([req.user.id, ...memberIds.map((id) => id.toString())]),
    );
    const finalMembers = allMembers.filter((id) => id !== req.user.id);

    // Populate memberDetails before saving so DB stays consistent
    const memberDocs = await User.find({ _id: { $in: allMembers } }).select("name email role");
    const initialMemberDetails = memberDocs.map((member) => ({
      userId: member._id,
      role: member.role || "",
      hours: "",
      responsibility: "",
    }));

    const newTeam = new Team({
      teamName: teamName.trim(),
      hackathonName: hackathonName.trim(),
      creator: req.user.id,
      members: allMembers,
      agreement: {
        memberDetails: initialMemberDetails,
        signedMembers: [],
        ipRule: "joint",
        decisionRule: "majority",
        commitmentRule: "",
        status: "Draft",
      },
    });

    await newTeam.save();

    // ✅ CRITICAL: Populate AND initialize memberDetails
    const populatedTeam = await Team.findById(newTeam._id)
      .populate("members", "name email role")
      .lean();

    // Add memberDetails from populated members
    populatedTeam.agreement.memberDetails = populatedTeam.members.map(
      (member) => ({
        userId: member._id,
        name: member.name,
        role: "",
        hours: "",
        responsibility: "",
      }),
    );

    console.log("✅ Team created:", {
      teamName: populatedTeam.teamName,
      members: populatedTeam.members.length,
    });

    // Get creator's name
    const creator = await User.findById(req.user.id);
    const creatorName = creator?.name || "Unknown";

    // 🔔 EMIT REAL-TIME NOTIFICATION TO ALL SELECTED MEMBERS
    // Notify all members (except creator) that they've been added to a team
    allMembers.forEach((memberId) => {
      if (memberId.toString() !== req.user.id.toString()) {
        io.to(memberId.toString()).emit("team_formed", {
          teamId: populatedTeam._id,
          teamName: populatedTeam.teamName,
          hackathonName: populatedTeam.hackathonName,
          creatorName: creatorName,
        });
      }
    });

    res.status(201).json({
      message: "Team created successfully",
      team: populatedTeam,
    });
  } catch (error) {
    console.error("Team creation error:", error);
    res.status(500).json({ message: "Failed to create team" });
  }
});

// UPDATE CONTRACT - Fixed with proper population
app.put("/api/team/:teamId/contract", verifyToken, async (req, res) => {
  try {
    const { teamId } = req.params;
    const { ipRule, decisionRule, commitmentRule, memberDetails } = req.body;

    const team = await Team.findOneAndUpdate(
      { _id: teamId, members: req.user.id }, // Security: must be member
      {
        $set: {
          "agreement.ipRule": ipRule || "joint",
          "agreement.decisionRule": decisionRule || "majority",
          "agreement.commitmentRule": commitmentRule || "",
          "agreement.memberDetails": memberDetails || [],
          "agreement.status": "Draft", // Reset if editing
        },
      },
      { new: true },
    )
      .populate("members", "name email role")
      .populate("agreement.memberDetails.userId", "name");

    if (!team) {
      return res
        .status(404)
        .json({ message: "Team not found or access denied" });
    }

    // Ensure memberDetails is populated even after update
    if (
      !team.agreement.memberDetails ||
      team.agreement.memberDetails.length === 0
    ) {
      team.agreement.memberDetails = team.members.map((member) => ({
        userId: member._id,
        name: member.name,
        role: "",
        hours: "",
        responsibility: "",
      }));
    }

    // 🔔 EMIT REAL-TIME UPDATE TO TEAM ROOM
    const populatedTeam = await Team.findById(teamId)
      .populate("members", "name email role")
      .populate("agreement.memberDetails.userId", "name")
      .lean();

    if (populatedTeam) {
      io.to(`team_${teamId}`).emit("contract_updated", populatedTeam);
    }

    res.json(team);
  } catch (error) {
    console.error("Contract update error:", error);
    res.status(500).json({ message: "Update failed" });
  }
});

// SIGN CONTRACT - Fixed ID handling + full repopulation
app.post("/api/team/:teamId/sign", verifyToken, async (req, res) => {
  try {
    const { teamId } = req.params;
    const userId = req.user.id;

    let team = await Team.findOne({ _id: teamId, members: userId });
    if (!team) {
      return res
        .status(404)
        .json({ message: "Team not found or not a member" });
    }

    // Add user to signedMembers (with deduplication)
    const userIdStr = userId.toString();
    if (
      !team.agreement.signedMembers.some((id) => id.toString() === userIdStr)
    ) {
      team.agreement.signedMembers.push(userId);

      // Check if all current members have signed
      const allSigned = team.members.every((mId) =>
        team.agreement.signedMembers.some((sId) => sId.toString() === mId.toString()),
      );
      if (allSigned) {
        team.agreement.status = "Signed";
      }

      await team.save();
    }

    // Return fully populated team
    const updatedTeam = await Team.findById(teamId)
      .populate("members", "name email role")
      .populate("agreement.memberDetails.userId", "name")
      .lean();

    // Ensure memberDetails exists
    if (
      !updatedTeam.agreement.memberDetails ||
      updatedTeam.agreement.memberDetails.length === 0
    ) {
      updatedTeam.agreement.memberDetails = updatedTeam.members.map(
        (member) => ({
          userId: member._id,
          name: member.name,
          role: "",
          hours: "",
          responsibility: "",
        }),
      );
    }

    // 🔔 EMIT REAL-TIME NOTIFICATION TO OTHER TEAM MEMBERS
    // Notify all other members that someone signed
    const signedUser = updatedTeam.members.find(
      (m) => m._id.toString() === userId.toString(),
    );

    updatedTeam.members.forEach((member) => {
      if (member._id.toString() !== userId.toString()) {
        io.to(member._id.toString()).emit("member_signed", {
          teamId: teamId,
          signedUserId: userId,
          signedUserName: signedUser?.name || "Unknown",
          message: "Please Sign",
          allSigned: updatedTeam.agreement.status === "Signed",
        });
      }
    });

    // Also emit to team room for contract updates
    io.to(`team_${teamId}`).emit("contract_updated", updatedTeam);

    res.json({ message: "Signed successfully", team: updatedTeam });
  } catch (error) {
    console.error("Contract signing error:", error);
    res.status(500).json({ message: "Signing failed" });
  }
});

// LEAVE/DELETE TEAM - Enhanced cleanup
app.delete("/api/team/leave", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id.toString();
    const team = await Team.findOne({ members: userId });

    if (!team) {
      return res.status(404).json({ message: "No team found" });
    }

    // 🔥 KARMA PENALTY LOGIC 🔥
    if (team.agreement && team.agreement.status === "Signed") {
      const user = await User.findById(userId);
      if (user) {
        // Deduct 20 points, but don't let it go below 0
        user.karmaScore = Math.max(0, (user.karmaScore || 100) - 20);
        await user.save();
        console.log(`⚠️ PENALTY: 20 Karma deducted from ${user.email}`);
      }
    }

    // Remove from all arrays using consistent string comparison
    team.members = team.members.filter((id) => id.toString() !== userId);

    team.agreement.memberDetails = team.agreement.memberDetails.filter(
      (detail) => detail.userId?.toString() !== userId,
    );

    team.agreement.signedMembers = team.agreement.signedMembers.filter(
      (id) => id.toString() !== userId,
    );

    // Delete if empty or creator leaving
    if (team.members.length === 0 || team.creator.toString() === userId) {
      await Team.findByIdAndDelete(team._id);
      return res.json({ message: "Team deleted successfully" });
    }

    await team.save();
    res.json({ message: "You left the team successfully" });
  } catch (error) {
    console.error("Leave team error:", error);
    res.status(500).json({ message: "Failed to leave team" });
  }
});

// ==================== 2. AGREEMENT ROUTES ====================

// GET MY AGREEMENT (Legacy - consider deprecation)
app.get("/api/agreement", verifyToken, async (req, res) => {
  try {
    const agreement = await Agreement.findOne({ creatorId: req.user.id });
    res.json(agreement || null);
  } catch (error) {
    console.error("Agreement fetch error:", error);
    res.status(500).json({ message: "Failed to fetch agreement" });
  }
});

// SAVE/UPDATE AGREEMENT (Legacy - consider deprecation)
app.post("/api/agreement", verifyToken, async (req, res) => {
  try {
    const { teamName, hackathonName, members, ipRule, decisionRule, signed } =
      req.body;

    const agreement = await Agreement.findOneAndUpdate(
      { creatorId: req.user.id },
      {
        creatorId: req.user.id,
        teamName,
        hackathonName,
        members,
        ipRule,
        decisionRule,
        status: signed ? "Signed" : "Draft",
        signedAt: signed ? new Date() : null,
      },
      { new: true, upsert: true },
    );

    res.json({ message: "Agreement saved", agreement });
  } catch (error) {
    console.error("Agreement save error:", error);
    res.status(500).json({ message: "Failed to save agreement" });
  }
});

// ==================== 3. USER ROUTES ====================

// GET MY PROFILE
app.get("/api/user/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password"); // Exclude password
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).json({ message: "Fetch failed" });
  }
});

// UPDATE PROFILE
app.put("/api/user/update", verifyToken, async (req, res) => {
  try {
    const updates = { ...req.body };

    // Security: Prevent sensitive field updates
    const allowedFields = [
      "name",
      "college",
      "role",
      "bio",
      "github",
      "linkedin",
      "portfolio",
      "resume",
      "mode",
      "skills",
    ];
    const allowedUpdates = {};
    for (const key of allowedFields) {
      if (updates[key] !== undefined) {
        allowedUpdates[key] =
          key === "mode" ? normalizeMode(updates[key]) : updates[key];
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: allowedUpdates },
      { new: true, runValidators: true },
    ).select("-password");

    res.json({ message: "Profile updated successfully", user });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ message: "Update failed" });
  }
});

// REFRESH GITHUB STATS & DEV SCORE
app.post("/api/user/refresh-github", verifyToken, async (req, res) => {
  try {
    const githubInput = req.body?.github;
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }
    const targetGithub = githubInput || currentUser.github;
    if (!targetGithub) {
      return res.status(400).json({
        message: "GitHub profile is required. Create one at github.com/signup to get your Dev Score.",
      });
    }
    const stats = await analyzeGitHubProfile(targetGithub);
    if (!stats.valid) {
      return res.status(400).json({ message: stats.message });
    }
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          github: stats.profileUrl,
          devScore: stats.devScore,
          githubStats: {
            username: stats.username,
            publicRepos: stats.publicRepos,
            totalStars: stats.totalStars,
            followers: stats.followers,
            totalCommits: stats.totalCommits,
            activeDays: stats.activeDays,
            topLanguages: stats.topLanguages,
            activityLevel: stats.activityLevel,
          },
        },
      },
      { new: true },
    ).select("-password");
    return res.json({ message: "GitHub score updated", user: updatedUser, stats });
  } catch (error) {
    return res.status(500).json({ message: "Failed to refresh GitHub stats" });
  }
});

// UNMATCH USER
app.delete("/api/matches/:partnerId", verifyToken, async (req, res) => {
  try {
    const { partnerId } = req.params;
    const myId = req.user.id;

    // Mutual unmatch - atomic operation
    const [myUpdate, partnerUpdate] = await Promise.all([
      User.findByIdAndUpdate(
        myId,
        {
          $pull: { matches: partnerId, swipedRight: partnerId },
        },
        { new: true },
      ),

      User.findByIdAndUpdate(
        partnerId,
        {
          $pull: { matches: myId, swipedRight: myId },
        },
        { new: true },
      ),
    ]);

    res.json({ message: "Unmatched successfully" });
  } catch (error) {
    console.error("Unmatch error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ==================== SERVER START ====================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} with Socket.io`);
});

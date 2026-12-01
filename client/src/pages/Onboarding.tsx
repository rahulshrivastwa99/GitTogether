import { useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Upload,
  ArrowRight,
  ArrowLeft,
  Check,
  User,
  GraduationCap,
  Loader2,
  Github,
  Linkedin,
  Globe,
  FileText,
  X,
  Terminal,
  Plus,
  Cpu,
  Code,
  Server,
  Layers,
  Brain,
  Database,
  Shield,
  Smartphone,
  Sparkles,
  CheckCircle2,
  Star,
  GitCommit,
  Flame,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { Navbar } from "@/components/Navbar";
import { ModeCard } from "@/components/ModeCard";
import { TechTag } from "@/components/TechTag";
import { cn } from "@/lib/utils";
import API_BASE_URL from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import LocationSearch from "../components/LocationSearch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const BACKEND_URL = API_BASE_URL;

interface GitHubStats {
  valid: boolean;
  username: string;
  profileUrl: string;
  avatarUrl?: string;
  publicRepos: number;
  totalStars: number;
  followers: number;
  totalCommits: number;
  activeDays: number;
  topLanguages: string[];
  devScore: number;
  activityLevel: "High" | "Medium" | "Low";
}

const suggestedTech = [
  "React", "Python", "TypeScript", "Node.js", "Flutter",
  "Swift", "Rust", "Go", "Java", "C++", "Machine Learning",
  "Web3", "DevOps", "UI/UX", "Next.js", "Docker",
  "Kubernetes", "AWS", "Firebase", "MongoDB", "PostgreSQL", "Tailwind CSS"
];

const modes = [
  {
    emoji: "🔥",
    title: "Beast Mode",
    description: "Here to win. No sleep.",
    variant: "beast" as const,
    value: "Beast",
  },
  {
    emoji: "☕",
    title: "Chill Mode",
    description: "Here to learn & vibe.",
    variant: "chill" as const,
    value: "Chill",
  },
  {
    emoji: "🎓",
    title: "Newbie Mode",
    description: "First timer. Help me.",
    variant: "newbie" as const,
    value: "Newbie",
  },
];

const stepLabels = ["Basics & College", "Resume & GitHub", "Skills & Mode"];

const avatarGradients = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  "linear-gradient(135deg, #30cfd0 0%, #330867 100%)",
  "linear-gradient(135deg, #c471ed 0%, #f64f59 100%)",
  "linear-gradient(135deg, #12c2e9 0%, #c471ed 50%, #f64f59 100%)",
  "linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)",
  "linear-gradient(135deg, #3498db 0%, #2980b9 100%)",
];

const Onboarding = () => {
  const navigate = useNavigate();
  const { token, completeOnboarding } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Resume Parsing State
  const [analyzing, setAnalyzing] = useState(false);
  const [resumeParsed, setResumeParsed] = useState(false);
  const [extractedSummary, setExtractedSummary] = useState<string | null>(null);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);

  // GitHub Analyzer State
  const [analyzingGithub, setAnalyzingGithub] = useState(false);
  const [githubStats, setGithubStats] = useState<GitHubStats | null>(null);
  const [githubError, setGithubError] = useState<string | null>(null);

  // Skills & Mode State
  const [selectedMode, setSelectedMode] = useState<string | null>("Chill");
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [manualTechInput, setManualTechInput] = useState("");

  const [isDragging, setIsDragging] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const [profileData, setProfileData] = useState({
    name: localStorage.getItem("userName") || "",
    college: "",
    location: "",
    bio: "",
    role: "FullStack",
    github: "",
    linkedin: "",
    portfolio: "",
  });

  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, () => ({
        y: Math.random() * 100,
        x: Math.random() * 50 - 25,
        duration: Math.random() * 10 + 10,
        delay: Math.random() * 10,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
      })),
    []
  );

  const mergeSkills = (incoming: string[]) => {
    if (!incoming || incoming.length === 0) return;
    setSelectedTech((prev) => {
      const map = new Map<string, string>();
      [...prev, ...incoming].forEach((s) => {
        const clean = String(s).trim();
        if (clean && !map.has(clean.toLowerCase())) {
          map.set(clean.toLowerCase(), clean);
        }
      });
      return Array.from(map.values());
    });
  };

  const canProceed = () => {
    if (step === 1) {
      return (
        profileData.name.trim().length > 0 &&
        profileData.college.trim().length > 0
      );
    }
    if (step === 2) {
      return profileData.github.trim().length > 0 && !githubError;
    }
    if (step === 3) {
      return selectedTech.length > 0 && selectedMode !== null;
    }
    return false;
  };

  const handleTechToggle = (tech: string) => {
    setSelectedTech((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const handleManualTechAdd = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && manualTechInput.trim()) {
      e.preventDefault();
      const newTech = manualTechInput.trim();
      if (!selectedTech.some((t) => t.toLowerCase() === newTech.toLowerCase())) {
        setSelectedTech((prev) => [...prev, newTech]);
      }
      setManualTechInput("");
    }
  };

  const verifyGithubProfile = async (inputUrl?: string) => {
    const target = (inputUrl ?? profileData.github).trim();
    if (!target) {
      setGithubError("GitHub profile is required to calculate your Dev Score.");
      setGithubStats(null);
      return null;
    }

    setAnalyzingGithub(true);
    setGithubError(null);

    try {
      const res = await axios.post(
        `${BACKEND_URL}/api/github/analyze`,
        { github: target },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
      );
      const stats: GitHubStats = res.data.stats;
      setGithubStats(stats);
      setProfileData((prev) => ({ ...prev, github: stats.profileUrl }));
      if (stats.topLanguages?.length > 0) {
        mergeSkills(stats.topLanguages);
      }
      toast.success(`GitHub verified! Dev Score: ${stats.devScore}/100`);
      return stats;
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        "Could not verify GitHub username. Check the link or create an account.";
      setGithubStats(null);
      setGithubError(msg);
      toast.error(msg);
      return null;
    } finally {
      setAnalyzingGithub(false);
    }
  };

  const analyzeResume = async (file: File) => {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      toast.warning("Please upload a PDF file for instant AI extraction.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setAnalyzing(true);
    setResumeParsed(false);
    setExtractedSummary(null);
    setTerminalLogs([
      "Scanning PDF text & hidden /URI hyperlinks...",
      "Extracting skills, links & GitHub profile...",
    ]);

    try {
      const startedAt = performance.now();
      const response = await axios.post(
        `${BACKEND_URL}/api/resume/parse`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          timeout: 15000,
        }
      );

      const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(1);
      const extracted = response.data?.extracted || {};
      const skills: string[] = response.data?.aiSuggestedSkills || extracted.skills || [];
      const ghStats: GitHubStats | null = response.data?.githubStats || null;

      mergeSkills(skills);

      setProfileData((prev) => ({
        ...prev,
        name: prev.name.trim() || extracted.name || prev.name,
        college: prev.college.trim() || extracted.college || prev.college,
        location: prev.location.trim() || extracted.college || prev.location,
        role: extracted.role || prev.role,
        bio: prev.bio.trim() || extracted.bio || prev.bio,
        github: prev.github.trim() || ghStats?.profileUrl || extracted.github || prev.github,
        linkedin: prev.linkedin.trim() || extracted.linkedin || prev.linkedin,
        portfolio: prev.portfolio.trim() || extracted.portfolio || prev.portfolio,
      }));

      if (ghStats && ghStats.valid) {
        setGithubStats(ghStats);
        setGithubError(null);
      }

      setTerminalLogs((prev) => [
        ...prev,
        `Extracted ${skills.length} skills${ghStats ? ` & GitHub Dev Score (${ghStats.devScore}/100)` : ""} in ${elapsedSec}s.`,
      ]);
      setResumeParsed(true);
      setExtractedSummary(
        `Extracted ${skills.length} skills${extracted.role ? ` • ${extracted.role}` : ""} in ${elapsedSec}s`
      );
      toast.success("Resume & links extracted!");
    } catch {
      setTerminalLogs((prev) => [
        ...prev,
        "PDF attached — enter your GitHub URL below to score your profile.",
      ]);
      toast.info("Resume attached. Verify your GitHub URL below.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSampleResume = () => {
    const content =
      "BT /F1 12 Tf 72 720 Td (Aarav Sharma - FullStack & AI Engineer) Tj 0 -20 Td (Skills: React, TypeScript, Node.js, MongoDB, Docker, Python, Tailwind CSS, AWS) Tj 0 -20 Td (GitHub: https://github.com/octocat) Tj 0 -20 Td (LinkedIn: https://linkedin.com/in/aarav-dev) Tj ET";
    const obj1 = "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n";
    const obj2 = "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n";
    const obj3 =
      "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n";
    const obj4 = `4 0 obj << /Length ${content.length} >> stream\n${content}\nendstream endobj\n`;
    const obj5 = "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n";
    const pdfStr = `%PDF-1.4\n${obj1}${obj2}${obj3}${obj4}${obj5}trailer << /Root 1 0 R >>\n%%EOF`;
    const sampleFile = new File([pdfStr], "Sample_Developer_Resume.pdf", {
      type: "application/pdf",
    });
    setResumeFile(sampleFile);
    analyzeResume(sampleFile);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setResumeFile(file);
      analyzeResume(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setResumeFile(file);
      analyzeResume(file);
    }
  };

  const handleProfileSubmit = async () => {
    setLoading(true);
    try {
      if (!token) {
        toast.error("Session expired. Please sign in again.");
        navigate("/auth");
        return;
      }

      if (!profileData.github.trim()) {
        toast.error("GitHub profile is mandatory to get your Dev Score.");
        setStep(2);
        return;
      }

      const randomGradient =
        avatarGradients[Math.floor(Math.random() * avatarGradients.length)];

      const formData = new FormData();
      formData.append("name", profileData.name.trim());
      formData.append("college", profileData.college.trim());
      formData.append("location", profileData.location.trim() || profileData.college.trim());
      formData.append("bio", profileData.bio.trim());
      formData.append("role", profileData.role);
      formData.append("github", profileData.github.trim());
      formData.append("linkedin", profileData.linkedin.trim());
      formData.append("portfolio", profileData.portfolio.trim());
      formData.append("mode", selectedMode || "Chill");
      formData.append("skills", JSON.stringify(selectedTech));
      formData.append("avatarGradient", randomGradient);
      formData.append("skipAiParsing", resumeParsed ? "true" : "false");
      if (githubStats) {
        formData.append("githubStats", JSON.stringify(githubStats));
      }

      if (
        coords &&
        typeof coords.lat === "number" &&
        typeof coords.lng === "number" &&
        !isNaN(coords.lat) &&
        !isNaN(coords.lng)
      ) {
        formData.append("lat", coords.lat.toString());
        formData.append("lng", coords.lng.toString());
      }

      if (resumeFile) {
        formData.append("resume", resumeFile);
      }

      const res = await axios.post(`${BACKEND_URL}/api/onboarding`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const savedUser = res.data?.user;
      if (savedUser) {
        localStorage.setItem("userName", savedUser.name || profileData.name);
        localStorage.setItem("userCollege", savedUser.college || profileData.college);
        localStorage.setItem("userRole", savedUser.role || profileData.role);
        if (savedUser.avatarGradient) {
          localStorage.setItem("userAvatar", savedUser.avatarGradient);
        }
      }

      completeOnboarding();
      toast.success("Profile & Dev Score saved! Welcome aboard 🚀");
      navigate("/dashboard");
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        "Failed to save profile. Please check your data.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    if (step === 2 && profileData.github.trim() && !githubStats) {
      const verified = await verifyGithubProfile();
      if (!verified) return;
    }
    if (step < 3) setStep(step + 1);
    else handleProfileSubmit();
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden selection:bg-primary/30 font-sans flex flex-col transition-colors duration-300">
      {/* 1. Ambient Color Glow Blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3], rotate: [0, 90, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-primary/15 dark:bg-primary/20 rounded-full blur-[120px] dark:mix-blend-screen"
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3], x: [0, 100, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-500/15 dark:bg-purple-500/20 rounded-full blur-[120px] dark:mix-blend-screen"
        />
      </div>

      {/* 2. Memoized Floating Particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: p.y }}
            animate={{ opacity: [0, 0.7, 0], y: -100, x: p.x }}
            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay }}
            className="absolute w-1 h-1 bg-primary/50 dark:bg-white rounded-full blur-[1px]"
            style={{ top: p.top, left: p.left }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full min-h-screen flex flex-col">
        <Navbar />

        <div className="flex-1 flex items-center justify-center p-4 pt-24 pb-8">
          <div className="w-full max-w-2xl">
            {/* Clean 3-Step Progress Bar */}
            <div className="max-w-md mx-auto mb-8 relative">
              <div className="flex items-center justify-between relative z-10">
                {[1, 2, 3].map((s) => (
                  <div key={s} className="flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (s < step) setStep(s);
                      }}
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all border-2 text-sm backdrop-blur-md",
                        s === step
                          ? "border-primary bg-primary text-primary-foreground shadow-[0_0_15px_rgba(139,92,246,0.5)] scale-110"
                          : s < step
                          ? "border-primary/50 bg-primary/20 text-primary cursor-pointer hover:bg-primary/30"
                          : "border-border dark:border-white/10 bg-card/80 dark:bg-black/40 text-muted-foreground cursor-default"
                      )}
                    >
                      {s < step ? <Check className="w-5 h-5" /> : s}
                    </button>
                    <span
                      className={cn(
                        "text-[10px] font-medium tracking-wider uppercase",
                        s === step ? "text-foreground" : "text-muted-foreground/70"
                      )}
                    >
                      {stepLabels[s - 1]}
                    </span>
                  </div>
                ))}
              </div>
              <div className="absolute top-5 left-6 right-6 h-0.5 bg-border dark:bg-white/10 rounded-full -z-0">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${((step - 1) / 2) * 100}%` }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                />
              </div>
            </div>

            {/* Dynamic Glass Card */}
            <div className="bg-card/85 dark:bg-black/45 backdrop-blur-xl border border-border dark:border-white/10 rounded-[2.5rem] p-7 md:p-10 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 dark:via-white/20 to-transparent" />

              <div className="min-h-[420px] flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  {/* STEP 1: BASICS & COLLEGE */}
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="w-full"
                    >
                      <div className="text-center mb-7">
                        <h1 className="text-3xl font-bold text-foreground dark:bg-clip-text dark:text-transparent dark:bg-gradient-to-br dark:from-white dark:via-white dark:to-white/60 mb-2">
                          Tell Us About You
                        </h1>
                        <p className="text-muted-foreground text-sm">
                          Basic identity & campus location for nearby squad matching.
                        </p>
                      </div>

                      <div className="space-y-5">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                            Full Name
                          </Label>
                          <div className="relative group">
                            <User className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
                            <Input
                              placeholder="Enter Your Name"
                              className="bg-background/70 dark:bg-black/25 border-border dark:border-white/10 text-foreground pl-10 h-11 focus:bg-background dark:focus:bg-black/40 focus:border-primary/50 transition-all rounded-xl"
                              value={profileData.name}
                              onChange={(e) =>
                                setProfileData({ ...profileData, name: e.target.value })
                              }
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                            College / University
                          </Label>
                          <div className="relative group">
                            <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary z-20 pointer-events-none transition-colors duration-300" />
                            <LocationSearch
                              placeholder="Search or type your College..."
                              defaultValue={profileData.college}
                              onTextChange={(val) =>
                                setProfileData((prev) => ({
                                  ...prev,
                                  college: val,
                                  location: val,
                                }))
                              }
                              onSelect={(val) => {
                                const shortName = (val.name || "").split(",")[0];
                                setProfileData((prev) => ({
                                  ...prev,
                                  college: shortName,
                                  location: shortName,
                                }));
                                setCoords({ lat: val.lat, lng: val.lng });
                              }}
                              className="pl-10 h-11 bg-background/70 dark:bg-black/25 border-border dark:border-white/10 text-foreground rounded-xl focus:bg-background dark:focus:bg-black/40 focus:border-primary/50 transition-all w-full flex items-center"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                              Primary Role
                            </Label>
                            <Select
                              value={profileData.role}
                              onValueChange={(val) =>
                                setProfileData({ ...profileData, role: val })
                              }
                            >
                              <SelectTrigger className="bg-background/70 dark:bg-black/25 border-border dark:border-white/10 text-foreground h-11 rounded-xl focus:ring-primary/50 focus:border-primary/50 transition-all">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-card dark:bg-black/95 border-border dark:border-white/10 backdrop-blur-xl">
                                <SelectItem value="Frontend">
                                  <div className="flex items-center gap-2"><Code className="w-4 h-4 text-blue-400" /><span>Frontend Dev</span></div>
                                </SelectItem>
                                <SelectItem value="Backend">
                                  <div className="flex items-center gap-2"><Server className="w-4 h-4 text-green-400" /><span>Backend Dev</span></div>
                                </SelectItem>
                                <SelectItem value="FullStack">
                                  <div className="flex items-center gap-2"><Layers className="w-4 h-4 text-purple-400" /><span>Full Stack</span></div>
                                </SelectItem>
                                <SelectItem value="AI/ML">
                                  <div className="flex items-center gap-2"><Brain className="w-4 h-4 text-pink-400" /><span>AI / ML Engineer</span></div>
                                </SelectItem>
                                <SelectItem value="Data">
                                  <div className="flex items-center gap-2"><Database className="w-4 h-4 text-yellow-400" /><span>Data Engineer</span></div>
                                </SelectItem>
                                <SelectItem value="Cybersecurity">
                                  <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-red-400" /><span>Cybersecurity</span></div>
                                </SelectItem>
                                <SelectItem value="Mobile">
                                  <div className="flex items-center gap-2"><Smartphone className="w-4 h-4 text-orange-400" /><span>Mobile Dev</span></div>
                                </SelectItem>
                                <SelectItem value="DevOps">
                                  <div className="flex items-center gap-2"><Terminal className="w-4 h-4 text-gray-400" /><span>DevOps Engineer</span></div>
                                </SelectItem>
                                <SelectItem value="Design">
                                  <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-cyan-400" /><span>UI / UX Designer</span></div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                              Short Bio
                            </Label>
                            <div className="relative">
                              <Textarea
                                placeholder="Build scalable systems..."
                                maxLength={160}
                                className="bg-background/70 dark:bg-black/25 border-border dark:border-white/10 text-foreground h-11 min-h-[44px] rounded-xl transition-all resize-none pt-2.5 pr-12 focus:bg-background dark:focus:bg-black/40 focus:border-primary/50"
                                value={profileData.bio}
                                onChange={(e) =>
                                  setProfileData({ ...profileData, bio: e.target.value })
                                }
                              />
                              <span className="absolute bottom-2 right-3 text-[10px] text-muted-foreground/60">
                                {profileData.bio.length}/160
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 2: RESUME PARSER + MANDATORY GITHUB ANALYZER */}
                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="w-full"
                    >
                      <div className="text-center mb-6">
                        <h1 className="text-3xl font-bold text-foreground dark:bg-clip-text dark:text-transparent dark:bg-gradient-to-br dark:from-white dark:via-white dark:to-white/60 mb-1.5">
                          Resume & GitHub Proof
                        </h1>
                        <p className="text-muted-foreground text-sm">
                          Upload your resume to auto-extract skills & links, then verify GitHub for your Dev Score.
                        </p>
                      </div>

                      <div className="space-y-5">
                        {/* Resume Upload */}
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs uppercase tracking-widest text-muted-foreground ml-1">
                              Resume / CV (PDF — Optional Fast-Track)
                            </Label>
                            <span className="text-[11px] text-primary flex items-center gap-1">
                              <Sparkles className="w-3 h-3" /> Text + Hyperlink Extractor
                            </span>
                          </div>

                          {!resumeFile ? (
                            <div className="space-y-2">
                              <motion.div
                                whileHover={{ scale: 1.01 }}
                                onDragOver={(e) => {
                                  e.preventDefault();
                                  setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={cn(
                                  "border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all",
                                  isDragging
                                    ? "border-primary bg-primary/10"
                                    : "border-border dark:border-white/10 hover:border-primary/40 hover:bg-primary/5 dark:hover:bg-white/5"
                                )}
                              >
                                <input
                                  type="file"
                                  ref={fileInputRef}
                                  className="hidden"
                                  accept=".pdf,application/pdf"
                                  onChange={handleFileSelect}
                                />
                                <Upload className="w-7 h-7 text-primary mx-auto mb-2" />
                                <h3 className="text-sm font-semibold">
                                  Drop PDF resume or click to upload
                                </h3>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  Auto-detects skills, hidden GitHub/LinkedIn links & role
                                </p>
                              </motion.div>
                              <div className="flex justify-center">
                                <button
                                  type="button"
                                  onClick={handleSampleResume}
                                  className="text-xs text-primary/90 hover:text-primary underline underline-offset-4 flex items-center gap-1.5 transition-colors"
                                >
                                  <Sparkles className="w-3 h-3" /> No PDF handy? Test live extraction with Sample Resume
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between p-3.5 border border-primary/20 bg-primary/5 rounded-2xl">
                                <div className="flex items-center gap-3 min-w-0">
                                  <FileText className="w-5 h-5 text-primary shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium truncate max-w-[260px]">
                                      {resumeFile.name}
                                    </p>
                                    {extractedSummary && (
                                      <p className="text-xs text-emerald-400 flex items-center gap-1 mt-0.5">
                                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                        {extractedSummary}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  disabled={analyzing}
                                  onClick={() => {
                                    setResumeFile(null);
                                    setResumeParsed(false);
                                    setExtractedSummary(null);
                                    setTerminalLogs([]);
                                  }}
                                  className="h-8 w-8 hover:bg-red-500/10 text-muted-foreground hover:text-red-500"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>

                              {analyzing && (
                                <div className="bg-zinc-900 dark:bg-black/60 border border-primary/30 rounded-xl p-3.5 font-mono text-xs space-y-1">
                                  <div className="flex items-center gap-2 text-primary pb-1 border-b border-white/10">
                                    <Cpu className="w-3.5 h-3.5 animate-spin" />
                                    <span>EXTRACTING RESUME & GITHUB...</span>
                                  </div>
                                  {terminalLogs.map((log, i) => (
                                    <div key={i} className="text-emerald-400">&gt; {log}</div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Mandatory GitHub Input + Live Dev Score Card */}
                        <div className="space-y-2 pt-3 border-t border-border dark:border-white/10">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs uppercase tracking-widest text-foreground font-semibold ml-1 flex items-center gap-1.5">
                              GitHub Profile <span className="text-red-500">*</span>
                            </Label>
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                              Required for Dev Score
                            </span>
                          </div>

                          <div className="flex gap-2">
                            <div className="relative group flex-1">
                              <Github className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
                              <Input
                                placeholder="https://github.com/username or username"
                                className="bg-background/70 dark:bg-black/25 border-border dark:border-white/15 text-foreground pl-10 h-11 rounded-xl focus:border-primary/50 focus:bg-background dark:focus:bg-black/40 transition-all"
                                value={profileData.github}
                                onChange={(e) => {
                                  setProfileData({ ...profileData, github: e.target.value });
                                  setGithubStats(null);
                                  setGithubError(null);
                                }}
                              />
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              disabled={!profileData.github.trim() || analyzingGithub}
                              onClick={() => verifyGithubProfile()}
                              className="h-11 px-4 rounded-xl border-primary/40 bg-primary/10 hover:bg-primary/20 text-foreground font-semibold shrink-0"
                            >
                              {analyzingGithub ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Analyze & Score"
                              )}
                            </Button>
                          </div>

                          {/* Mandatory Helper / Signup Callout */}
                          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-muted/60 dark:bg-white/5 border border-border dark:border-white/10 text-xs text-muted-foreground">
                            <span>
                              Don't have a GitHub account? Make one now to unlock your Dev Score & squad ranking.
                            </span>
                            <a
                              href="https://github.com/signup"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline font-semibold inline-flex items-center gap-1 shrink-0"
                            >
                              Create GitHub Account <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          {githubError && (
                            <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">
                              <AlertCircle className="w-4 h-4 shrink-0" />
                              <span>{githubError}</span>
                            </div>
                          )}

                          {/* Live Extracted GitHub Dev Score Card */}
                          {githubStats && githubStats.valid && (
                            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-primary/10 to-transparent border border-emerald-500/30 space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                  <Github className="w-5 h-5 text-foreground" />
                                  <div>
                                    <p className="text-sm font-bold text-foreground">
                                      @{githubStats.username}
                                    </p>
                                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                                      Verified • {githubStats.activityLevel} Activity
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 leading-none">
                                    {githubStats.devScore}/100
                                  </div>
                                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Dev Score
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-4 gap-2 text-center">
                                <div className="p-2 rounded-xl bg-background/70 dark:bg-black/30 border border-border dark:border-white/5">
                                  <div className="text-sm font-bold text-foreground">{githubStats.publicRepos}</div>
                                  <div className="text-[10px] text-muted-foreground">Repos</div>
                                </div>
                                <div className="p-2 rounded-xl bg-background/70 dark:bg-black/30 border border-border dark:border-white/5">
                                  <div className="text-sm font-bold text-amber-500 dark:text-yellow-400 flex items-center justify-center gap-1">
                                    <Star className="w-3 h-3" />{githubStats.totalStars}
                                  </div>
                                  <div className="text-[10px] text-muted-foreground">Stars</div>
                                </div>
                                <div className="p-2 rounded-xl bg-background/70 dark:bg-black/30 border border-border dark:border-white/5">
                                  <div className="text-sm font-bold text-cyan-600 dark:text-cyan-400 flex items-center justify-center gap-1">
                                    <GitCommit className="w-3 h-3" />{githubStats.totalCommits}
                                  </div>
                                  <div className="text-[10px] text-muted-foreground">Commits</div>
                                </div>
                                <div className="p-2 rounded-xl bg-background/70 dark:bg-black/30 border border-border dark:border-white/5">
                                  <div className="text-sm font-bold text-orange-500 dark:text-orange-400 flex items-center justify-center gap-1">
                                    <Flame className="w-3 h-3" />{githubStats.activeDays}d
                                  </div>
                                  <div className="text-[10px] text-muted-foreground">Active</div>
                                </div>
                              </div>

                              {githubStats.topLanguages?.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground mr-1">
                                    Languages:
                                  </span>
                                  {githubStats.topLanguages.map((lang) => (
                                    <span
                                      key={lang}
                                      className="px-2 py-0.5 rounded-md bg-muted dark:bg-white/10 text-foreground text-[11px]"
                                    >
                                      {lang}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Optional Social Links */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                              LinkedIn (Optional)
                            </Label>
                            <div className="relative group">
                              <Linkedin className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
                              <Input
                                placeholder="linkedin.com/in/..."
                                className="bg-background/70 dark:bg-black/25 border-border dark:border-white/10 text-foreground pl-10 h-10 rounded-xl focus:border-blue-500/50 focus:bg-background dark:focus:bg-black/40 transition-all text-sm"
                                value={profileData.linkedin}
                                onChange={(e) =>
                                  setProfileData({ ...profileData, linkedin: e.target.value })
                                }
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                              Portfolio (Optional)
                            </Label>
                            <div className="relative group">
                              <Globe className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-green-500 transition-colors" />
                              <Input
                                placeholder="mywebsite.com"
                                className="bg-background/70 dark:bg-black/25 border-border dark:border-white/10 text-foreground pl-10 h-10 rounded-xl focus:border-green-500/50 focus:bg-background dark:focus:bg-black/40 transition-all text-sm"
                                value={profileData.portfolio}
                                onChange={(e) =>
                                  setProfileData({ ...profileData, portfolio: e.target.value })
                                }
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 3: SKILLS & HACKATHON MODE */}
                  {step === 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="w-full space-y-7"
                    >
                      <div>
                        <div className="text-center mb-4">
                          <h1 className="text-3xl font-bold text-foreground dark:bg-clip-text dark:text-transparent dark:bg-gradient-to-br dark:from-white dark:via-white dark:to-white/60">
                            Skills & Vibe Mode
                          </h1>
                          <p className="text-xs text-muted-foreground mt-1.5">
                            {resumeParsed || githubStats
                              ? "Auto-populated from your Resume & GitHub. Refine your stack and pick your mode."
                              : "Pick your top skills and how you want to hack."}
                          </p>
                        </div>

                        <div className="relative max-w-sm mx-auto mb-4 group">
                          <Plus className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <Input
                            placeholder="Type a skill & press Enter (e.g. Docker)"
                            className="pl-10 bg-background/70 dark:bg-black/30 border-border dark:border-white/10 text-foreground focus:border-primary/50"
                            value={manualTechInput}
                            onChange={(e) => setManualTechInput(e.target.value)}
                            onKeyDown={handleManualTechAdd}
                          />
                        </div>

                        <div className="flex flex-wrap justify-center gap-2 max-h-[190px] overflow-y-auto pr-2">
                          {selectedTech.map((tech) => (
                            <TechTag
                              key={tech}
                              label={tech}
                              selected={true}
                              onClick={() => handleTechToggle(tech)}
                            />
                          ))}

                          {suggestedTech
                            .filter(
                              (t) =>
                                !selectedTech.some(
                                  (sel) => sel.toLowerCase() === t.toLowerCase()
                                )
                            )
                            .map((tech) => (
                              <TechTag
                                key={tech}
                                label={tech}
                                selected={false}
                                onClick={() => handleTechToggle(tech)}
                              />
                            ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-border dark:border-white/10">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-center mb-3">
                          Choose Your Hackathon Mode
                        </p>
                        <div className="grid md:grid-cols-3 gap-3.5">
                          {modes.map((mode) => (
                            <ModeCard
                              key={mode.variant}
                              emoji={mode.emoji}
                              title={mode.title}
                              description={mode.description}
                              variant={mode.variant}
                              selected={selectedMode === mode.value}
                              onClick={() => setSelectedMode(mode.value)}
                            />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* NAVIGATION BUTTONS */}
                <div className="w-full flex items-center justify-between mt-8 pt-5 border-t border-border dark:border-white/5">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleBack}
                    className={cn(
                      "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all text-sm",
                      step === 1
                        ? "opacity-0 pointer-events-none"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/5"
                    )}
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </motion.button>

                  <Button
                    onClick={handleNext}
                    disabled={!canProceed() || loading || analyzing || analyzingGithub}
                    className="relative h-11 px-8 rounded-full bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                  >
                    <span className="relative flex items-center gap-2 font-bold">
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : analyzing || analyzingGithub ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Analyzing...
                        </>
                      ) : step === 3 ? (
                        "Start Matching"
                      ) : (
                        "Continue"
                      )}
                      {!loading && !analyzing && !analyzingGithub && (
                        <ArrowRight className="w-5 h-5" />
                      )}
                    </span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;

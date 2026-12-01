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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const BACKEND_URL = API_BASE_URL;

const suggestedTech = [
  "React", "Python", "TypeScript", "Node.js", "Flutter",
  "Swift", "Rust", "Go", "Java", "C++", "Machine Learning",
  "Web3", "DevOps", "UI/UX", "Mobile", "Next.js", "Docker",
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

const stepLabels = ["Identity", "Resume & Links", "Vibe Mode", "Tech Stack"];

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

  // Resume Parsing State (Runs cleanly on Step 2 with zero forced delay)
  const [analyzing, setAnalyzing] = useState(false);
  const [resumeParsed, setResumeParsed] = useState(false);
  const [extractedSummary, setExtractedSummary] = useState<string | null>(null);
  const [extractedPreview, setExtractedPreview] = useState<{
    role?: string;
    skills: string[];
    linksDetected: number;
  } | null>(null);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);

  const [selectedMode, setSelectedMode] = useState<string | null>("Chill");
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [manualTechInput, setManualTechInput] = useState("");

  const [isDragging, setIsDragging] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [noGithub, setNoGithub] = useState(false);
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
      Array.from({ length: 18 }, () => ({
        y: Math.random() * 100,
        x: Math.random() * 50 - 25,
        duration: Math.random() * 10 + 10,
        delay: Math.random() * 10,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
      })),
    []
  );

  const canProceed = () => {
    if (step === 1) {
      return (
        profileData.name.trim().length > 0 &&
        profileData.college.trim().length > 0
      );
    }
    if (step === 2) return profileData.github.trim().length > 0 || noGithub;
    if (step === 3) return selectedMode !== null;
    if (step === 4) return selectedTech.length > 0;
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

  const analyzeResume = async (file: File) => {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      toast.warning("Please upload a PDF file for instant AI skill extraction.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setAnalyzing(true);
    setResumeParsed(false);
    setExtractedSummary(null);
    setTerminalLogs([
      "Reading PDF buffer...",
      "Extracting technical stack & profile links...",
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
          timeout: 12000,
        }
      );

      const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(1);
      const extracted = response.data?.extracted || {};
      const skills: string[] = response.data?.aiSuggestedSkills || extracted.skills || [];

      if (skills.length > 0) {
        setSelectedTech((prev) => {
          const map = new Map<string, string>();
          [...prev, ...skills].forEach((s) => {
            const key = s.toLowerCase();
            if (!map.has(key)) map.set(key, s);
          });
          return Array.from(map.values());
        });
      }

      // Non-destructively enrich profile fields if missing
      setProfileData((prev) => ({
        ...prev,
        name: prev.name.trim() || extracted.name || prev.name,
        college: prev.college.trim() || extracted.college || prev.college,
        location: prev.location.trim() || extracted.college || prev.location,
        role: extracted.role || prev.role,
        bio: prev.bio.trim() || extracted.bio || prev.bio,
        github: prev.github.trim() || extracted.github || prev.github,
        linkedin: prev.linkedin.trim() || extracted.linkedin || prev.linkedin,
        portfolio: prev.portfolio.trim() || extracted.portfolio || prev.portfolio,
      }));

      if (extracted.github) {
        setNoGithub(false);
      }

      const modeLabel =
        response.data?.parserMode === "ai+heuristic"
          ? "Gemini AI + Smart Parser"
          : "Instant Smart Parser";

      setTerminalLogs((prev) => [
        ...prev,
        `Detected ${skills.length} skills via ${modeLabel} (${elapsedSec}s).`,
      ]);
      setResumeParsed(true);
      setExtractedPreview({
        role: extracted.role,
        skills: skills.slice(0, 8),
        linksDetected: [extracted.github, extracted.linkedin, extracted.portfolio].filter(Boolean).length,
      });
      setExtractedSummary(
        skills.length > 0
          ? `Extracted ${skills.length} skills${extracted.role ? ` • Role: ${extracted.role}` : ""} in ${elapsedSec}s`
          : `Resume attached (${elapsedSec}s) — add your skills on Step 4.`
      );
      toast.success(
        skills.length > 0
          ? `Extracted ${skills.length} skills from your resume!`
          : "Resume attached! Add your skills on the final step."
      );
    } catch {
      setTerminalLogs((prev) => [
        ...prev,
        "Parser fallback active — select skills manually on Step 4.",
      ]);
      toast.info("Resume attached. You can confirm your skills on Step 4.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSampleResume = () => {
    const content =
      "BT /F1 12 Tf 72 720 Td (Aarav Sharma - FullStack & AI Engineer) Tj 0 -20 Td (Skills: React, TypeScript, Node.js, MongoDB, Docker, Python, Tailwind CSS, AWS) Tj 0 -20 Td (GitHub: https://github.com/aarav-dev) Tj 0 -20 Td (LinkedIn: https://linkedin.com/in/aarav-dev) Tj ET";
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

      const randomGradient =
        avatarGradients[Math.floor(Math.random() * avatarGradients.length)];

      const formData = new FormData();
      formData.append("name", profileData.name.trim());
      formData.append("college", profileData.college.trim());
      formData.append("location", profileData.location.trim() || profileData.college.trim());
      formData.append("bio", profileData.bio.trim());
      formData.append("role", profileData.role);
      formData.append("github", noGithub ? "" : profileData.github.trim());
      formData.append("linkedin", profileData.linkedin.trim());
      formData.append("portfolio", profileData.portfolio.trim());
      formData.append("mode", selectedMode || "Chill");
      formData.append("skills", JSON.stringify(selectedTech));
      formData.append("avatarGradient", randomGradient);
      formData.append("skipAiParsing", resumeParsed ? "true" : "false");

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
      toast.success("Profile setup complete! Welcome aboard 🚀");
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

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
    else handleProfileSubmit();
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF8FF] via-white to-[#F3ECFF] text-slate-900 relative overflow-hidden selection:bg-purple-200 font-sans flex flex-col">
      {/* 1. Soft Lavender Moving Grid Background */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ duration: 1.5 }}
        className="fixed inset-0 z-0 pointer-events-none"
      >
        <motion.div
          animate={{ backgroundPosition: ["0px 0px", "40px 40px"] }}
          transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
          className="absolute inset-0 bg-[linear-gradient(to_right,#8b5cf614_1px,transparent_1px),linear-gradient(to_bottom,#8b5cf614_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_50%,#000_70%,transparent_100%)]"
        />
      </motion.div>

      {/* 2. Soft Pastel Purple Ambient Blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.45, 0.65, 0.45],
            rotate: [0, 90, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-20%] left-[-10%] w-[700px] h-[700px] bg-purple-200/50 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.4, 0.6, 0.4],
            x: [0, 80, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-violet-200/50 rounded-full blur-[120px]"
        />
      </div>

      {/* 3. Memoized Floating Particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: p.y }}
            animate={{
              opacity: [0, 0.6, 0],
              y: -100,
              x: p.x,
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
            }}
            className="absolute w-1.5 h-1.5 bg-purple-400/50 rounded-full"
            style={{ top: p.top, left: p.left }}
          />
        ))}
      </div>

      {/* CONTENT AREA */}
      <div className="relative z-10 w-full min-h-screen flex flex-col">
        <Navbar />

        <div className="flex-1 flex items-center justify-center p-4 pt-24 pb-8">
          <div className="w-full max-w-2xl">
            {/* Progress Bar Container */}
            <div className="max-w-lg mx-auto mb-10 relative">
              <div className="flex items-center justify-between relative z-10">
                {[1, 2, 3, 4].map((s) => (
                  <div key={s} className="flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (s < step) setStep(s);
                      }}
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all border-2 text-sm backdrop-blur-md",
                        s === step
                          ? "border-primary bg-primary text-white shadow-lg shadow-purple-500/30 scale-110"
                          : s < step
                          ? "border-purple-300 bg-purple-100 text-purple-700 cursor-pointer hover:bg-purple-200"
                          : "border-purple-200 bg-white text-slate-400 cursor-default"
                      )}
                    >
                      {s < step ? <Check className="w-5 h-5" /> : s}
                    </button>
                    <span
                      className={cn(
                        "text-[10px] font-semibold tracking-wider uppercase",
                        s === step ? "text-purple-900" : "text-slate-400"
                      )}
                    >
                      {stepLabels[s - 1]}
                    </span>
                  </div>
                ))}
              </div>
              <div className="absolute top-5 left-4 right-4 h-0.5 bg-purple-200/80 rounded-full -z-0">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-purple-400 rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${((step - 1) / 3) * 100}%` }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                />
              </div>
            </div>

            {/* Dynamic Glass Card */}
            <div className="bg-white/90 backdrop-blur-xl border border-purple-200/80 rounded-[2.5rem] p-8 md:p-10 shadow-[0_20px_60px_-15px_rgba(124,58,237,0.16)] relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-400 via-primary to-violet-400 opacity-80" />

              <div className="min-h-[420px] flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="w-full"
                    >
                      <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-950 via-purple-700 to-violet-600 mb-2">
                          Tell Us About You
                        </h1>
                        <p className="text-slate-500">
                          Build your hacker identity.
                        </p>
                      </div>

                      <div className="space-y-5">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">
                            Full Name
                          </Label>
                          <div className="relative group">
                            <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors duration-300" />
                            <Input
                              placeholder="Enter Your Name"
                              className="bg-purple-50/40 border-purple-200 pl-10 h-11 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary transition-all rounded-xl"
                              value={profileData.name}
                              onChange={(e) =>
                                setProfileData({
                                  ...profileData,
                                  name: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">
                            College / University
                          </Label>
                          <div className="relative group">
                            <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary z-20 pointer-events-none transition-colors duration-300" />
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
                                const fullName = val.name || "";
                                const shortName = fullName.split(",")[0];
                                setProfileData((prev) => ({
                                  ...prev,
                                  college: shortName,
                                  location: shortName,
                                }));
                                setCoords({ lat: val.lat, lng: val.lng });
                              }}
                              className="pl-10 h-11 bg-purple-50/40 border-purple-200 text-slate-900 placeholder:text-slate-400 rounded-xl focus:bg-white focus:border-primary transition-all w-full flex items-center"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">
                              Primary Role
                            </Label>
                            <Select
                              value={profileData.role}
                              onValueChange={(val) =>
                                setProfileData({ ...profileData, role: val })
                              }
                            >
                              <SelectTrigger className="bg-purple-50/40 border-purple-200 text-slate-900 h-11 rounded-xl focus:ring-primary/30 focus:border-primary transition-all">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-purple-200 text-slate-900">
                                <SelectItem value="Frontend">
                                  <div className="flex items-center gap-2">
                                    <Code className="w-4 h-4 text-blue-600" /> <span>Frontend Dev</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="Backend">
                                  <div className="flex items-center gap-2">
                                    <Server className="w-4 h-4 text-green-600" /> <span>Backend Dev</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="FullStack">
                                  <div className="flex items-center gap-2">
                                    <Layers className="w-4 h-4 text-purple-600" /> <span>Full Stack</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="AI/ML">
                                  <div className="flex items-center gap-2">
                                    <Brain className="w-4 h-4 text-pink-600" /> <span>AI / ML Engineer</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="Data">
                                  <div className="flex items-center gap-2">
                                    <Database className="w-4 h-4 text-amber-600" /> <span>Data Engineer</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="Cybersecurity">
                                  <div className="flex items-center gap-2">
                                    <Shield className="w-4 h-4 text-red-600" /> <span>Cybersecurity</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="Mobile">
                                  <div className="flex items-center gap-2">
                                    <Smartphone className="w-4 h-4 text-orange-600" /> <span>Mobile Dev</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="DevOps">
                                  <div className="flex items-center gap-2">
                                    <Terminal className="w-4 h-4 text-slate-600" /> <span>DevOps Engineer</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="Design">
                                  <div className="flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-violet-600" /> <span>UI / UX Designer</span>
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">
                              Short Bio
                            </Label>
                            <div className="relative">
                              <Textarea
                                placeholder="Build scalable systems..."
                                maxLength={160}
                                className="bg-purple-50/40 border-purple-200 text-slate-900 placeholder:text-slate-400 h-11 min-h-[44px] rounded-xl transition-all resize-none pt-2.5 pr-12 focus:bg-white focus:border-primary"
                                value={profileData.bio}
                                onChange={(e) =>
                                  setProfileData({
                                    ...profileData,
                                    bio: e.target.value,
                                  })
                                }
                              />
                              <span className="absolute bottom-2 right-3 text-[10px] text-slate-400">
                                {profileData.bio.length}/160
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="w-full"
                    >
                      <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-950 via-purple-700 to-violet-600 mb-2">
                          Professional Profile
                        </h1>
                        <p className="text-slate-500">
                          Drop your PDF resume to auto-extract skills, role & links.
                        </p>
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <Label className="text-xs uppercase tracking-widest text-slate-500 ml-1">
                              GitHub Profile
                            </Label>
                            <div className="flex items-center gap-2">
                              <Checkbox
                                id="no-github"
                                checked={noGithub}
                                onCheckedChange={(c) => {
                                  setNoGithub(!!c);
                                  if (c)
                                    setProfileData({ ...profileData, github: "" });
                                }}
                              />
                              <Label htmlFor="no-github" className="text-xs text-slate-500 cursor-pointer">
                                I don't have one
                              </Label>
                            </div>
                          </div>
                          <div className="relative group">
                            <Github className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                            <Input
                              disabled={noGithub}
                              placeholder="https://github.com/username"
                              className="bg-purple-50/40 border-purple-200 text-slate-900 placeholder:text-slate-400 pl-10 h-11 rounded-xl focus:border-primary focus:bg-white transition-all"
                              value={profileData.github}
                              onChange={(e) =>
                                setProfileData({ ...profileData, github: e.target.value })
                              }
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">
                              LinkedIn
                            </Label>
                            <div className="relative group">
                              <Linkedin className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                              <Input
                                placeholder="linkedin.com/in/..."
                                className="bg-purple-50/40 border-purple-200 text-slate-900 placeholder:text-slate-400 pl-10 h-11 rounded-xl focus:border-blue-500 focus:bg-white transition-all"
                                value={profileData.linkedin}
                                onChange={(e) =>
                                  setProfileData({ ...profileData, linkedin: e.target.value })
                                }
                              />
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">
                              Portfolio / Website
                            </Label>
                            <div className="relative group">
                              <Globe className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
                              <Input
                                placeholder="mywebsite.com"
                                className="bg-purple-50/40 border-purple-200 text-slate-900 placeholder:text-slate-400 pl-10 h-11 rounded-xl focus:border-emerald-500 focus:bg-white transition-all"
                                value={profileData.portfolio}
                                onChange={(e) =>
                                  setProfileData({ ...profileData, portfolio: e.target.value })
                                }
                              />
                            </div>
                          </div>
                        </div>

                        {/* Resume Upload + Instant Live Extraction */}
                        <div className="space-y-3 pt-4 border-t border-purple-100">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs uppercase tracking-widest text-slate-500 ml-1">
                              Resume / CV (PDF)
                            </Label>
                            <span className="text-[11px] font-medium text-primary flex items-center gap-1">
                              <Sparkles className="w-3 h-3" /> Instant AI Extraction
                            </span>
                          </div>

                          {!resumeFile ? (
                            <div className="space-y-2.5">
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
                                  "border-2 border-dashed rounded-3xl p-7 text-center cursor-pointer transition-all",
                                  isDragging
                                    ? "border-primary bg-purple-100/70"
                                    : "border-purple-200 bg-purple-50/30 hover:border-purple-400 hover:bg-purple-50/70"
                                )}
                              >
                                <input
                                  type="file"
                                  ref={fileInputRef}
                                  className="hidden"
                                  accept=".pdf,application/pdf"
                                  onChange={handleFileSelect}
                                />
                                <Upload className="w-8 h-8 text-primary mx-auto mb-3" />
                                <h3 className="text-sm font-semibold text-slate-800">
                                  Drop PDF resume or click to upload
                                </h3>
                                <p className="text-xs text-slate-500 mt-1">
                                  Automatically extracts skills, links & role (max 5MB)
                                </p>
                              </motion.div>
                              <div className="flex justify-center">
                                <button
                                  type="button"
                                  onClick={handleSampleResume}
                                  className="text-xs font-medium text-primary hover:text-purple-700 underline underline-offset-4 flex items-center gap-1.5 transition-colors"
                                >
                                  <Sparkles className="w-3 h-3" /> No PDF handy? Test live extraction with Sample Resume
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between p-4 border border-purple-200 bg-purple-50/60 rounded-2xl">
                                <div className="flex items-center gap-3 min-w-0">
                                  <FileText className="w-5 h-5 text-primary shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-800 truncate max-w-[260px]">
                                      {resumeFile.name}
                                    </p>
                                    {extractedSummary && (
                                      <p className="text-xs text-emerald-700 font-medium flex items-center gap-1 mt-0.5">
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
                                    setExtractedPreview(null);
                                    setTerminalLogs([]);
                                  }}
                                  className="h-8 w-8 hover:bg-red-50 text-slate-400 hover:text-red-600"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>

                              {/* Live Inline Extraction Terminal */}
                              {analyzing && (
                                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 font-mono text-xs space-y-1.5">
                                  <div className="flex items-center gap-2 text-primary pb-1.5 border-b border-purple-200/70 font-semibold">
                                    <Cpu className="w-3.5 h-3.5 animate-spin" />
                                    <span>PARSING RESUME...</span>
                                  </div>
                                  {terminalLogs.map((log, i) => (
                                    <div key={i} className="text-purple-800">
                                      &gt; {log}
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Extracted Preview Chips */}
                              {!analyzing && extractedPreview && (
                                <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-800 font-semibold">
                                    <span>AI Extracted Profile Preview</span>
                                    <div className="flex items-center gap-2">
                                      {extractedPreview.role && (
                                        <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                                          Role: {extractedPreview.role}
                                        </span>
                                      )}
                                      {extractedPreview.linksDetected > 0 && (
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                                          {extractedPreview.linksDetected} Link(s) Auto-Filled
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {extractedPreview.skills.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                      {extractedPreview.skills.map((skill) => (
                                        <span
                                          key={skill}
                                          className="px-2 py-0.5 rounded-md bg-white border border-purple-200 text-purple-800 text-[11px] font-medium"
                                        >
                                          {skill}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="w-full"
                    >
                      <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-950 via-purple-700 to-violet-600">
                          Choose Your Mode
                        </h1>
                        <p className="text-slate-500 mt-1">
                          Match with teammates who share your hackathon energy.
                        </p>
                      </div>
                      <div className="grid md:grid-cols-3 gap-5">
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
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div
                      key="step4"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="w-full"
                    >
                      <div className="text-center mb-6">
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-950 via-purple-700 to-violet-600">
                          Your Tech Stack
                        </h1>
                        <p className="text-xs text-slate-500 mt-2">
                          {resumeParsed
                            ? "AI & Smart Parser pre-selected your skills. Add or refine below."
                            : "Select your top technologies so our Squad Score can match you."}
                        </p>
                      </div>

                      <div className="relative max-w-sm mx-auto mb-6 group">
                        <Plus className="absolute left-3 top-3 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                        <Input
                          placeholder="Type a skill & press Enter (e.g. Docker)"
                          className="pl-10 bg-purple-50/40 border-purple-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary"
                          value={manualTechInput}
                          onChange={(e) => setManualTechInput(e.target.value)}
                          onKeyDown={handleManualTechAdd}
                        />
                      </div>

                      <div className="flex flex-wrap justify-center gap-2 max-h-[300px] overflow-y-auto pr-2">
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
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* NAVIGATION BUTTONS */}
                <div className="w-full flex items-center justify-between mt-10 pt-6 border-t border-purple-100">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleBack}
                    className={cn(
                      "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all text-sm",
                      step === 1
                        ? "opacity-0 pointer-events-none"
                        : "text-slate-500 hover:text-purple-700 hover:bg-purple-50"
                    )}
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </motion.button>

                  <Button
                    onClick={handleNext}
                    disabled={!canProceed() || loading || analyzing}
                    className="relative h-11 px-8 rounded-full bg-gradient-to-r from-primary to-purple-500 text-white hover:opacity-95 transition-all shadow-lg shadow-purple-500/25"
                  >
                    <span className="relative flex items-center gap-2 font-bold">
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : analyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Parsing...
                        </>
                      ) : step === 4 ? (
                        "Start Matching"
                      ) : (
                        "Continue"
                      )}
                      {!loading && !analyzing && <ArrowRight className="w-5 h-5" />}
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

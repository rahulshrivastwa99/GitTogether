import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import {
  Sparkles,
  Lightbulb,
  Loader2,
  Code2,
  Cpu,
  Target,
  Users,
  Zap,
  X,
  Plus,
  ArrowRight,
  CheckCircle2,
  Rocket,
  Terminal,
} from "lucide-react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import API_BASE_URL from "@/lib/api";

// --- CONFIGURATION ---
const BACKEND_URL = `${API_BASE_URL}`;

// --- TYPES ---
interface ProjectIdea {
  title: string;
  tagline?: string; // New field for the "cool" short summary
  desc: string;
  long_desc: string;
  features: string[];
  stack: string[];
  difficulty: string;
  matchScore?: string; // New field for "AI Match %"
}

// --- MOCK DATA (Fallback) ---
const MOCK_IDEAS: ProjectIdea[] = [
  {
    title: "EcoSmart Tracker",
    tagline: "AI-driven carbon footprint analysis for retail.",
    desc: "An AI-powered dashboard that tracks carbon footprint from grocery receipts automatically.",
    long_desc:
      "EcoSmart Tracker is a sustainability platform that empowers users to make greener purchasing decisions. By simply scanning a grocery receipt, the app uses OCR and extensive carbon footprint databases to calculate the environmental impact of each item.",
    features: ["Receipt OCR", "Carbon Analytics", "Gamified Goals"],
    stack: ["React", "Vision API", "Node.js"],
    difficulty: "Intermediate",
    matchScore: "98%",
  },
  {
    title: "HealthChain Records",
    tagline: "Decentralized patient data sovereignty.",
    desc: "A decentralized platform for securely sharing patient medical history between hospitals.",
    long_desc:
      "HealthChain aims to solve the interoperability crisis in healthcare. It uses a private blockchain to store hashes of medical records, ensuring patient data ownership and privacy.",
    features: ["Decentralized Identity", "IPFS Storage", "QR Access"],
    stack: ["Solidity", "Next.js", "IPFS"],
    difficulty: "Advanced",
    matchScore: "92%",
  },
  {
    title: "EduVoice Assistant",
    tagline: "Voice-first study companion for active recall.",
    desc: "A voice-activated study companion that quizzes students based on their notes.",
    long_desc:
      "EduVoice transforms static PDF notes into an interactive oral exam. Students upload their lecture notes, and the AI generates a conversational quiz.",
    features: ["PDF Parsing", "Voice AI", "Spaced Repetition"],
    stack: ["Python", "Whisper AI", "React"],
    difficulty: "Beginner",
    matchScore: "89%",
  },
];

const IdeaSpark = () => {
  const { token } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState<ProjectIdea[]>([]);
  const [selectedIdea, setSelectedIdea] = useState<ProjectIdea | null>(null);

  // --- NEW FORM STATE ---
  const [currentSkill, setCurrentSkill] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [theme, setTheme] = useState("Open");
  const [teamSize, setTeamSize] = useState(4);

  // Auto-load user + matched squad skills so Idea Forge is ready out of the box
  useEffect(() => {
    if (!token) return;
    let mounted = true;
    const loadSquadSkills = async () => {
      try {
        const [meRes, matchesRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/user/me`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_BASE_URL}/api/matches`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        if (!mounted) return;
        const combined = new Set<string>();
        (meRes.data?.skills || []).forEach((s: string) => combined.add(s));
        (matchesRes.data || []).forEach((m: any) =>
          (m.skills || []).forEach((s: string) => combined.add(s))
        );
        const list = Array.from(combined).slice(0, 12);
        if (list.length > 0) {
          setSkills((prev) => (prev.length === 0 ? list : prev));
          setTeamSize(Math.min(6, Math.max(1, 1 + (matchesRes.data?.length || 0))));
        }
      } catch {
        // Silent fallback
      }
    };
    loadSquadSkills();
    return () => {
      mounted = false;
    };
  }, [token]);

  // --- HANDLERS ---
  const addSkill = () => {
    if (currentSkill.trim() && !skills.includes(currentSkill.trim())) {
      setSkills([...skills, currentSkill.trim()]);
      setCurrentSkill("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleGenerate = async () => {
    if (skills.length === 0) {
      toast.error("Please add at least one skill to your arsenal!");
      return;
    }

    setLoading(true);
    setIdeas([]);
    setSelectedIdea(null);

    // Prepare data for backend
    const payload = {
      skills, // Sending array instead of string
      theme,
      teamSize,
      // Maintaining backward compatibility if your backend expects string
      mySkills: skills.join(", "), 
      partnerSkills: theme, 
    };

    try {
      const response = await fetch(`${BACKEND_URL}/api/idea-spark`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("API Error");

      const data = await response.json();
      setIdeas(data.ideas);
      toast.success("Mission Objectives Acquired! 🚀");
    } catch {
      toast.warning("Using Tactical Idea Simulations.");
      setIdeas(MOCK_IDEAS);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gradient-to-br from-[#FAF8FF] via-white to-[#F3ECFF] dark:from-[#09090b] dark:via-black dark:to-black text-slate-900 dark:text-white font-sans overflow-hidden selection:bg-purple-200 dark:selection:bg-primary/30">
      <DashboardSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto min-h-0 min-w-0 relative">
        {/* Background Ambient Glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-200/40 dark:bg-primary/10 blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* HEADER */}
          <div className="mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-3 bg-gradient-to-r from-purple-700 via-primary to-violet-500 dark:from-white dark:via-purple-300 dark:to-primary bg-clip-text text-transparent flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-primary" /> The Idea Forge
            </h1>
            <p className="text-slate-500 dark:text-zinc-400 text-lg max-w-2xl">
              Input your squad's combined tech stack and mission parameters. 
              Our AI architect will construct the optimal hackathon project for you.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* --- LEFT: MISSION CONTROL (INPUTS) --- */}
            <div className="lg:col-span-5 space-y-6">
              <Card className="p-6 bg-white dark:bg-zinc-900/60 border-purple-200/80 dark:border-white/10 shadow-lg relative overflow-hidden group">
                
                {/* 1. SECTOR SELECTOR */}
                <div className="mb-8 relative z-10">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400 mb-3 flex items-center gap-2">
                    <Target className="w-3 h-3 text-primary" /> Target Sector
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {["Fintech", "Health", "EdTech", "Web3", "AI", "Open"].map((t) => (
                      <button
                        key={t}
                        onClick={() => setTheme(t)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-300 font-medium ${
                          theme === t 
                          ? "bg-primary text-white border-primary shadow-sm" 
                          : "bg-purple-50/70 dark:bg-white/5 border-purple-200 dark:border-white/10 hover:bg-purple-100 dark:hover:bg-white/10 text-slate-600 dark:text-zinc-300"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. TEAM SIZE SLIDER */}
                <div className="mb-8 relative z-10">
                   <div className="flex justify-between items-center mb-3">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400 flex items-center gap-2">
                        <Users className="w-3 h-3 text-primary" /> Squad Size
                      </label>
                      <span className="text-xs font-mono text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-primary/20 px-2 py-0.5 rounded font-semibold">
                        {teamSize} Units
                      </span>
                   </div>
                   <input 
                     type="range" 
                     min="1" 
                     max="6" 
                     value={teamSize}
                     onChange={(e) => setTeamSize(parseInt(e.target.value))}
                     className="w-full h-1.5 bg-purple-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-600 transition-all"
                   />
                </div>

                {/* 3. TECH ARSENAL (TAG INPUT) */}
                <div className="mb-8 relative z-10">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400 mb-3 flex items-center gap-2">
                     <Code2 className="w-3 h-3 text-primary" /> Tech Arsenal
                   </label>
                   
                   <div className="flex gap-2 mb-3">
                     <div className="relative flex-1 group/input">
                       <Input 
                         value={currentSkill}
                         onChange={(e) => setCurrentSkill(e.target.value)}
                         onKeyDown={handleKeyDown}
                         placeholder="Add tech (e.g. React, Python)..." 
                         className="bg-purple-50/40 dark:bg-black/40 border-purple-200 dark:border-white/10 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-black/60 focus:border-primary transition-all pl-9"
                       />
                       <Terminal className="w-4 h-4 absolute left-3 top-3 text-slate-400 dark:text-zinc-500 group-focus-within/input:text-primary transition-colors" />
                     </div>
                     <Button size="icon" onClick={addSkill} className="bg-purple-100 dark:bg-white/10 hover:bg-purple-200 dark:hover:bg-white/20 text-purple-700 dark:text-white border border-purple-200 dark:border-white/10">
                       <Plus className="w-4 h-4" />
                     </Button>
                   </div>

                   <div className="flex flex-wrap gap-2 min-h-[60px] p-3 bg-purple-50/50 dark:bg-black/30 rounded-xl border border-purple-100 dark:border-white/10 content-start">
                     {skills.length === 0 && (
                       <span className="text-xs text-slate-400 dark:text-zinc-500 italic flex items-center gap-2">
                         <Cpu className="w-3 h-3" /> System idle. Add capabilities.
                       </span>
                     )}
                     <AnimatePresence>
                       {skills.map((skill) => (
                         <motion.div
                           key={skill}
                           initial={{ scale: 0 }}
                           animate={{ scale: 1 }}
                           exit={{ scale: 0 }}
                         >
                           <Badge variant="secondary" className="pl-3 pr-1 py-1 h-7 gap-2 bg-white dark:bg-white/10 text-purple-800 dark:text-zinc-200 border border-purple-200 dark:border-white/10 hover:bg-purple-50 dark:hover:bg-white/15">
                             {skill}
                             <button onClick={() => removeSkill(skill)} className="hover:text-red-500 transition-colors">
                               <X className="w-3 h-3" />
                             </button>
                           </Badge>
                         </motion.div>
                       ))}
                     </AnimatePresence>
                   </div>
                </div>

                {/* GENERATE BUTTON */}
                <Button 
                   onClick={handleGenerate} 
                   disabled={loading}
                   className="w-full h-14 relative overflow-hidden bg-gradient-to-r from-primary to-purple-500 text-white hover:opacity-95 transition-all font-bold text-lg shadow-lg shadow-purple-500/25 rounded-xl group/btn"
                >
                   <div className="absolute inset-0 bg-white/15 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300" />
                   {loading ? (
                     <span className="flex items-center gap-2 relative z-10">
                       <Loader2 className="w-5 h-5 animate-spin" /> Uplinking to Gemini...
                     </span>
                   ) : (
                     <span className="flex items-center gap-2 relative z-10">
                       <Zap className="w-5 h-5 fill-current" /> Initialize Forge
                     </span>
                   )}
                </Button>
              </Card>
            </div>

            {/* --- RIGHT: OUTPUT FEED --- */}
            <div className="lg:col-span-7">
              {ideas.length === 0 && !loading ? (
                 <div className="h-full min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed border-purple-200 dark:border-white/10 rounded-3xl bg-white/70 dark:bg-zinc-900/30 p-12 text-center">
                    <Cpu className="w-16 h-16 text-purple-300 dark:text-zinc-700 mb-4" />
                    <h3 className="text-xl font-bold mb-2 text-slate-800 dark:text-white">Awaiting Input</h3>
                    <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-xs mx-auto">Configure mission parameters on the left to begin generation.</p>
                 </div>
              ) : (
                <div className="space-y-4">
                  {ideas.map((idea, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <Card 
                        onClick={() => setSelectedIdea(idea)}
                        className="group p-6 bg-white dark:bg-zinc-900/60 border-purple-200/80 dark:border-white/10 hover:border-purple-400 dark:hover:border-primary/50 transition-all cursor-pointer relative overflow-hidden shadow-md hover:shadow-xl"
                      >
                         <div className="absolute inset-0 bg-gradient-to-r from-purple-50 dark:from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                         <div className="flex justify-between items-start mb-4 relative z-10">
                            <div>
                               <div className="flex items-center gap-3 mb-1">
                                  <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                                    {idea.title}
                                  </h3>
                                  <Badge className="bg-purple-100 dark:bg-primary/20 text-purple-800 dark:text-purple-200 border-0 text-[10px] uppercase tracking-wider">
                                    {idea.difficulty}
                                  </Badge>
                               </div>
                               <p className="text-sm text-purple-700 dark:text-purple-300 font-medium font-mono">
                                 {idea.tagline || "Innovative Hackathon Solution"}
                               </p>
                            </div>
                            <div className="text-right">
                               <div className="text-2xl font-black text-purple-300 dark:text-white/30 group-hover:text-primary transition-colors">
                                 {idea.matchScore || "95%"}
                               </div>
                               <div className="text-[10px] uppercase text-slate-400 dark:text-zinc-500 tracking-widest">Match</div>
                            </div>
                         </div>

                         <p className="text-slate-600 dark:text-zinc-300 text-sm line-clamp-2 mb-5 relative z-10">
                           {idea.desc}
                         </p>

                         <div className="flex items-center justify-between pt-4 border-t border-purple-100 dark:border-white/10 relative z-10">
                            <div className="flex flex-wrap gap-1.5">
                               {idea.stack.slice(0,3).map((tech) => (
                                 <div key={tech} className="px-3 py-1 bg-purple-50 dark:bg-white/5 border border-purple-200 dark:border-white/10 rounded-full text-xs text-purple-800 dark:text-zinc-200 font-medium">
                                   {tech}
                                 </div>
                               ))}
                               {idea.stack.length > 3 && (
                                  <div className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 flex items-center justify-center text-[10px] text-slate-600 dark:text-zinc-300 font-medium">
                                    +{idea.stack.length - 3}
                                  </div>
                               )}
                            </div>
                            <div className="flex items-center text-xs font-bold text-primary">
                              View Blueprint <ArrowRight className="w-3 h-3 ml-1" />
                            </div>
                         </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* --- BLUEPRINT MODAL --- */}
      <AnimatePresence>
        {selectedIdea && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedIdea(null)}
              className="absolute inset-0 bg-purple-950/30 dark:bg-black/75 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-3xl bg-white dark:bg-zinc-950 border border-purple-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              {/* Header */}
              <div className="p-8 pb-4 relative border-b border-purple-100 dark:border-white/10">
                <div className="absolute top-0 right-0 p-4">
                   <Button variant="ghost" size="icon" onClick={() => setSelectedIdea(null)} className="rounded-full hover:bg-purple-50 dark:hover:bg-white/10 text-slate-500 dark:text-zinc-400">
                     <X className="w-5 h-5" />
                   </Button>
                </div>
                
                <div className="flex items-center gap-3 mb-2">
                   <Badge className="bg-primary text-white border-0">
                     {selectedIdea.difficulty}
                   </Badge>
                   <span className="text-xs text-purple-700 dark:text-purple-300 font-mono flex items-center gap-1 font-semibold">
                     <Sparkles className="w-3 h-3" /> AI Confidence: {selectedIdea.matchScore || "95%"}
                   </span>
                </div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{selectedIdea.title}</h2>
                <p className="text-lg text-slate-500 dark:text-zinc-400">{selectedIdea.tagline || selectedIdea.desc}</p>
              </div>

              {/* Scrollable Content */}
              <div className="p-8 pt-6 overflow-y-auto custom-scrollbar">
                 <div className="mb-8 p-5 bg-purple-50/70 dark:bg-white/5 rounded-xl border border-purple-100 dark:border-white/10">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-purple-800 dark:text-purple-300 mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4 text-primary" /> Executive Summary
                    </h3>
                    <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                      {selectedIdea.long_desc}
                    </p>
                 </div>

                 <div className="grid md:grid-cols-2 gap-6">
                    <div>
                       <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-zinc-300 mb-4 flex items-center gap-2">
                         <Rocket className="w-4 h-4 text-purple-600 dark:text-purple-400" /> Core Features
                       </h3>
                       <ul className="space-y-3">
                         {selectedIdea.features.map((feature, i) => (
                           <li key={i} className="flex items-start gap-3 p-3 bg-purple-50/40 dark:bg-white/5 rounded-lg border border-purple-100 dark:border-white/10">
                             <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                             <span className="text-sm text-slate-700 dark:text-zinc-200">{feature}</span>
                           </li>
                         ))}
                       </ul>
                    </div>
                    
                    <div>
                       <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-zinc-300 mb-4 flex items-center gap-2">
                         <Code2 className="w-4 h-4 text-purple-600 dark:text-purple-400" /> Tech Stack
                       </h3>
                       <div className="flex flex-wrap gap-2">
                         {selectedIdea.stack.map(tech => (
                           <Badge key={tech} variant="outline" className="px-3 py-1.5 border-purple-200 dark:border-white/15 bg-purple-50 dark:bg-white/5 text-purple-800 dark:text-zinc-200">
                             {tech}
                           </Badge>
                         ))}
                       </div>
                    </div>
                 </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-purple-100 dark:border-white/10 bg-purple-50/40 dark:bg-white/5 flex flex-wrap justify-end gap-3">
                 <Button variant="ghost" onClick={() => setSelectedIdea(null)}>Close Blueprint</Button>
                 <Button
                   variant="outline"
                   className="border-purple-200 dark:border-white/15 hover:bg-purple-50 dark:hover:bg-white/10 text-purple-800 dark:text-zinc-200"
                   onClick={async () => {
                     if (!token) return;
                     try {
                       const d = new Date();
                       d.setDate(d.getDate() + 2);
                       d.setHours(12, 0, 0, 0);
                       await axios.post(
                         `${BACKEND_URL}/api/events`,
                         {
                           title: `MVP Sprint: ${selectedIdea.title}`,
                           date: d.toISOString(),
                           type: "Deadline",
                           description: `${selectedIdea.stack.slice(0, 4).join(", ")} • ${selectedIdea.desc}`,
                         },
                         { headers: { Authorization: `Bearer ${token}` } }
                       );
                       toast.success("Milestone added to My Calendar!");
                     } catch {
                       toast.error("Could not add milestone.");
                     }
                   }}
                 >
                   Add Milestone to Calendar
                 </Button>
                 <Button
                   className="bg-primary text-white hover:bg-primary/90 font-bold"
                   onClick={() => {
                     const repoSlug = selectedIdea.title
                       .toLowerCase()
                       .replace(/[^a-z0-9]+/g, "-")
                       .replace(/^-+|-+$/g, "");
                     const summary = `# ${selectedIdea.title}\n${selectedIdea.desc}\n\nTech Stack: ${selectedIdea.stack.join(", ")}\nFeatures:\n${selectedIdea.features.map((f) => `- ${f}`).join("\n")}`;
                     navigator.clipboard?.writeText(summary).catch(() => {});
                     toast.success("Blueprint copied! Opening GitHub New Repo...");
                     window.open(
                       `https://github.com/new?name=${encodeURIComponent(repoSlug)}&description=${encodeURIComponent(selectedIdea.desc)}`,
                       "_blank",
                       "noopener,noreferrer"
                     );
                   }}
                 >
                   Initialize Repository
                 </Button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default IdeaSpark;
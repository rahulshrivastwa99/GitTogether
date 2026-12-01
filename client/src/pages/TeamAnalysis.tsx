import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  TrendingUp,
  Users,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Loader2,
  Trash2,
  Settings2,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner"; // ✅ Added Toast
import { useAuth } from "@/context/AuthContext";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import API_BASE_URL from "@/lib/api";

// --- TYPES ---
interface Teammate {
  _id: string; // Ensure we have the ID for deletion
  id?: string;
  name: string;
  role: string;
  skills: string[];
}

export default function TeamAnalysis() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);

  // --- TEAM STATE ---
  const [teamScore, setTeamScore] = useState(0);
  const [chartData, setChartData] = useState<any[]>([]);
  const [matches, setMatches] = useState<Teammate[]>([]);
  const [myProfile, setMyProfile] = useState<Teammate | null>(null);

  // --- MANAGE STATE ---
  const [isManaging, setIsManaging] = useState(false);

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const fetchData = async () => {
    try {
      const [meRes, matchesRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/user/me`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_BASE_URL}/api/matches`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const me: Teammate = meRes.data;
      const teammates: Teammate[] = matchesRes.data || [];
      setMyProfile(me);
      setMatches(teammates);
      calculateStats(teammates, me);
    } catch {
      toast.error("Failed to load team data");
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (teammates: Teammate[], me?: Teammate | null) => {
    const stats = {
      Frontend: 20,
      Backend: 15,
      Design: 10,
      DevOps: 10,
      AI: 10,
      Communication: 40,
    };

    const fullSquad = me ? [me, ...teammates] : teammates;

    fullSquad.forEach((mate) => {
      const role = mate.role ? mate.role.toLowerCase() : "";
      const skills = mate.skills ? mate.skills.join(" ").toLowerCase() : "";

      if (role.includes("frontend") || role.includes("full") || /(react|next|vue|css|tailwind|html)/.test(skills))
        stats.Frontend += 30;
      if (role.includes("backend") || role.includes("full") || /(node|express|django|flask|fastapi|mongo|sql|spring)/.test(skills))
        stats.Backend += 30;
      if (role.includes("design") || /(figma|ui\/ux|tailwind)/.test(skills))
        stats.Design += 30;
      if (role.includes("devops") || /(aws|docker|kubernetes|ci\/cd|linux)/.test(skills))
        stats.DevOps += 30;
      if (role.includes("ai") || role.includes("data") || /(python|pytorch|tensorflow|ml|llm|langchain|nlp)/.test(skills))
        stats.AI += 30;
      stats.Communication += 12;
    });

    const finalData = Object.keys(stats).map((key) => ({
      subject: key,
      A: Math.min(stats[key as keyof typeof stats], 100),
      fullMark: 100,
    }));

    setChartData(finalData);
    const total = finalData.reduce((acc, curr) => acc + curr.A, 0);
    setTeamScore(Math.round(total / finalData.length));
  };

  const handleRemoveMember = async (id: string) => {
    try {
      const updatedMatches = matches.filter((m) => (m._id || m.id) !== id);
      setMatches(updatedMatches);
      calculateStats(updatedMatches, myProfile);

      await axios.delete(`${API_BASE_URL}/api/matches/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Teammate removed from squad.");
    } catch {
      toast.error("Failed to remove teammate.");
      fetchData();
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-background text-foreground font-sans overflow-hidden">
      <DashboardSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onSearchClick={() => {}}
      />

      <main className="flex-1 min-h-0 min-w-0 overflow-y-auto p-4 sm:p-6 md:p-12 relative">
        <div className="max-w-6xl mx-auto">
          {/* HEADER */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-500" />
              Team Analysis
            </h1>
            <p className="text-muted-foreground mt-2">
              AI-driven insights on your squad's technical balance.
            </p>
          </div>

          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* LEFT: CHART */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:col-span-2"
              >
                <Card className="p-4 sm:p-6 border-border/50 bg-card/50 backdrop-blur-sm h-[360px] sm:h-[460px] md:h-[500px] relative overflow-hidden flex flex-col items-center justify-center shadow-lg">
                  <h3 className="sm:absolute sm:top-6 sm:left-6 font-bold text-lg mb-2 sm:mb-0 self-start">
                    Skill Distribution
                  </h3>

                  <div className="w-full h-full max-w-md">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart
                        cx="50%"
                        cy="50%"
                        outerRadius="76%"
                        data={chartData}
                      >
                        <PolarGrid stroke="rgba(167, 139, 250, 0.35)" />
                        <PolarAngleAxis
                          dataKey="subject"
                          tick={{ fill: "currentColor", fontSize: 11, fontWeight: 600 }}
                        />
                        <PolarRadiusAxis
                          angle={30}
                          domain={[0, 100]}
                          tick={false}
                          axisLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#ffffff",
                            border: "1px solid #ddd6fe",
                            borderRadius: "8px",
                            color: "#1e1b4b",
                          }}
                          itemStyle={{ color: "#7c3aed" }}
                        />
                        <Radar
                          name="Team Strength"
                          dataKey="A"
                          stroke="#7c3aed"
                          strokeWidth={3}
                          fill="#8b5cf6"
                          fillOpacity={0.35}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </motion.div>

              {/* RIGHT: METRICS */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {/* Score Card */}
                <Card className="p-6 border-primary/20 bg-gradient-to-br from-primary/10 to-transparent shadow-md">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    Squad Score
                  </h3>
                  <div className="flex items-end gap-2">
                    <span className="text-5xl font-black text-primary">
                      {teamScore}
                    </span>
                    <span className="text-xl text-muted-foreground mb-1">
                      / 100
                    </span>
                  </div>
                  <div className="mt-4">
                    {teamScore > 70 ? (
                      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 px-3 py-1">
                        <Zap className="w-4 h-4 mr-2" /> Hackathon Ready
                      </Badge>
                    ) : (
                      <Badge className="bg-amber-50 text-amber-700 border-amber-200 px-3 py-1">
                        <AlertTriangle className="w-4 h-4 mr-2" /> Needs Balance
                      </Badge>
                    )}
                  </div>
                </Card>

                {/* 🔥 TEAM ROSTER WITH MANAGE BUTTON 🔥 */}
                <Card className="p-6 shadow-md">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-500" /> Roster
                    </h3>
                    {matches.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsManaging(!isManaging)}
                        className={
                          isManaging
                            ? "text-primary bg-primary/10"
                            : "text-muted-foreground"
                        }
                      >
                        {isManaging ? "Done" : "Manage"}
                      </Button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/50">
                      <span className="font-medium text-sm">You</span>
                      <Badge variant="outline" className="text-xs">
                        Owner
                      </Badge>
                    </div>

                    <AnimatePresence>
                      {matches.length > 0 ? (
                        matches.map((mate) => (
                          <motion.div
                            key={mate._id || mate.id}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/20 transition-colors"
                          >
                            <div className="flex flex-col">
                              <span className="font-medium text-sm">
                                {mate.name}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {mate.role}
                              </span>
                            </div>

                            {/* 🔥 DELETE BUTTON APPEARS IN EDIT MODE */}
                            {isManaging ? (
                              <Button
                                size="icon"
                                variant="destructive"
                                className="h-8 w-8"
                                onClick={() =>
                                  handleRemoveMember(mate._id || mate.id)
                                }
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            ) : (
                              <Settings2 className="w-4 h-4 text-muted-foreground opacity-50" />
                            )}
                          </motion.div>
                        ))
                      ) : (
                        <p className="text-xs text-muted-foreground italic text-center py-4">
                          No teammates yet.
                        </p>
                      )}
                    </AnimatePresence>
                  </div>

                  {matches.length === 0 && (
                    <Button
                      className="w-full mt-4"
                      variant="outline"
                      onClick={() => navigate("/dashboard")}
                    >
                      Find Teammates
                    </Button>
                  )}
                </Card>

                {/* Insights */}
                <Card className="p-6 shadow-md">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-500" /> Insights
                  </h3>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    {(chartData.find((d) => d.subject === "Backend")?.A || 0) < 45 && (
                      <li className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                        <span>Backend gap detected. Consider matching with a Node.js or Python dev.</span>
                      </li>
                    )}
                    {(chartData.find((d) => d.subject === "Frontend")?.A || 0) < 45 && (
                      <li className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                        <span>UI/Frontend needs reinforcement. Look for a React or UI/UX specialist.</span>
                      </li>
                    )}
                    {(chartData.find((d) => d.subject === "AI")?.A || 0) >= 40 && (
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                        <span>Strong AI/ML capability for intelligent hackathon tracks.</span>
                      </li>
                    )}
                    {teamScore >= 55 ? (
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                        <span>Balanced collaboration & communication readiness.</span>
                      </li>
                    ) : (
                      <li className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                        <span>Match with 1–2 complementary builders to boost your Squad Score.</span>
                      </li>
                    )}
                  </ul>

                  {/* Domain Coverage Pills */}
                  <div className="mt-5 pt-4 border-t border-border/50">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
                      Domain Coverage
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {chartData.map((d) => (
                        <Badge
                          key={d.subject}
                          variant="outline"
                          className={
                            d.A >= 40
                              ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30 text-[11px]"
                              : "bg-purple-50 dark:bg-white/5 text-slate-600 dark:text-zinc-300 border-purple-200 dark:border-white/10 text-[11px]"
                          }
                        >
                          {d.subject}: {d.A}%
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Quick Next Step CTAs */}
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => navigate("/dashboard/ideas")}
                    >
                      Idea Forge →
                    </Button>
                    <Button
                      size="sm"
                      className="text-xs"
                      onClick={() => navigate("/dashboard/contract")}
                    >
                      Team Contract →
                    </Button>
                  </div>
                </Card>
              </motion.div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

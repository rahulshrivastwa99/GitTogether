import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import API_BASE_URL from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Loader2,
  Save,
  User,
  Github,
  Linkedin,
  Globe,
  GraduationCap,
  X,
  FileText,
  Upload,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Settings() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshingGithub, setRefreshingGithub] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    college: "",
    role: "FullStack",
    bio: "",
    github: "",
    linkedin: "",
    portfolio: "",
    resume: "",
    mode: "Chill",
    skills: [] as string[],
    karmaScore: 100,
    devScore: 0,
  });

  const [newSkill, setNewSkill] = useState("");

  const normalizeMode = (m?: string) => {
    const lower = String(m || "Chill").toLowerCase();
    if (lower === "beast") return "Beast";
    if (lower === "newbie") return "Newbie";
    return "Chill";
  };

  // 1. Fetch Current Data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/user/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const u = res.data || {};
        setFormData({
          name: u.name || "",
          college: u.college || "",
          role: u.role || "FullStack",
          bio: u.bio || "",
          github: u.github || "",
          linkedin: u.linkedin || "",
          portfolio: u.portfolio || "",
          resume: u.resume || "",
          mode: normalizeMode(u.mode),
          skills: Array.isArray(u.skills) ? u.skills : [],
          karmaScore: u.karmaScore ?? 100,
          devScore: u.devScore ?? 0,
        });
      } catch {
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchProfile();
  }, [token]);

  // 2. Handle Input Change
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleRoleChange = (value: string) => {
    setFormData({ ...formData, role: value });
  };

  const handleModeChange = (value: string) => {
    setFormData({ ...formData, mode: value });
  };

  // 3. Skills Logic
  const addSkill = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && newSkill.trim()) {
      e.preventDefault();
      if (!formData.skills.includes(newSkill.trim())) {
        setFormData({
          ...formData,
          skills: [...formData.skills, newSkill.trim()],
        });
      }
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((s) => s !== skillToRemove),
    });
  };

  // 4. Save Changes
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        college: formData.college,
        role: formData.role,
        bio: formData.bio,
        github: formData.github,
        linkedin: formData.linkedin,
        portfolio: formData.portfolio,
        resume: formData.resume,
        mode: formData.mode,
        skills: formData.skills,
      };
      const res = await axios.put(`${API_BASE_URL}/api/user/update`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      localStorage.setItem("userName", res.data.user.name || "");
      localStorage.setItem("userRole", res.data.user.role || "");
      localStorage.setItem("userCollege", res.data.user.college || "");

      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );

  return (
    <div className="flex flex-col md:flex-row h-screen bg-background text-foreground overflow-hidden">
      <DashboardSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <main className="flex-1 min-h-0 min-w-0 overflow-y-auto p-4 sm:p-6 md:p-12 relative">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex justify-between items-center"
          >
            <div>
              <h1 className="text-3xl font-bold">Settings</h1>
              <p className="text-muted-foreground">
                Manage your account and profile details.
              </p>
            </div>
            <Button
              variant="destructive"
              onClick={() => {
                logout();
                navigate("/auth");
              }}
            >
              Logout
            </Button>
          </motion.div>

          <div className="grid gap-8">
            {/* AVATAR SECTION */}
            <div className="bg-card border border-border rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 shadow-sm">
              <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-4 border-primary/10 shrink-0">
                <AvatarImage
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${formData.name}`}
                />
                <AvatarFallback>ME</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-xl font-bold">{formData.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {formData.role} • {formData.college}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant="outline" className="capitalize">
                    {formData.mode} Mode
                  </Badge>

                  {/* 🔥 KARMA SCORE BADGE 🔥 */}
                  <Badge
                    className={`capitalize border ${
                      (formData.karmaScore ?? 100) >= 90
                        ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                        : (formData.karmaScore ?? 100) >= 70
                          ? "text-amber-700 bg-amber-50 border-amber-200"
                          : "text-red-700 bg-red-50 border-red-200"
                    }`}
                  >
                    ⚡ Karma: {formData.karmaScore ?? 100}/100
                  </Badge>

                  {(formData.devScore ?? 0) > 0 && (
                    <Badge className="border text-indigo-700 bg-indigo-50 border-indigo-200">
                      💻 Dev Score: {formData.devScore}/100
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* FORM SECTION */}
            <div className="bg-card border border-border rounded-xl p-8 shadow-sm space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="college">College / University</Label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="college"
                      value={formData.college}
                      onChange={handleChange}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Primary Role</Label>
                  <Select
                    value={formData.role}
                    onValueChange={handleRoleChange}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Frontend">Frontend Dev</SelectItem>
                      <SelectItem value="Backend">Backend Dev</SelectItem>
                      <SelectItem value="FullStack">Full Stack</SelectItem>
                      <SelectItem value="AI/ML">AI / ML Engineer</SelectItem>
                      <SelectItem value="Data">Data Engineer</SelectItem>
                      <SelectItem value="Cybersecurity">Cybersecurity</SelectItem>
                      <SelectItem value="Mobile">Mobile Dev</SelectItem>
                      <SelectItem value="DevOps">DevOps Engineer</SelectItem>
                      <SelectItem value="Design">UI/UX Designer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Hackathon Mode</Label>
                  <Select
                    value={formData.mode}
                    onValueChange={handleModeChange}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Chill">☕ Chill (Learning)</SelectItem>
                      <SelectItem value="Beast">🔥 Beast (Winning)</SelectItem>
                      <SelectItem value="Newbie">
                        🎓 Newbie (First Time)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="min-h-[100px]"
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="github">GitHub Profile</Label>
                  <div className="flex gap-1.5">
                    <div className="relative flex-1">
                      <Github className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="github"
                        value={formData.github}
                        onChange={handleChange}
                        className="pl-9"
                        placeholder="https://github.com/..."
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={refreshingGithub || !formData.github.trim()}
                      onClick={async () => {
                        setRefreshingGithub(true);
                        try {
                          const res = await axios.post(
                            `${API_BASE_URL}/api/user/refresh-github`,
                            { github: formData.github },
                            { headers: { Authorization: `Bearer ${token}` } }
                          );
                          setFormData((prev) => ({
                            ...prev,
                            github: res.data.user.github || prev.github,
                            devScore: res.data.stats?.devScore ?? prev.devScore,
                          }));
                          toast.success(`Dev Score updated: ${res.data.stats?.devScore}/100`);
                        } catch (err: any) {
                          toast.error(err.response?.data?.message || "Failed to refresh GitHub score");
                        } finally {
                          setRefreshingGithub(false);
                        }
                      }}
                      className="shrink-0 h-10"
                    >
                      {refreshingGithub ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Score"}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedin">LinkedIn</Label>
                  <div className="relative">
                    <Linkedin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="linkedin"
                      value={formData.linkedin}
                      onChange={handleChange}
                      className="pl-9"
                      placeholder="linkedin.com/in/..."
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="portfolio">Portfolio</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="portfolio"
                      value={formData.portfolio}
                      onChange={handleChange}
                      className="pl-9"
                      placeholder="https://mywebsite.com"
                    />
                  </div>
                </div>
              </div>

              {/* RESUME PDF / URL */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="resume">Resume (PDF Upload or Link)</Label>
                  {formData.resume && (
                    <button
                      type="button"
                      onClick={() => {
                        if (formData.resume.startsWith("data:")) {
                          try {
                            const [header, b64] = formData.resume.split(",");
                            const mime = header.match(/data:(.*?);base64/)?.[1] || "application/pdf";
                            const binary = atob(b64);
                            const bytes = new Uint8Array(binary.length);
                            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                            const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
                            window.open(url, "_blank", "noopener,noreferrer");
                          } catch {}
                        } else {
                          const link = formData.resume.startsWith("http")
                            ? formData.resume
                            : `https://${formData.resume}`;
                          window.open(link, "_blank", "noopener,noreferrer");
                        }
                      }}
                      className="text-xs text-primary hover:underline font-medium"
                    >
                      Preview Current Resume
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="resume"
                      value={formData.resume.startsWith("data:") ? "Uploaded PDF Resume" : formData.resume}
                      readOnly={formData.resume.startsWith("data:")}
                      onChange={handleChange}
                      className="pl-9"
                      placeholder="Paste resume URL or upload PDF..."
                    />
                  </div>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 rounded-md border border-input bg-background hover:bg-accent text-xs font-medium shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    Upload PDF
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === "string") {
                            setFormData((prev) => ({ ...prev, resume: reader.result as string }));
                            toast.success("Resume PDF ready — click Save Changes!");
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* SKILLS INPUT */}
              <div className="space-y-3">
                <Label>Skills & Tech Stack</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.skills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="px-3 py-1 text-sm flex items-center gap-1"
                    >
                      {skill}
                      <X
                        className="w-3 h-3 cursor-pointer hover:text-red-500"
                        onClick={() => removeSkill(skill)}
                      />
                    </Badge>
                  ))}
                </div>
                <Input
                  placeholder="Type a skill and press Enter (e.g. React)..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={addSkill}
                />
              </div>

              {/* SAVE BUTTON */}
              <div className="pt-4 flex justify-end">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  size="lg"
                  className="w-full md:w-auto"
                >
                  {saving ? (
                    <Loader2 className="animate-spin mr-2" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

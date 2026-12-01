import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import API_BASE_URL from "@/lib/api";
import { io, Socket } from "socket.io-client";
import {
  MessageCircle,
  Zap,
  Loader2,
  X,
  MapPin,
  PanelRight,
  PanelRightClose,
  BellRing,
  Github,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { DashboardSidebar } from "@/components/DashboardSidebar";
import { MatchesSidebar } from "@/components/MatchesSidebar";
import { SwipeCard } from "@/components/SwipeCard";
import { SwipeControls } from "@/components/SwipeControls";
import { UserSearch } from "@/components/UserSearch";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MatchDialog } from "@/components/MatchDialog";
import { ChatInterface } from "@/components/ChatInterface";
import { useAuth } from "@/context/AuthContext";

export interface UserProfile {
  id: string;
  _id?: string;
  name: string;
  role: string;
  bio: string;
  techStack: string[];
  achievements: string[];
  avatarGradient: string;
  github?: string;
  linkedin?: string;
  portfolio?: string;
  resume?: string;
  mode?: string;
  college: string;
  karmaScore?: number;
  devScore?: number;
  githubStats?: {
    username?: string;
    publicRepos?: number;
    totalStars?: number;
    followers?: number;
    totalCommits?: number;
    activeDays?: number;
    topLanguages?: string[];
    activityLevel?: "High" | "Medium" | "Low";
  };
  squadScore?: number;
  complementSkills?: string[];
  stats: {
    completionRate: number;
    activityLevel: "High" | "Medium" | "Low";
    availability: number;
  };
}

const ROLE_FILTERS = ["All", "Frontend", "Backend", "FullStack", "AI/ML", "Design"];

function computeSquadScore(
  mySkills: string[],
  myRole: string,
  candidateSkills: string[],
  candidateRole: string,
  devScore = 0
): { score: number; complementSkills: string[] } {
  const mySet = new Set(mySkills.map((s) => s.toLowerCase()));
  const complement = candidateSkills.filter((s) => !mySet.has(s.toLowerCase()));
  const overlap = candidateSkills.filter((s) => mySet.has(s.toLowerCase()));

  // Set-theoretic skill-gap complementarity + role diversity + GitHub proof boost
  const gapRatio =
    candidateSkills.length > 0 ? complement.length / candidateSkills.length : 0.5;
  const roleBonus =
    myRole && candidateRole && myRole.toLowerCase() !== candidateRole.toLowerCase()
      ? 13
      : 4;
  const overlapBonus = Math.min(overlap.length * 4, 10);
  const githubBoost = devScore > 0 ? Math.min(6, Math.round(devScore / 18)) : 0;
  const raw = Math.round(55 + gapRatio * 24 + roleBonus + overlapBonus + githubBoost);
  return {
    score: Math.min(99, Math.max(62, raw)),
    complementSkills: complement.slice(0, 4),
  };
}

const Dashboard = () => {
  const { userEmail, token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [matchesSidebarOpen, setMatchesSidebarOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchOpen, setSearchOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);
  const [isCampusFilterActive, setIsCampusFilterActive] = useState(false);
  const [exitDirection, setExitDirection] = useState<"left" | "right">("right");

  const [matchPopupOpen, setMatchPopupOpen] = useState(false);
  const [lastMatchedUser, setLastMatchedUser] = useState<UserProfile | null>(null);
  const [activeChatUser, setActiveChatUser] = useState<UserProfile | null>(null);

  const [notification, setNotification] = useState<{
    senderId: string;
    senderName: string;
    content: string;
  } | null>(null);

  const [showGithubModal, setShowGithubModal] = useState(false);
  const [githubInput, setGithubInput] = useState("");
  const [githubStatus, setGithubStatus] = useState<"idle" | "loading" | "connected">("idle");

  const [myUser, setMyUser] = useState<{
    name: string;
    role: string;
    college: string;
    skills: string[];
    karmaScore: number;
    devScore: number;
    avatarGradient: string;
    github: string;
  }>({
    name: localStorage.getItem("userName") || userEmail?.split("@")[0] || "Hacker",
    role: localStorage.getItem("userRole") || "Developer",
    college: localStorage.getItem("userCollege") || "Campus",
    skills: [],
    karmaScore: 100,
    devScore: 0,
    avatarGradient: localStorage.getItem("userAvatar") || "",
    github: "",
  });

  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [matches, setMatches] = useState<UserProfile[]>([]);
  const [sentRequests, setSentRequests] = useState<UserProfile[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const socketRef = useRef<Socket | null>(null);
  const allUsersRef = useRef<UserProfile[]>([]);
  allUsersRef.current = allUsers;

  useEffect(() => {
    if (searchParams.get("search") === "1") {
      setSearchOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Keyboard shortcuts: Ctrl/Cmd+K Search & ← Pass, → Connect
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isTyping || searchOpen || matchesSidebarOpen || rightSidebarOpen || showGithubModal || matchPopupOpen || activeChatUser) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleSwipe("left");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleSwipe("right");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const mapRawUser = useCallback(
    (u: any, me?: typeof myUser): UserProfile => {
      const skills: string[] = u.skills || [];
      const refProfile = me || myUser;
      const devScore = u.devScore ?? u.githubStats?.devScore ?? 0;
      const { score, complementSkills } = computeSquadScore(
        refProfile.skills,
        refProfile.role,
        skills,
        u.role || "",
        devScore
      );

      return {
        id: u._id || u.id,
        _id: u._id || u.id,
        name: u.name || "Anonymous Hacker",
        role: u.role || "Developer",
        college: u.college || "Unknown College",
        bio: u.bio || "Ready to build something impactful.",
        techStack: skills,
        github: u.github,
        linkedin: u.linkedin,
        portfolio: u.portfolio,
        resume: u.resume,
        mode: u.mode,
        karmaScore: u.karmaScore ?? 100,
        devScore,
        githubStats: u.githubStats || undefined,
        squadScore: score,
        complementSkills,
        achievements: [],
        avatarGradient:
          u.avatarGradient || "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        stats: {
          completionRate: 90,
          activityLevel: u.githubStats?.activityLevel || "Medium",
          availability: 24,
        },
      };
    },
    [myUser]
  );

  // --- FETCH MY PROFILE ---
  const fetchMyProfile = useCallback(async () => {
    if (!token) return null;
    try {
      const res = await axios.get(`${API_BASE_URL}/api/user/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const u = res.data;
      const profile = {
        name: u.name || userEmail?.split("@")[0] || "Hacker",
        role: u.role || "Developer",
        college: u.college || "Campus",
        skills: Array.isArray(u.skills) ? u.skills : [],
        karmaScore: u.karmaScore ?? 100,
        devScore: u.devScore ?? 0,
        avatarGradient: u.avatarGradient || "",
        github: u.github || "",
      };
      setMyUser(profile);
      if (profile.github) setGithubStatus("connected");
      localStorage.setItem("userName", profile.name);
      localStorage.setItem("userRole", profile.role);
      localStorage.setItem("userCollege", profile.college);
      if (profile.avatarGradient) {
        localStorage.setItem("userAvatar", profile.avatarGradient);
      }
      return profile;
    } catch {
      return null;
    }
  }, [token, userEmail]);

  // --- FETCH DECK, MATCHES & REQUESTS ---
  const fetchUsers = useCallback(
    async (profileOverride?: typeof myUser | null) => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/api/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const mapped = response.data
          .map((u: any) => mapRawUser(u, profileOverride || undefined))
          .sort(
            (a: UserProfile, b: UserProfile) =>
              (b.squadScore || 0) - (a.squadScore || 0)
          );
        setAllUsers(mapped);
        setUsers(mapped);
      } catch {
        toast.error("Could not load developer feed.");
      } finally {
        setLoading(false);
      }
    },
    [token, mapRawUser]
  );

  const fetchMatches = useCallback(async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${API_BASE_URL}/api/matches`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMatches(response.data.map((u: any) => mapRawUser(u)));
    } catch {
      // Silent fail
    }
  }, [token, mapRawUser]);

  const fetchRequests = useCallback(async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${API_BASE_URL}/api/requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReceivedRequests((response.data?.received || []).map((u: any) => mapRawUser(u)));
      setSentRequests((response.data?.sent || []).map((u: any) => mapRawUser(u)));
    } catch {
      // Silent fail
    }
  }, [token, mapRawUser]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      const prof = await fetchMyProfile();
      if (!active) return;
      await Promise.all([fetchUsers(prof), fetchMatches(), fetchRequests()]);
    };
    init();
    return () => {
      active = false;
    };
  }, [token]);

  // --- SOCKET.IO LISTENER ---
  useEffect(() => {
    if (!token) return;
    let myId = "";
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      myId = JSON.parse(window.atob(base64)).id;
    } catch {
      return;
    }

    const socket = io(`${API_BASE_URL}`);
    socketRef.current = socket;

    socket.emit("join_room", myId);

    socket.on("match_found", (data) => {
      const matchedProfile = mapRawUser(data);
      setLastMatchedUser(matchedProfile);
      setMatchPopupOpen(true);
      setMatches((prev) =>
        prev.some((m) => m.id === matchedProfile.id) ? prev : [matchedProfile, ...prev]
      );
      setReceivedRequests((prev) => prev.filter((u) => u.id !== matchedProfile.id));
      setSentRequests((prev) => prev.filter((u) => u.id !== matchedProfile.id));
    });

    socket.on("receive_message", (msg) => {
      if (msg.sender === myId) return;
      const sender = allUsersRef.current.find(
        (u) => u.id === msg.sender || u._id === msg.sender
      );
      setNotification({
        senderId: msg.sender,
        senderName: sender ? sender.name : "Teammate",
        content: msg.content,
      });
    });

    return () => {
      socket.off("match_found");
      socket.off("receive_message");
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  const handleNotificationClick = () => {
    if (notification) {
      const user =
        matches.find((u) => u.id === notification.senderId || u._id === notification.senderId) ||
        allUsers.find((u) => u.id === notification.senderId || u._id === notification.senderId);
      if (user) setActiveChatUser(user);
      setNotification(null);
    }
  };

  const handleConfirmGithub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubInput.trim()) return;
    setGithubStatus("loading");
    try {
      let url = githubInput.trim();
      if (!url.startsWith("http")) {
        url = `https://github.com/${url.replace(/^(https?:\/\/)?(www\.)?github\.com\//, "")}`;
      }
      await axios.put(
        `${API_BASE_URL}/api/user/update`,
        { github: url },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMyUser((prev) => ({ ...prev, github: url }));
      setGithubStatus("connected");
      setGithubInput("");
      setShowGithubModal(false);
      toast.success("GitHub profile linked!");
    } catch {
      setGithubStatus("idle");
      toast.error("Failed to save GitHub link.");
    }
  };

  const handleStartChatFromMatch = () => {
    if (lastMatchedUser) {
      setActiveChatUser(lastMatchedUser);
      setMatchPopupOpen(false);
    }
  };

  // --- FILTER LOGIC ---
  useEffect(() => {
    let filtered = allUsers;
    if (activeFilter !== "All") {
      filtered = filtered.filter((user) => {
        const roleMatch = user.role?.toLowerCase().includes(activeFilter.toLowerCase());
        const techMatch = user.techStack?.some((tech) =>
          tech.toLowerCase().includes(activeFilter.toLowerCase())
        );
        return roleMatch || techMatch;
      });
    }
    if (isCampusFilterActive && myUser.college && myUser.college !== "Campus") {
      filtered = filtered.filter((user) =>
        user.college?.toLowerCase().includes(myUser.college.toLowerCase())
      );
    }
    setUsers(filtered);
  }, [activeFilter, isCampusFilterActive, allUsers, myUser.college]);

  const handleSwipe = async (direction: "left" | "right") => {
    setExitDirection(direction);
    const currentUser = users[0];
    if (!currentUser) return;

    const targetId = currentUser.id || currentUser._id || "";
    setTimeout(() => {
      setUsers((prev) => prev.filter((u) => (u.id || u._id) !== targetId));
      setAllUsers((prev) => prev.filter((u) => (u.id || u._id) !== targetId));
    }, 180);

    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/swipe`,
        { targetUserId: targetId, direction },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (direction === "right") {
        if (res.data.match) {
          setLastMatchedUser(currentUser);
          setMatchPopupOpen(true);
          setMatches((prev) =>
            prev.some((m) => m.id === currentUser.id) ? prev : [currentUser, ...prev]
          );
          setReceivedRequests((prev) => prev.filter((u) => u.id !== currentUser.id));
        } else {
          setSentRequests((prev) =>
            prev.some((s) => s.id === currentUser.id) ? prev : [...prev, currentUser]
          );
        }
      }
    } catch {
      toast.error("Could not record swipe. Please try again.");
    }
  };

  const handleAcceptRequest = async (user: UserProfile) => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/swipe`,
        { targetUserId: user.id || user._id, direction: "right" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReceivedRequests((prev) => prev.filter((u) => u.id !== user.id));
      setMatches((prev) =>
        prev.some((m) => m.id === user.id) ? prev : [user, ...prev]
      );
      if (res.data?.match) {
        setLastMatchedUser(user);
        setMatchPopupOpen(true);
      } else {
        toast.success(`Connected with ${user.name}!`);
      }
    } catch {
      toast.error("Failed to accept request.");
    }
  };

  const handleDeclineRequest = async (userId: string) => {
    try {
      await axios.post(
        `${API_BASE_URL}/api/swipe`,
        { targetUserId: userId, direction: "left" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReceivedRequests((prev) => prev.filter((u) => u.id !== userId));
    } catch {
      toast.error("Failed to decline request.");
    }
  };

  const handleResetDeck = async () => {
    try {
      await axios.post(
        `${API_BASE_URL}/api/users/reset-swipes`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActiveFilter("All");
      setIsCampusFilterActive(false);
      await fetchUsers();
      toast.success("Developer deck refreshed!");
    } catch {
      await fetchUsers();
    }
  };

  const handleSelectUser = (userId: string) => {
    const selectedUser = allUsers.find((u) => u.id === userId || u._id === userId);
    if (selectedUser) {
      setActiveFilter("All");
      setIsCampusFilterActive(false);
      setUsers((prev) => [
        selectedUser,
        ...prev.filter((u) => (u.id || u._id) !== (selectedUser.id || selectedUser._id)),
      ]);
      setSearchOpen(false);
    }
  };

  const validImageUrl =
    myUser.avatarGradient &&
    (myUser.avatarGradient.startsWith("http") || myUser.avatarGradient.startsWith("data:"))
      ? myUser.avatarGradient
      : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(myUser.name)}`;

  const SidebarContent = () => (
    <Card className="p-4 border-border/50 bg-card/50 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <Avatar className="h-10 w-10 border-2 border-primary/20">
          <AvatarImage src={validImageUrl} className="object-cover" />
          <AvatarFallback>{(myUser.name?.[0] || "H").toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h3 className="font-bold text-sm text-foreground truncate">{myUser.name}</h3>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate max-w-[140px]">{myUser.college}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="p-2 rounded-lg bg-muted/30 border border-border/50 text-center">
          <div className="text-base font-bold text-primary">{matches.length}</div>
          <div className="text-[9px] text-muted-foreground uppercase">Matches</div>
        </div>
        <div className="p-2 rounded-lg bg-muted/30 border border-border/50 text-center">
          <div className="text-base font-bold text-emerald-500">{myUser.karmaScore}</div>
          <div className="text-[9px] text-muted-foreground uppercase">Karma</div>
        </div>
        <div className="p-2 rounded-lg bg-muted/30 border border-border/50 text-center">
          <div className="text-base font-bold text-indigo-500">{myUser.devScore || "—"}</div>
          <div className="text-[9px] text-muted-foreground uppercase">Dev Score</div>
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="w-full mb-4 text-xs gap-2"
        onClick={() => setShowGithubModal(true)}
      >
        <Github className="w-3 h-3" />
        {githubStatus === "connected" ? "GitHub Linked" : "Connect GitHub"}
      </Button>

      <div className="mb-2">
        <h3 className="font-bold text-xs text-muted-foreground uppercase tracking-wider mb-2">
          Your Matches ({matches.length})
        </h3>
        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
          {matches.length > 0 ? (
            matches.map((match) => (
              <div
                key={match.id || match._id}
                onClick={() => {
                  setActiveChatUser(match);
                  setRightSidebarOpen(false);
                }}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
              >
                <Avatar className="h-8 w-8 border border-border">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(match.name)}`}
                  />
                  <AvatarFallback>{(match.name?.[0] || "M").toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="overflow-hidden">
                  <div className="font-semibold text-sm truncate">{match.name}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{match.role}</div>
                </div>
                <MessageCircle className="w-4 h-4 ml-auto text-muted-foreground shrink-0" />
              </div>
            ))
          ) : (
            <div className="text-xs text-muted-foreground italic p-3 text-center border border-dashed rounded-lg">
              No matches yet. Start swiping!
            </div>
          )}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-gradient-to-br from-[#FAF8FF] via-white to-[#F4EEFF] dark:from-[#070709] dark:via-[#0b0a10] dark:to-[#070709] text-slate-900 dark:text-foreground font-sans overflow-hidden transition-colors duration-300">
      <DashboardSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onSearchClick={() => setSearchOpen(true)}
      />

      <main className="flex-1 flex flex-col min-h-0 min-w-0 relative overflow-y-auto md:overflow-hidden">
        {/* TOP HEADER & FILTERS */}
        <div className="px-4 sm:px-6 pt-3 sm:pt-5 pb-2 z-10 flex flex-col gap-2.5 sm:gap-3">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
                Find Your Squad
                <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              </h1>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Ranked by Squad Score skill-gap complementarity. Swipe right to connect.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              {myUser.devScore > 0 && (
                <Badge
                  variant="outline"
                  className="hidden md:inline-flex border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs py-1 px-2.5"
                >
                  💻 {myUser.devScore} Dev Score
                </Badge>
              )}
              <Badge
                variant="outline"
                className="hidden sm:inline-flex border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs py-1 px-2.5"
              >
                ⚡ {myUser.karmaScore} Karma
              </Badge>
              <Button
                variant="outline"
                size="sm"
                className="relative bg-card dark:bg-white/5 border-border dark:border-white/15 text-foreground hover:bg-muted dark:hover:bg-white/10"
                onClick={() => setMatchesSidebarOpen(true)}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Connections
                {(receivedRequests.length > 0 || matches.length > 0) && (
                  <Badge className="ml-2 h-5 px-1.5 text-[10px] bg-primary text-white">
                    {receivedRequests.length > 0 ? receivedRequests.length : matches.length}
                  </Badge>
                )}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="bg-card dark:bg-white/5 border-border dark:border-white/15 text-foreground hover:bg-muted dark:hover:bg-white/10"
                onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
                title="Profile & Quick Matches"
              >
                {rightSidebarOpen ? (
                  <PanelRightClose className="w-4 h-4" />
                ) : (
                  <PanelRight className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {ROLE_FILTERS.map((role) => (
              <button
                key={role}
                onClick={() => setActiveFilter(role)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap border ${
                  activeFilter === role
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-white dark:bg-white/5 text-slate-600 dark:text-zinc-300 border-purple-200 dark:border-white/10 hover:bg-purple-50 dark:hover:bg-white/10 hover:text-purple-700 dark:hover:text-white"
                }`}
              >
                {role}
              </button>
            ))}
            <button
              onClick={() => setIsCampusFilterActive(!isCampusFilterActive)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap border flex items-center gap-1 ${
                isCampusFilterActive
                  ? "bg-purple-100 dark:bg-primary/20 text-purple-800 dark:text-purple-200 border-purple-300 dark:border-primary/40"
                  : "bg-white dark:bg-white/5 text-slate-600 dark:text-zinc-300 border-purple-200 dark:border-white/10 hover:bg-purple-50 dark:hover:bg-white/10 hover:text-purple-700 dark:hover:text-white"
              }`}
            >
              <MapPin className="w-3 h-3" /> Same Campus
            </button>
          </div>
        </div>

        {/* SWIPE ARENA */}
        <div className="flex-1 flex flex-col items-center justify-center relative p-3 sm:p-4 min-h-0">
          <UserSearch
            open={searchOpen}
            onOpenChange={setSearchOpen}
            users={allUsers}
            onSelectUser={handleSelectUser}
          />
          {loading ? (
            <div className="flex flex-col items-center justify-center z-20 gap-3">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-xs text-muted-foreground">Scoring compatible developers...</p>
            </div>
          ) : users.length > 0 ? (
            <div className="flex flex-col items-center w-full max-w-[340px] z-20">
              <div className="relative w-full h-[460px] sm:h-[520px] mb-4 sm:mb-5">
                <AnimatePresence mode="popLayout" custom={exitDirection}>
                  {users
                    .slice(0, 3)
                    .map((user, index) => (
                      <SwipeCard
                        key={user.id || user._id}
                        user={user}
                        onSwipe={handleSwipe}
                        isTop={index === 0}
                        exitDirection={exitDirection}
                      />
                    ))
                    .reverse()}
                </AnimatePresence>
              </div>
              <SwipeControls
                onPass={() => handleSwipe("left")}
                onConnect={() => handleSwipe("right")}
              />
              <p className="text-[11px] text-muted-foreground/70 mt-3">
                Tip: Use <kbd className="px-1.5 py-0.5 rounded bg-muted border text-[10px]">←</kbd> Pass or <kbd className="px-1.5 py-0.5 rounded bg-muted border text-[10px]">→</kbd> Connect • Click avatar for details
              </p>
            </div>
          ) : (
            <div className="text-center p-8 max-w-md z-20 border border-dashed border-border rounded-2xl bg-card/40">
              <Sparkles className="w-10 h-10 text-primary mx-auto mb-3 opacity-80" />
              <h2 className="text-xl font-bold mb-2">You're All Caught Up!</h2>
              <p className="text-xs text-muted-foreground mb-5">
                No more developers match the current filter. Reset filters or restore passed cards to keep exploring.
              </p>
              <div className="flex justify-center gap-2">
                {(activeFilter !== "All" || isCampusFilterActive) && (
                  <Button
                    onClick={() => {
                      setActiveFilter("All");
                      setIsCampusFilterActive(false);
                    }}
                    variant="outline"
                    size="sm"
                  >
                    Clear Filters
                  </Button>
                )}
                <Button onClick={handleResetDeck} variant="default" size="sm" className="gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" /> Restore Deck
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR DRAWER */}
        <AnimatePresence>
          {rightSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setRightSidebarOpen(false)}
                className="fixed inset-0 bg-purple-950/20 backdrop-blur-sm z-40"
              />
              <motion.aside
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                className="fixed right-0 top-0 h-full w-full max-w-[350px] bg-card border-l border-border z-50 p-6 shadow-2xl overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-bold text-lg">Hacker Overview</h2>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setRightSidebarOpen(false)}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                <SidebarContent />
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </main>

      <MatchesSidebar
        matches={matches}
        receivedRequests={receivedRequests}
        sentRequests={sentRequests}
        isOpen={matchesSidebarOpen}
        onClose={() => setMatchesSidebarOpen(false)}
        onAccept={handleAcceptRequest}
        onDecline={handleDeclineRequest}
        onOpenChat={(user) => {
          setActiveChatUser(user);
          setMatchesSidebarOpen(false);
        }}
      />

      <MatchDialog
        isOpen={matchPopupOpen}
        onClose={() => setMatchPopupOpen(false)}
        matchedUser={lastMatchedUser}
        onStartChat={handleStartChatFromMatch}
        currentUserImage={validImageUrl}
      />

      {activeChatUser && (
        <ChatInterface
          isOpen={!!activeChatUser}
          onClose={() => setActiveChatUser(null)}
          partner={activeChatUser}
          currentUserImage={validImageUrl}
        />
      )}

      {/* GitHub Integration Modal */}
      <AnimatePresence>
        {showGithubModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-purple-950/25 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card border border-border w-full max-w-md p-6 rounded-xl shadow-2xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Github className="w-5 h-5" /> Link GitHub Profile
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowGithubModal(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <form onSubmit={handleConfirmGithub} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    GitHub Profile URL or Username
                  </label>
                  <Input
                    placeholder="https://github.com/username"
                    value={githubInput}
                    onChange={(e) => setGithubInput(e.target.value)}
                    className="bg-background"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowGithubModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={githubStatus === "loading"}>
                    {githubStatus === "loading" ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                      </>
                    ) : (
                      "Save Profile"
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Real-time Message Notification Popup */}
      <AnimatePresence>
        {notification &&
          (!activeChatUser || activeChatUser.id !== notification.senderId) && (
            <motion.div
              initial={{ y: 100, opacity: 0, scale: 0.8 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 100, opacity: 0, scale: 0.8 }}
              whileHover={{ y: -5 }}
              className="fixed bottom-8 right-8 bg-indigo-600 text-white px-6 py-4 rounded-[2rem] shadow-[0_20px_50px_rgba(79,70,229,0.4)] flex items-center gap-4 cursor-pointer z-[9999] border border-white/20"
              onClick={handleNotificationClick}
            >
              <div className="bg-white/20 p-2.5 rounded-2xl ring-2 ring-white/10 relative">
                <BellRing className="w-5 h-5 animate-pulse" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-indigo-600" />
              </div>
              <div className="flex-1 min-w-[150px]">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 leading-none mb-1">
                  New Message
                </p>
                <p className="text-sm font-bold tracking-tight truncate max-w-[200px]">
                  {notification.senderName}:{" "}
                  <span className="font-normal opacity-90">
                    {notification.content.substring(0, 24)}
                  </span>
                </p>
              </div>
              <button
                className="ml-2 p-1.5 hover:bg-white/20 rounded-full transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setNotification(null);
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;

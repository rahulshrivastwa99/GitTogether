import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/Navbar";
import { auth, googleProvider } from "../firebaseConfig";
import { signInWithPopup } from "firebase/auth";
import { toast } from "sonner";
import API_BASE_URL from "@/lib/api";

import axios from "axios";
import {
  Mail,
  ArrowRight,
  Loader2,
  AlertCircle,
  Lock,
  User,
} from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
    name: "",
  });

  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, () => ({
        y: Math.random() * 100,
        x: Math.random() * 50 - 25,
        duration: Math.random() * 5 + 5,
        delay: Math.random() * 5,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
      })),
    []
  );

  const persistUserAndNavigate = (token: string, userObj: any) => {
    login(token, userObj.email, Boolean(userObj.isOnboarded));
    localStorage.setItem("userName", userObj.name || "");
    localStorage.setItem("userCollege", userObj.college || "");
    localStorage.setItem("userRole", userObj.role || "");
    if (userObj.avatarGradient) {
      localStorage.setItem("userAvatar", userObj.avatarGradient);
    }

    if (userObj.isOnboarded) {
      navigate("/dashboard");
    } else {
      navigate("/onboarding");
    }
  };

  // --- GOOGLE LOGIN HANDLER ---
  const handleGoogleLogin = async () => {
    setError("");
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, "");

      const res = await axios.post(`${cleanBaseUrl}/api/google-login`, {
        email: user.email,
        name: user.displayName,
        avatar: user.photoURL,
      });

      toast.success("System Access Granted. Welcome! 🚀");
      persistUserAndNavigate(res.data.token, res.data.user);
    } catch {
      toast.error("Google Sign-In was cancelled or failed.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- EMAIL/PASSWORD HANDLER ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, "");
    const API_URL = `${cleanBaseUrl}/api`;

    try {
      if (isLogin) {
        const response = await axios.post(`${API_URL}/login`, {
          email: formData.identifier,
          password: formData.password,
        });

        const data = response.data;
        if (!data?.user || !data?.token) {
          throw new Error(data?.message || "Invalid login credentials");
        }

        toast.success("Identity Verified. Welcome back! 👋");
        persistUserAndNavigate(data.token, data.user);
      } else {
        if (!formData.name.trim()) {
          setError("Please enter your full name to register.");
          setIsLoading(false);
          return;
        }
        const response = await axios.post(`${API_URL}/signup`, {
          name: formData.name.trim(),
          email: formData.identifier,
          password: formData.password,
        });

        const data = response.data;
        if (!data?.user || !data?.token) {
          throw new Error(data?.message || "Signup failed");
        }

        toast.success("Account initialized! Let's build your profile 🚀");
        persistUserAndNavigate(data.token, data.user);
      }
    } catch (err: any) {
      let displayMessage = "Connection interrupted. Retry handshake.";
      if (err.response?.status === 404) {
        displayMessage = "Account not found. Switch to Sign Up or use Google.";
      } else if (err.response?.status === 400) {
        displayMessage =
          err.response?.data?.message || "Invalid credentials or existing account.";
      } else if (err.response?.data?.message) {
        displayMessage = err.response.data.message;
      }

      setError(displayMessage);
      toast.error(displayMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF8FF] via-white to-[#F3ECFF] dark:from-[#050505] dark:via-[#07070c] dark:to-[#0d0718] flex items-center justify-center p-4 pt-20 relative overflow-hidden text-foreground selection:bg-primary/30">
      <Navbar />

      {/* Ambient Glows (No Grid) */}
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.4, 0.6, 0.4],
          rotate: [0, 90, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-20%] left-[-10%] w-[700px] h-[700px] bg-purple-300/40 dark:bg-primary/20 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.35, 0.55, 0.35],
          x: [0, 80, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-violet-300/40 dark:bg-purple-500/20 rounded-full blur-[120px] pointer-events-none"
      />

      {/* Subtle Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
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
            className="absolute w-1.5 h-1.5 bg-purple-400/50 dark:bg-white/60 rounded-full"
            style={{
              top: p.top,
              left: p.left,
            }}
          />
        ))}
      </div>

      {/* CARD CONTENT */}
      <motion.div
        layout
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
        className="w-full max-w-[400px] bg-white/90 dark:bg-black/45 backdrop-blur-2xl border border-purple-200/80 dark:border-white/10 rounded-[2rem] p-6 shadow-[0_20px_60px_-15px_rgba(124,58,237,0.18)] dark:shadow-[0_0_50px_-10px_rgba(139,92,246,0.2)] relative z-10 group"
      >
        <div className="absolute inset-0 rounded-[2rem] ring-1 ring-purple-100 dark:ring-white/5 group-hover:ring-purple-300/60 dark:group-hover:ring-primary/30 transition-all duration-500 pointer-events-none" />

        <div className="text-center mb-6">
          <motion.div
            layout
            initial={{ scale: 0 }}
            animate={{ scale: 1, y: [0, -8, 0] }}
            transition={{
              scale: { delay: 0.2, type: "spring" },
              y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
            }}
            className="w-12 h-12 bg-purple-50 dark:bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-purple-200 dark:border-white/10 shadow-sm"
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='22' fill='%237C3AED'/%3E%3Ccircle cx='35' cy='40' r='12' fill='%23FF6B6B'/%3E%3Crect x='28' y='55' width='14' height='28' rx='7' fill='%23FF6B6B'/%3E%3Ccircle cx='65' cy='40' r='12' fill='%2342C2FF'/%3E%3Crect x='58' y='55' width='14' height='28' rx='7' fill='%2342C2FF'/%3E%3Cpath d='M35 65 Q50 50 65 65' stroke='%2300FF88' stroke-width='4' stroke-linecap='round' fill='none'/%3E%3Ccircle cx='50' cy='52' r='3' fill='%2300FF88'/%3E%3C/svg%3E"
              alt="GitTogether Logo"
              className="w-7 h-7 rounded-lg"
            />
          </motion.div>

          <div className="relative h-9 overflow-hidden mb-2">
            <AnimatePresence mode="wait">
              <motion.h1
                key={isLogin ? "login" : "signup"}
                initial={{ y: 20, opacity: 0, filter: "blur(4px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -20, opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.3 }}
                className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-950 via-purple-700 to-violet-600 dark:from-white dark:via-white dark:to-white/60 absolute w-full tracking-tight"
              >
                {isLogin ? "Ready to Commit?" : "Initialize Hacker ID"}
              </motion.h1>
            </AnimatePresence>
          </div>

          <motion.p
            layout
            className="text-muted-foreground text-xs max-w-[90%] mx-auto"
          >
            {isLogin
              ? "Initialize session to merge with the best teams."
              : "Create your account and let AI parse your resume."}
          </motion.p>
        </div>

        {/* --- MODE TABS --- */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-purple-50 dark:bg-white/5 border border-purple-200/70 dark:border-white/10 mb-4">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError("");
            }}
            className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
              isLogin ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError("");
            }}
            className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
              !isLogin ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* --- GOOGLE BUTTON --- */}
        <div className="mb-4">
          <Button
            type="button"
            variant="outline"
            className="w-full h-10 border-purple-200 dark:border-white/10 bg-purple-50/60 dark:bg-white/5 hover:bg-purple-100/70 dark:hover:bg-white/10 text-foreground font-medium rounded-xl flex items-center justify-center gap-2 transition-all"
            onClick={handleGoogleLogin}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26.81-.58z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </Button>
          
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or access via email</span>
            </div>
          </div>
        </div>

        {/* --- MANUAL LOGIN / SIGNUP FORM --- */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1.5">
              <Label
                htmlFor="name"
                className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground ml-1"
              >
                Full Name
              </Label>
              <div className="relative group">
                <User className="w-4 h-4 absolute left-3 top-3 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Aarav Sharma"
                  className="bg-purple-50/40 dark:bg-white/5 border-purple-200 dark:border-white/10 pl-9 h-10 text-foreground focus:bg-background dark:focus:bg-white/10 focus:border-primary focus:ring-4 focus:ring-purple-500/10 transition-all duration-300 rounded-xl placeholder:text-muted-foreground/60 text-sm"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required={!isLogin}
                />
              </div>
            </div>
          )}
          <div className="space-y-1.5">
            <Label
              htmlFor="identifier"
              className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground ml-1"
            >
              Dev ID / Email
            </Label>
            <div className="relative group">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
              <Input
                id="identifier"
                type="email"
                placeholder="dev@git-together.com"
                className="bg-purple-50/40 dark:bg-white/5 border-purple-200 dark:border-white/10 pl-9 h-10 text-foreground focus:bg-background dark:focus:bg-white/10 focus:border-primary focus:ring-4 focus:ring-purple-500/10 transition-all duration-300 rounded-xl placeholder:text-muted-foreground/60 text-sm"
                value={formData.identifier}
                onChange={(e) =>
                  setFormData({ ...formData, identifier: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="password"
              className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground ml-1"
            >
              Access Key
            </Label>
            <div className="relative group">
              <Lock className="w-4 h-4 absolute left-3 top-3 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="bg-purple-50/40 dark:bg-white/5 border-purple-200 dark:border-white/10 pl-9 h-10 text-foreground focus:bg-background dark:focus:bg-white/10 focus:border-primary focus:ring-4 focus:ring-purple-500/10 transition-all duration-300 rounded-xl placeholder:text-muted-foreground/60 text-sm"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
              />
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-red-600 dark:text-red-400 text-xs bg-red-50 dark:bg-red-500/10 p-2.5 rounded-xl border border-red-200 dark:border-red-500/20"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {error}
            </motion.div>
          )}

          <Button
            type="submit"
            className="w-full h-10 bg-gradient-to-r from-primary to-purple-500 hover:opacity-95 hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 shadow-lg shadow-purple-500/25 font-bold rounded-xl mt-3 relative overflow-hidden group/btn text-sm text-white"
            size="lg"
            disabled={isLoading}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700 ease-in-out" />

            <div className="relative flex items-center justify-center">
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <ArrowRight className="w-4 h-4 mr-2 group-hover/btn:translate-x-0.5 transition-transform" />
              )}
              <span>
                {isLoading
                  ? "Connecting..."
                  : isLogin
                  ? "Sign In"
                  : "Create Account"}
              </span>
            </div>
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-border text-center text-xs">
          <p className="text-muted-foreground">
            Quick access? Use{" "}
            <span 
              onClick={handleGoogleLogin} 
              className="font-bold text-primary hover:underline cursor-pointer transition-colors"
            >
              Google Auth
            </span>{" "}
            for instant onboarding.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
import {
  motion,
  useMotionValue,
  useTransform,
  PanInfo,
  animate,
} from "framer-motion";
import React, { forwardRef, useState, useEffect } from "react";
import {
  Github,
  Linkedin,
  Code2,
  GraduationCap,
  Info,
  Globe,
  MapPin,
  User as UserIcon,
  Activity,
  FileText,
  ExternalLink,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import API_BASE_URL from "@/lib/api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserProfile } from "@/pages/Dashboard";

interface SwipeCardProps {
  user: UserProfile & {
    karmaScore?: number;
    squadScore?: number;
    complementSkills?: string[];
  };
  onSwipe: (direction: "left" | "right") => void;
  isTop: boolean;
  exitDirection: "left" | "right";
}

export const SwipeCard = forwardRef<HTMLDivElement, SwipeCardProps>(
  ({ user, onSwipe, isTop }, ref) => {
    // Motion Values
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-15, 15]);
    const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

    // Swipe Indicators Opacity
    const passOpacity = useTransform(x, [-100, -20], [1, 0]);
    const likeOpacity = useTransform(x, [20, 100], [0, 1]);

    const variants = {
      initial: { scale: 0.95, y: 0, opacity: 0 },
      animate: { scale: 1, y: 0, opacity: 1 },
      exit: {
        scale: 0.95,
        opacity: 0,
        transition: { duration: 0.2 },
      },
    };

    // Calculate distance if available (optional property)
    const distanceInKm = (user as any).dist?.calculated
      ? ((user as any).dist.calculated / 1000).toFixed(1)
      : null;

    const [resumePreviewOpen, setResumePreviewOpen] = useState(false);
    const [resumeObjectUrl, setResumeObjectUrl] = useState<string | null>(null);

    useEffect(() => {
      if (!resumePreviewOpen || !user.resume) {
        setResumeObjectUrl(null);
        return;
      }

      if (!user.resume.startsWith("data:")) {
        const normalized = user.resume.startsWith("http")
          ? user.resume
          : `https://${user.resume}`;
        setResumeObjectUrl(normalized);
        return;
      }

      try {
        const [header, b64] = user.resume.split(",");
        const mime = header.match(/data:(.*?);base64/)?.[1] || "application/pdf";
        const binary = atob(b64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mime });
        const objectUrl = URL.createObjectURL(blob);
        setResumeObjectUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
      } catch {
        setResumeObjectUrl(null);
      }
    }, [resumePreviewOpen, user.resume]);

    const handlePreviewResume = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!user.resume) return;
      setResumePreviewOpen(true);
    };

    // --- FUNCTIONALITY: LINK HANDLER (Supports http(s) and base64 PDF Data URLs) ---
    const openLink = (e: React.MouseEvent, url?: string) => {
      e.preventDefault();
      e.stopPropagation();

      if (!url) return;

      if (url.startsWith("data:")) {
        try {
          const [header, b64] = url.split(",");
          const mime = header.match(/data:(.*?);base64/)?.[1] || "application/pdf";
          const binary = atob(b64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: mime });
          const blobUrl = URL.createObjectURL(blob);
          window.open(blobUrl, "_blank", "noopener,noreferrer");
        } catch {
          // Ignore malformed data URLs
        }
        return;
      }

      const link = url.startsWith("http") ? url : `https://${url}`;
      window.open(link, "_blank", "noopener,noreferrer");
    };

    const handleDragEnd = (_: any, info: PanInfo) => {
      const threshold = 100;
      const swipeVelocity = 500;

      if (info.offset.x > threshold) {
        animate(x, swipeVelocity, { duration: 0.3 });
        onSwipe("right");
      } else if (info.offset.x < -threshold) {
        animate(x, -swipeVelocity, { duration: 0.3 });
        onSwipe("left");
      } else {
        animate(x, 0, { duration: 0.3 });
      }
    };

    return (
      <motion.div
        ref={ref} // <--- FIXED: Attached the forwarded ref here
        style={{
          x,
          rotate: isTop ? rotate : 0,
          opacity: isTop ? opacity : 1,
          zIndex: isTop ? 50 : 10,
        }}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        className={`absolute w-full max-w-[340px] h-[460px] sm:h-[520px] ${
          isTop ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
        }`}
        drag={isTop ? "x" : false}
        // CRITICAL FIX: Ensures only the top card captures the drag listener
        dragListener={isTop}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.6}
        onDragEnd={handleDragEnd}
        whileTap={{ scale: 0.98 }}
      >
        {/* --- SWIPE INDICATORS --- */}
        {isTop && (
          <>
            <motion.div
              style={{ opacity: passOpacity }}
              className="absolute top-12 right-8 z-[60] border-4 border-red-500 text-red-600 dark:text-red-400 font-black text-4xl px-4 py-2 rounded-lg rotate-12 bg-white/90 dark:bg-black/80 backdrop-blur-sm shadow-xl pointer-events-none tracking-widest"
            >
              NOPE
            </motion.div>
            <motion.div
              style={{ opacity: likeOpacity }}
              className="absolute top-12 left-8 z-[60] border-4 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-black text-4xl px-4 py-2 rounded-lg -rotate-12 bg-white/90 dark:bg-black/80 backdrop-blur-sm shadow-xl pointer-events-none tracking-widest"
            >
              LIKE
            </motion.div>
          </>
        )}

        {/* --- MAIN CARD --- */}
        <Card className="relative h-full w-full overflow-hidden rounded-[2rem] border border-purple-200/90 dark:border-white/10 bg-white dark:bg-zinc-950 shadow-[0_20px_50px_-15px_rgba(124,58,237,0.2)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)]">
          {/* Background Soft Gradients */}
          <div className="absolute inset-0 bg-gradient-to-b from-purple-50/80 via-white to-[#F5F0FF] dark:from-zinc-900/70 dark:via-zinc-950 dark:to-black z-0" />
          <div
            className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-25 blur-[70px]"
            style={{ background: user.avatarGradient }}
          />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-purple-200/40 dark:bg-primary/15 blur-[70px]" />

          <div className="relative h-full flex flex-col p-5 z-10">
            {/* Header */}
            <div className="flex justify-between items-start w-full mb-2">
              <div className="flex flex-col gap-1">
                <Badge
                  variant="outline"
                  className="border-purple-200 dark:border-white/15 bg-purple-50 dark:bg-white/5 text-purple-800 dark:text-purple-300 text-[10px] font-semibold uppercase tracking-wider w-fit"
                >
                  {user.role}
                </Badge>
                <div className="flex gap-1 flex-wrap">
                  {user.mode && (
                    <Badge className="bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 border-purple-200 dark:border-purple-500/30 text-[9px] w-fit">
                      {user.mode}
                    </Badge>
                  )}

                  {/* 🔥 KARMA SCORE BADGE 🔥 */}
                  <Badge
                    className={`text-[9px] w-fit border ${
                      (user.karmaScore ?? 100) >= 90
                        ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                        : (user.karmaScore ?? 100) >= 70
                          ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                          : "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border-red-200 dark:border-red-500/30"
                    }`}
                  >
                    ⚡ {user.karmaScore ?? 100} Karma
                  </Badge>
                  {(user.devScore ?? 0) > 0 && (
                    <Badge className="bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30 text-[9px] w-fit border">
                      💻 {user.devScore} Dev
                    </Badge>
                  )}
                </div>
              </div>
              {typeof user.squadScore === "number" ? (
                <div className="flex items-center gap-1.5 bg-purple-100 dark:bg-primary/20 px-2.5 py-1 rounded-full border border-purple-300 dark:border-primary/40 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] text-purple-900 dark:text-purple-200 font-bold">
                    {user.squadScore}% Squad Fit
                  </span>
                </div>
              ) : user.stats ? (
                <div className="flex items-center gap-2 bg-purple-50 dark:bg-white/5 px-2 py-1 rounded-full border border-purple-200 dark:border-white/10">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      user.stats.activityLevel === "High"
                        ? "bg-emerald-500"
                        : "bg-amber-500"
                    }`}
                  />
                  <span className="text-[10px] text-slate-600 dark:text-zinc-300 font-medium">
                    {user.stats.activityLevel} Activity
                  </span>
                </div>
              ) : null}
            </div>
            {/* Distance Badge - Only show if distance is available */}
            {distanceInKm && (
              <div className="absolute top-4 right-4 bg-purple-100 dark:bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-purple-200 dark:border-white/10 flex items-center gap-1 z-20">
                <MapPin className="w-3 h-3 text-primary" />
                <span className="text-[10px] font-bold text-primary">
                  {distanceInKm} km away
                </span>
              </div>
            )}

            {/* Avatar Area */}
            <div className="flex flex-col items-center justify-center flex-1 -mt-4">
              <div className="relative group cursor-pointer">
                <div
                  className="absolute -inset-1.5 rounded-full opacity-40 blur-md group-hover:opacity-70 transition duration-700"
                  style={{ background: user.avatarGradient }}
                />

                {/* 🔥 UPDATED DIALOG / MODAL 🔥 */}
                <Dialog>
                  <DialogTrigger asChild>
                    <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full p-1 bg-white dark:bg-zinc-900 border-2 border-purple-200 dark:border-white/15 shadow-lg hover:scale-105 transition-transform duration-300">
                      <div
                        className="w-full h-full rounded-full flex items-center justify-center overflow-hidden"
                        style={{ background: user.avatarGradient }}
                      >
                        <span className="text-4xl sm:text-5xl font-bold text-white drop-shadow">
                          {(user.name?.[0] || "H").toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </DialogTrigger>

                  <DialogContent className="sm:max-w-xl bg-white dark:bg-zinc-950 border-purple-200 dark:border-white/10 text-slate-900 dark:text-white p-0 overflow-hidden shadow-2xl rounded-2xl">
                    <DialogDescription className="sr-only">
                      Developer profile details for {user.name}
                    </DialogDescription>
                    <ScrollArea className="max-h-[80vh] w-full">
                      {/* Hero Banner inside Modal */}
                      <div
                        className="h-32 w-full relative shrink-0"
                        style={{ background: user.avatarGradient }}
                      >
                        <div className="absolute inset-0 bg-white/10 dark:bg-black/20 backdrop-blur-[1px]" />
                      </div>

                      <div className="px-6 pb-8 relative">
                        <div
                          className="absolute -top-16 left-6 w-28 h-28 rounded-full border-4 border-white dark:border-zinc-950 flex items-center justify-center shadow-xl z-10"
                          style={{ background: user.avatarGradient }}
                        >
                          <span className="text-5xl font-bold text-white drop-shadow">
                            {(user.name?.[0] || "H").toUpperCase()}
                          </span>
                        </div>

                        {/* Social Links / Action Bar */}
                        <div className="flex flex-wrap justify-end pt-4 gap-2 relative z-20">
                          {user.portfolio && (
                            <button
                              type="button"
                              onClick={(e) => openLink(e, user.portfolio)}
                              className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 rounded-full hover:bg-emerald-100 dark:hover:bg-emerald-500/25 transition-colors inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                            >
                              <Globe className="w-3.5 h-3.5" />
                              Portfolio
                            </button>
                          )}
                          {user.resume && (
                            <button
                              type="button"
                              onClick={handlePreviewResume}
                              className="px-3 py-1.5 bg-purple-50 dark:bg-primary/15 border border-purple-200 dark:border-primary/30 rounded-full hover:bg-purple-100 dark:hover:bg-primary/25 transition-colors inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-300"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Preview Resume
                            </button>
                          )}
                          {user.github && (
                            <button
                              type="button"
                              onClick={(e) => openLink(e, user.github)}
                              className="p-2 bg-purple-50 dark:bg-white/5 border border-purple-200 dark:border-white/10 rounded-full hover:bg-purple-100 dark:hover:bg-white/10 transition-colors"
                              title="GitHub"
                            >
                              <Github className="w-4 h-4 text-slate-700 dark:text-white" />
                            </button>
                          )}
                          {user.linkedin && (
                            <button
                              type="button"
                              onClick={(e) => openLink(e, user.linkedin)}
                              className="p-2 bg-purple-50 dark:bg-white/5 border border-purple-200 dark:border-white/10 rounded-full hover:bg-purple-100 dark:hover:bg-white/10 transition-colors"
                              title="LinkedIn"
                            >
                              <Linkedin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </button>
                          )}
                        </div>

                        {/* Main Info */}
                        <div className="mt-4 space-y-1">
                          <DialogTitle className="text-3xl font-black tracking-tight flex items-center gap-2 text-slate-900 dark:text-white">
                            {user.name}
                          </DialogTitle>
                          <div className="flex flex-col gap-1 text-slate-500 dark:text-zinc-400 text-sm font-medium">
                            <div className="flex items-center gap-2">
                              <GraduationCap className="w-4 h-4 text-primary" />
                              <span>{user.college}</span>
                            </div>
                            {distanceInKm && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-primary" />
                                <span>{distanceInKm} km away</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Badges Overview */}
                        <div className="flex flex-wrap gap-2 mt-5 pb-4 border-b border-purple-100 dark:border-white/10">
                          <Badge
                            variant="outline"
                            className="border-purple-200 dark:border-white/15 bg-purple-50 dark:bg-white/5 text-purple-800 dark:text-purple-300 uppercase"
                          >
                            {user.role}
                          </Badge>
                          <Badge className="bg-purple-100 dark:bg-purple-500/20 text-purple-800 dark:text-purple-200 border-purple-200 dark:border-purple-500/30">
                            {user.mode} Mode
                          </Badge>
                          <Badge
                            className={`border ${
                              (user.karmaScore ?? 100) >= 90
                                ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                                : (user.karmaScore ?? 100) >= 70
                                  ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                                  : "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border-red-200 dark:border-red-500/30"
                            }`}
                          >
                            ⚡ {user.karmaScore ?? 100} Karma
                          </Badge>
                          {(user.devScore ?? 0) > 0 && (
                            <Badge className="bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30 border">
                              💻 {user.devScore}/100 Dev Score
                            </Badge>
                          )}
                          {user.stats && (
                            <Badge
                              variant="outline"
                              className="border-purple-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-zinc-300"
                            >
                              <Activity className="w-3 h-3 mr-1 text-emerald-600 dark:text-emerald-400" />
                              {user.stats.activityLevel} Activity
                            </Badge>
                          )}
                        </div>

                        {/* About / Bio Section */}
                        <div className="mt-6 bg-purple-50/70 dark:bg-white/5 rounded-xl p-5 border border-purple-100 dark:border-white/10">
                          <div className="flex items-center gap-2 mb-3">
                            <UserIcon className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                            <h4 className="font-bold text-slate-800 dark:text-white">
                              About {user.name.split(" ")[0]}
                            </h4>
                          </div>
                          <p className="text-slate-600 dark:text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                            {user.bio ||
                              "This user prefers to let their code do the talking. 🚀"}
                          </p>
                        </div>

                        {/* Tech Stack */}
                        <div className="mt-8">
                          <div className="flex items-center gap-2 mb-4">
                            <Code2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                            <h4 className="font-bold text-slate-800 dark:text-white">
                              Tech Stack
                            </h4>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            {user.techStack.map((t) => (
                              <Badge
                                key={t}
                                variant="secondary"
                                className="px-3 py-1.5 bg-purple-50 dark:bg-white/5 hover:bg-purple-100 dark:hover:bg-white/10 text-purple-800 dark:text-zinc-200 border border-purple-200 dark:border-white/10 transition-colors"
                              >
                                {t}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {user.githubStats && (user.githubStats.publicRepos || user.githubStats.totalCommits) ? (
                          <div className="mt-6 p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-200 mb-3 flex items-center gap-1.5">
                              <Github className="w-3.5 h-3.5" /> GitHub Proof-of-Work
                            </p>
                            <div className="grid grid-cols-4 gap-2 text-center">
                              <div className="p-2 rounded-lg bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10">
                                <div className="text-sm font-bold text-slate-900 dark:text-white">{user.githubStats.publicRepos ?? 0}</div>
                                <div className="text-[10px] text-slate-500 dark:text-zinc-400">Repos</div>
                              </div>
                              <div className="p-2 rounded-lg bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10">
                                <div className="text-sm font-bold text-amber-600 dark:text-yellow-400">{user.githubStats.totalStars ?? 0}</div>
                                <div className="text-[10px] text-slate-500 dark:text-zinc-400">Stars</div>
                              </div>
                              <div className="p-2 rounded-lg bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10">
                                <div className="text-sm font-bold text-indigo-600 dark:text-cyan-400">{user.githubStats.totalCommits ?? 0}</div>
                                <div className="text-[10px] text-slate-500 dark:text-zinc-400">Commits</div>
                              </div>
                              <div className="p-2 rounded-lg bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10">
                                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{user.githubStats.activeDays ?? 0}d</div>
                                <div className="text-[10px] text-slate-500 dark:text-zinc-400">Active</div>
                              </div>
                            </div>
                          </div>
                        ) : null}

                        {user.complementSkills && user.complementSkills.length > 0 && (
                          <div className="mt-6 p-4 rounded-xl bg-purple-50 dark:bg-primary/10 border border-purple-200 dark:border-primary/25">
                            <p className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 mb-2">
                              Why You Match ({user.squadScore}% Squad Fit)
                            </p>
                            <p className="text-xs text-slate-600 dark:text-zinc-300 mb-2">
                              Adds complementary skills missing from your stack:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {user.complementSkills.map((s) => (
                                <Badge
                                  key={s}
                                  className="bg-primary text-white border-0 text-[11px]"
                                >
                                  + {s}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="text-center mt-5">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-2">
                  {user.name}
                  <Info className="w-4 h-4 text-slate-400 dark:text-zinc-500 hover:text-primary transition-colors cursor-pointer" />
                </h2>
                <div className="flex items-center justify-center gap-1.5 text-slate-500 dark:text-zinc-400 text-sm mt-1 font-medium">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  <span>{user.college}</span>
                </div>
              </div>
            </div>

            {/* Footer Area */}
            <div className="mt-auto space-y-3 w-full">
              {user.complementSkills && user.complementSkills.length > 0 && (
                <div className="text-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-primary/20 border border-purple-200 dark:border-primary/30 text-[10px] font-semibold text-purple-800 dark:text-purple-200">
                    Fills gap: {user.complementSkills.slice(0, 2).join(", ")}
                  </span>
                </div>
              )}
              <div className="flex flex-wrap justify-center gap-1.5">
                {user.techStack.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-md bg-purple-50 dark:bg-white/5 border border-purple-200 dark:border-white/10 text-[11px] font-semibold text-purple-800 dark:text-zinc-200"
                  >
                    {tech}
                  </span>
                ))}
                {user.techStack.length > 3 && (
                  <span className="px-2 py-1 text-[10px] text-slate-500 dark:text-zinc-400 font-medium">
                    +{user.techStack.length - 3}
                  </span>
                )}
              </div>

              <div className="bg-purple-50/70 dark:bg-white/5 rounded-xl p-3 border border-purple-100 dark:border-white/10">
                <p className="text-xs text-slate-600 dark:text-zinc-300 text-center italic line-clamp-2">
                  "{user.bio || "No bio provided"}"
                </p>
              </div>

              {/* Explicit button triggers for Resume, Portfolio & Social Links */}
              <div className="flex flex-wrap justify-center items-center gap-1.5 pt-1.5 pb-0.5 relative z-[100]">
                {user.resume && (
                  <button
                    type="button"
                    onClick={handlePreviewResume}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100 dark:bg-primary/20 border border-purple-200 dark:border-primary/40 text-[10.5px] font-semibold text-purple-800 dark:text-purple-200 hover:bg-purple-200 dark:hover:bg-primary/30 transition-colors cursor-pointer"
                  >
                    <FileText className="w-3 h-3" /> Resume
                  </button>
                )}
                {user.portfolio && (
                  <button
                    type="button"
                    onClick={(e) => openLink(e, user.portfolio)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 transition-colors cursor-pointer"
                  >
                    <Globe className="w-3 h-3" /> Portfolio
                  </button>
                )}
                {user.github && (
                  <button
                    type="button"
                    onClick={(e) => openLink(e, user.github)}
                    className="p-1.5 rounded-full hover:bg-muted dark:hover:bg-white/10 transition-colors cursor-pointer outline-none"
                    title="GitHub"
                  >
                    <Github className="w-4 h-4 text-slate-500 dark:text-zinc-400 hover:text-purple-700 dark:hover:text-white" />
                  </button>
                )}
                {user.linkedin && (
                  <button
                    type="button"
                    onClick={(e) => openLink(e, user.linkedin)}
                    className="p-1.5 rounded-full hover:bg-muted dark:hover:bg-white/10 transition-colors cursor-pointer outline-none"
                    title="LinkedIn"
                  >
                    <Linkedin className="w-4 h-4 text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* IN-APP RESUME PREVIEW MODAL */}
        <Dialog open={resumePreviewOpen} onOpenChange={setResumePreviewOpen}>
          <DialogContent className="sm:max-w-3xl bg-white dark:bg-zinc-950 border-purple-200 dark:border-white/10 text-slate-900 dark:text-white p-5 rounded-2xl shadow-2xl">
            <DialogHeader>
              <div className="flex items-center justify-between pr-8">
                <DialogTitle className="text-lg font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  {user.name}'s Resume
                </DialogTitle>
                {user.resume && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => openLink(e, user.resume)}
                    className="gap-1.5 text-xs"
                  >
                    Open Full Tab <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
              <DialogDescription className="text-xs text-muted-foreground">
                Verified developer resume preview
              </DialogDescription>
            </DialogHeader>
            {resumeObjectUrl ? (
              <iframe
                src={resumeObjectUrl}
                title={`${user.name} Resume`}
                className="w-full h-[65vh] rounded-xl border border-border bg-white"
              />
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">
                Preview unavailable in embedded frame — click "Open Full Tab" above.
              </div>
            )}
          </DialogContent>
        </Dialog>
      </motion.div>
    );
  },
);

SwipeCard.displayName = "SwipeCard";
export default SwipeCard;

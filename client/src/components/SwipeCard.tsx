import {
  motion,
  useMotionValue,
  useTransform,
  PanInfo,
  animate,
} from "framer-motion";
import React, { forwardRef } from "react";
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
        className={`absolute w-full max-w-[340px] h-[520px] ${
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
              className="absolute top-12 right-8 z-[60] border-4 border-red-500 text-red-500 font-black text-4xl px-4 py-2 rounded-lg rotate-12 bg-black/50 backdrop-blur-sm shadow-xl pointer-events-none tracking-widest"
            >
              NOPE
            </motion.div>
            <motion.div
              style={{ opacity: likeOpacity }}
              className="absolute top-12 left-8 z-[60] border-4 border-green-500 text-green-500 font-black text-4xl px-4 py-2 rounded-lg -rotate-12 bg-black/50 backdrop-blur-sm shadow-xl pointer-events-none tracking-widest"
            >
              LIKE
            </motion.div>
          </>
        )}

        {/* --- MAIN CARD --- */}
        <Card className="relative h-full w-full overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-950 shadow-2xl">
          {/* Background Gradients */}
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-800/50 to-zinc-950 z-0" />
          <div
            className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-30 blur-[80px]"
            style={{ background: user.avatarGradient }}
          />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-blue-900/20 blur-[80px]" />

          <div className="relative h-full flex flex-col p-5 z-10">
            {/* Header */}
            <div className="flex justify-between items-start w-full mb-2">
              <div className="flex flex-col gap-1">
                <Badge
                  variant="outline"
                  className="border-white/10 bg-black/30 backdrop-blur-md text-white/80 text-[10px] uppercase tracking-wider w-fit"
                >
                  {user.role}
                </Badge>
                <div className="flex gap-1 flex-wrap">
                  {user.mode && (
                    <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-[9px] w-fit">
                      {user.mode}
                    </Badge>
                  )}

                  {/* 🔥 KARMA SCORE BADGE 🔥 */}
                  <Badge
                    className={`text-[9px] w-fit border backdrop-blur-md ${
                      (user.karmaScore ?? 100) >= 90
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                        : (user.karmaScore ?? 100) >= 70
                          ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                          : "bg-red-500/20 text-red-300 border-red-500/30"
                    }`}
                  >
                    ⚡ {user.karmaScore ?? 100} Karma
                  </Badge>
                </div>
              </div>
              {typeof user.squadScore === "number" ? (
                <div className="flex items-center gap-1.5 bg-primary/20 backdrop-blur-md px-2.5 py-1 rounded-full border border-primary/30">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] text-primary-foreground font-bold">
                    {user.squadScore}% Squad Fit
                  </span>
                </div>
              ) : user.stats ? (
                <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md px-2 py-1 rounded-full border border-white/10">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      user.stats.activityLevel === "High"
                        ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                        : "bg-yellow-400"
                    }`}
                  />
                  <span className="text-[10px] text-white/70 font-medium">
                    {user.stats.activityLevel} Activity
                  </span>
                </div>
              ) : null}
            </div>
            {/* Distance Badge - Only show if distance is available */}
            {distanceInKm && (
              <div className="absolute top-4 right-4 bg-primary/20 backdrop-blur-md px-3 py-1 rounded-full border border-primary/30 flex items-center gap-1 z-20">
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
                  className="absolute -inset-1 rounded-full opacity-60 blur-md group-hover:opacity-100 transition duration-700"
                  style={{ background: user.avatarGradient }}
                />

                {/* 🔥 UPDATED DIALOG / MODAL 🔥 */}
                <Dialog>
                  <DialogTrigger asChild>
                    <div className="relative w-32 h-32 rounded-full p-1 bg-zinc-950 border-2 border-white/10 shadow-2xl hover:scale-105 transition-transform duration-300">
                      <div className="w-full h-full rounded-full bg-zinc-900 flex items-center justify-center overflow-hidden">
                        <span className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50">
                          {(user.name?.[0] || "H").toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </DialogTrigger>

                  <DialogContent className="sm:max-w-xl bg-zinc-950 border-zinc-800 text-white p-0 overflow-hidden shadow-2xl rounded-2xl">
                    <DialogDescription className="sr-only">
                      Developer profile details for {user.name}
                    </DialogDescription>
                    {/* We wrap everything inside the ScrollArea so the banner and avatar scroll together seamlessly */}
                    <ScrollArea className="max-h-[80vh] w-full">
                      {/* Hero Banner inside Modal */}
                      <div
                        className="h-32 w-full relative shrink-0"
                        style={{ background: user.avatarGradient }}
                      >
                        <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
                      </div>

                      <div className="px-6 pb-8 relative">
                        {/* Floating Avatar inside Modal - Now correctly overlapping because it's inside the scroll context */}
                        <div className="absolute -top-16 left-6 w-28 h-28 rounded-full border-4 border-zinc-950 bg-zinc-900 flex items-center justify-center shadow-xl z-10">
                          <span className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50">
                            {(user.name?.[0] || "H").toUpperCase()}
                          </span>
                        </div>

                        {/* Social Links / Action Bar - Shifted right so it aligns perfectly next to the avatar space */}
                        <div className="flex justify-end pt-4 gap-3 relative z-20">
                          {user.github && (
                            <button
                              onClick={(e) => openLink(e, user.github)}
                              className="p-2 bg-zinc-900 border border-zinc-800 rounded-full hover:bg-zinc-800 transition-colors"
                            >
                              <Github className="w-5 h-5 text-zinc-300" />
                            </button>
                          )}
                          {user.linkedin && (
                            <button
                              onClick={(e) => openLink(e, user.linkedin)}
                              className="p-2 bg-zinc-900 border border-zinc-800 rounded-full hover:bg-zinc-800 transition-colors"
                            >
                              <Linkedin className="w-5 h-5 text-zinc-300" />
                            </button>
                          )}
                          {user.portfolio && (
                            <button
                              onClick={(e) => openLink(e, user.portfolio)}
                              className="p-2 bg-zinc-900 border border-zinc-800 rounded-full hover:bg-zinc-800 transition-colors"
                            >
                              <Globe className="w-5 h-5 text-zinc-300" />
                            </button>
                          )}
                          {user.resume && (
                            <button
                              onClick={(e) => openLink(e, user.resume)}
                              className="p-2 bg-zinc-900 border border-zinc-800 rounded-full hover:bg-zinc-800 transition-colors"
                            >
                              <Code2 className="w-5 h-5 text-zinc-300" />
                            </button>
                          )}
                        </div>

                        {/* Main Info */}
                        <div className="mt-4 space-y-1">
                          <DialogTitle className="text-3xl font-black tracking-tight flex items-center gap-2">
                            {user.name}
                          </DialogTitle>
                          <div className="flex flex-col gap-1 text-zinc-400 text-sm font-medium">
                            <div className="flex items-center gap-2">
                              <GraduationCap className="w-4 h-4 text-indigo-400" />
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
                        <div className="flex flex-wrap gap-2 mt-5 pb-4 border-b border-zinc-800/50">
                          <Badge
                            variant="outline"
                            className="border-white/10 bg-zinc-900 text-white/80 uppercase"
                          >
                            {user.role}
                          </Badge>
                          <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30">
                            {user.mode} Mode
                          </Badge>
                          <Badge
                            className={`border ${
                              (user.karmaScore ?? 100) >= 90
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                : (user.karmaScore ?? 100) >= 70
                                  ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                                  : "bg-red-500/20 text-red-300 border-red-500/30"
                            }`}
                          >
                            ⚡ {user.karmaScore ?? 100} Karma
                          </Badge>
                          {user.stats && (
                            <Badge
                              variant="outline"
                              className="border-white/10 bg-zinc-900 text-white/80"
                            >
                              <Activity className="w-3 h-3 mr-1 text-emerald-400" />
                              {user.stats.activityLevel} Activity
                            </Badge>
                          )}
                        </div>

                        {/* About / Bio Section */}
                        <div className="mt-6 bg-white/5 rounded-xl p-5 border border-white/5 backdrop-blur-sm shadow-inner">
                          <div className="flex items-center gap-2 mb-3">
                            <UserIcon className="w-4 h-4 text-zinc-400" />
                            <h4 className="font-bold text-zinc-200">
                              About {user.name.split(" ")[0]}
                            </h4>
                          </div>
                          <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                            {user.bio ||
                              "This user prefers to let their code do the talking. 🚀"}
                          </p>
                        </div>

                        {/* Tech Stack */}
                        <div className="mt-8">
                          <div className="flex items-center gap-2 mb-4">
                            <Code2 className="w-4 h-4 text-zinc-400" />
                            <h4 className="font-bold text-zinc-200">
                              Tech Stack
                            </h4>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            {user.techStack.map((t) => (
                              <Badge
                                key={t}
                                variant="secondary"
                                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors"
                              >
                                {t}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {user.complementSkills && user.complementSkills.length > 0 && (
                          <div className="mt-6 p-4 rounded-xl bg-primary/10 border border-primary/20">
                            <p className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                              Why You Match ({user.squadScore}% Squad Fit)
                            </p>
                            <p className="text-xs text-zinc-300 mb-2">
                              Adds complementary skills missing from your stack:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {user.complementSkills.map((s) => (
                                <Badge
                                  key={s}
                                  className="bg-primary/20 text-primary-foreground border-primary/30 text-[11px]"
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
                <h2 className="text-3xl font-black text-white tracking-tight flex items-center justify-center gap-2">
                  {user.name}
                  <Info className="w-4 h-4 text-zinc-500 hover:text-white transition-colors cursor-pointer" />
                </h2>
                <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-sm mt-1 font-medium">
                  <GraduationCap className="w-4 h-4 text-indigo-400" />
                  <span>{user.college}</span>
                </div>
              </div>
            </div>

            {/* Footer Area */}
            <div className="mt-auto space-y-3 w-full">
              {user.complementSkills && user.complementSkills.length > 0 && (
                <div className="text-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/15 border border-primary/30 text-[10px] font-medium text-primary-foreground">
                    Fills gap: {user.complementSkills.slice(0, 2).join(", ")}
                  </span>
                </div>
              )}
              <div className="flex flex-wrap justify-center gap-1.5">
                {user.techStack.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-md bg-white/5 border border-white/5 text-[11px] font-semibold text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
                {user.techStack.length > 3 && (
                  <span className="px-2 py-1 text-[10px] text-zinc-500">
                    +{user.techStack.length - 3}
                  </span>
                )}
              </div>

              <div className="bg-white/5 rounded-xl p-3 border border-white/5 backdrop-blur-sm">
                <p className="text-xs text-zinc-300 text-center italic line-clamp-2">
                  "{user.bio || "No bio provided"}"
                </p>
              </div>

              {/* CRITICAL FIX: Explicit button triggers for social links */}
              <div className="flex justify-center gap-6 pt-2 pb-1 relative z-[100]">
                {user.github && (
                  <button
                    type="button"
                    onClick={(e) => openLink(e, user.github)}
                    className="hover:scale-110 transition-transform cursor-pointer outline-none"
                  >
                    <Github className="w-5 h-5 text-zinc-500 hover:text-white" />
                  </button>
                )}
                {user.linkedin && (
                  <button
                    type="button"
                    onClick={(e) => openLink(e, user.linkedin)}
                    className="hover:scale-110 transition-transform cursor-pointer outline-none"
                  >
                    <Linkedin className="w-5 h-5 text-zinc-500 hover:text-blue-400" />
                  </button>
                )}
                {user.portfolio && (
                  <button
                    type="button"
                    onClick={(e) => openLink(e, user.portfolio)}
                    className="hover:scale-110 transition-transform cursor-pointer outline-none"
                  >
                    <Globe className="w-5 h-5 text-zinc-500 hover:text-emerald-400" />
                  </button>
                )}
                {user.resume && (
                  <button
                    type="button"
                    onClick={(e) => openLink(e, user.resume)}
                    className="hover:scale-110 transition-transform cursor-pointer outline-none"
                  >
                    <Code2 className="w-5 h-5 text-zinc-500 hover:text-orange-400" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  },
);

SwipeCard.displayName = "SwipeCard";
export default SwipeCard;

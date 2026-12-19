import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Sparkles,
  Rocket,
  Clock,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  MapPin,
  IndianRupee,
  Code2,
  Cpu,
  Palette,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";

const APPLY_STEPS = [
  {
    num: "01",
    title: "Find your role",
    desc: "Search by role, skill, or department and filter by location and job type to find openings that match your strengths.",
  },
  {
    num: "02",
    title: "Apply in minutes",
    desc: "Open the role, read what the team is looking for, and send your application. No long forms or account setup required.",
  },
  {
    num: "03",
    title: "Show what you can do",
    desc: "Some roles include a short assessment or an online interview you can take right from your browser, on your schedule.",
  },
  {
    num: "04",
    title: "Track every step",
    desc: "Stay informed at every stage of the review process with clear updates—no chasing recruiters or guessing where you stand.",
  },
];

const HIGHLIGHTS = [
  { icon: Rocket, label: "High-impact engineering & product teams" },
  { icon: Clock, label: "Fast, transparent application review" },
  { icon: ShieldCheck, label: "Skill-first hiring powered by QuickRuit" },
];

interface GitTogetherJob {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  salary: string;
  experience: string;
  icon: typeof Code2;
  tags: string[];
  summary: string;
}

const GITTOGETHER_JOBS: GitTogetherJob[] = [
  {
    id: "gt-fe-01",
    title: "Senior Frontend Engineer (React & TypeScript)",
    department: "Engineering",
    location: "Remote • India",
    type: "Full-time",
    salary: "₹18L – ₹28L",
    experience: "3+ yrs",
    icon: Code2,
    tags: ["React 18", "TypeScript", "Tailwind CSS", "Framer Motion"],
    summary:
      "Own GitTogether's squad matching interface, real-time hackathon lobby, and collaborative workspace UI with sub-100ms interactions.",
  },
  {
    id: "gt-ai-02",
    title: "AI / ML Engineer — Squad Matching",
    department: "AI & Data",
    location: "Hybrid • Bengaluru",
    type: "Full-time",
    salary: "₹22L – ₹34L",
    experience: "2–5 yrs",
    icon: Cpu,
    tags: ["Python", "Embeddings", "LLM Agents", "Vector Search"],
    summary:
      "Design skill-graph compatibility models and AI Idea Forge pipelines that pair developers with complementary hackathon teammates.",
  },
  {
    id: "gt-des-03",
    title: "Product Designer (Design Systems)",
    department: "Design",
    location: "Remote • India",
    type: "Full-time",
    salary: "₹14L – ₹22L",
    experience: "2+ yrs",
    icon: Palette,
    tags: ["Figma", "Design Tokens", "Prototyping", "UX Research"],
    summary:
      "Shape GitTogether's visual language across web and mobile—crafting clean, high-trust flows for team formation and contracts.",
  },
];

const Careers = () => {
  const widgetContainerRef = useRef<HTMLDivElement | null>(null);
  const [selectedJob, setSelectedJob] = useState<GitTogetherJob | null>(null);
  const [appliedJobIds, setAppliedJobIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const container = widgetContainerRef.current;
    if (!container) return;

    // Clear any stale widget markup before mounting (prevents duplicates in StrictMode)
    container.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://quickruit.in/widget.js";
    script.setAttribute("data-company-slug", "quickruitt");
    script.async = true;

    container.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      container.innerHTML = "";
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#fbfaff] dark:bg-background text-foreground relative overflow-x-hidden selection:bg-primary/25">
      {/* Soft White & Purple Ambient Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[620px] h-[620px] rounded-full bg-purple-300/25 dark:bg-primary/15 blur-[120px]" />
        <div className="absolute top-[28%] -right-28 w-[540px] h-[540px] rounded-full bg-indigo-200/30 dark:bg-purple-500/15 blur-[120px]" />
        <div className="absolute -bottom-32 left-1/3 w-[500px] h-[500px] rounded-full bg-fuchsia-200/20 dark:bg-indigo-500/10 blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar
          rightSlot={
            <Link to="/auth" className="hidden md:block">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="bg-primary text-primary-foreground px-5 py-2 rounded-full text-xs font-bold shadow-md shadow-primary/25 hover:opacity-90 transition-all"
              >
                Get Started
              </motion.button>
            </Link>
          }
        />

        <main className="flex-1 pt-28 pb-20 px-4">
          {/* Hero Section */}
          <section className="container mx-auto max-w-5xl text-center">
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100/80 dark:bg-primary/15 border border-purple-200/80 dark:border-primary/30 text-primary text-xs font-semibold tracking-wide uppercase mb-6"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Careers at GitTogether</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.08]"
            >
              Build the future of{" "}
              <span className="bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
                developer teams
              </span>{" "}
              with us.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-5 max-w-2xl mx-auto text-base sm:text-lg text-muted-foreground leading-relaxed"
            >
              Explore open roles across engineering, design, and product. Apply in
              minutes with a streamlined, skill-first hiring experience.
            </motion.p>

            {/* Highlights row */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-5"
            >
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/90 dark:bg-card/80 border border-purple-200/70 dark:border-border shadow-sm text-xs sm:text-sm font-medium text-foreground"
                >
                  <Icon className="w-4 h-4 text-primary shrink-0" />
                  <span>{label}</span>
                </div>
              ))}
            </motion.div>
          </section>

          {/* GitTogether Native Job Posts */}
          <section
            aria-label="GitTogether Core Openings"
            className="container mx-auto max-w-5xl mt-14"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  GitTogether Team
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground mt-1">
                  Featured Openings at GitTogether
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100/90 dark:bg-primary/20 text-primary text-xs font-semibold border border-purple-200/70 dark:border-primary/30">
                {GITTOGETHER_JOBS.length} Open Roles
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {GITTOGETHER_JOBS.map((job, idx) => {
                const Icon = job.icon;
                const isApplied = Boolean(appliedJobIds[job.id]);
                return (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15 + idx * 0.06 }}
                    className="group rounded-2xl bg-white/95 dark:bg-card/90 border border-purple-200/80 dark:border-border p-6 shadow-sm hover:shadow-[0_18px_40px_-20px_rgba(124,58,237,0.28)] hover:border-purple-300 dark:hover:border-primary/50 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-primary/15 text-primary text-xs font-semibold">
                          <Icon className="w-3.5 h-3.5" />
                          {job.department}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {job.experience}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-foreground leading-snug group-hover:text-primary transition-colors">
                        {job.title}
                      </h3>

                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                        {job.summary}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {job.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full bg-purple-50/90 dark:bg-secondary text-purple-800 dark:text-secondary-foreground text-[11px] font-medium border border-purple-100 dark:border-border"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-purple-100 dark:border-border">
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-primary" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-semibold text-foreground">
                          <IndianRupee className="w-3 h-3 text-primary" />
                          {job.salary.replace("₹", "")}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedJob(job)}
                        className="w-full py-2.5 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 shadow-sm shadow-primary/20"
                      >
                        {isApplied ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Interest Recorded
                          </>
                        ) : (
                          <>
                            View & Apply
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* Embedded QuickRuit Careers Widget (Separate Section) */}
          <section
            id="quickruit-live-portal"
            aria-label="QuickRuit Embedded Hiring Portal"
            className="container mx-auto max-w-5xl mt-16"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  Embedded Hiring Portal
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground mt-1">
                  Live Roles via QuickRuit Widget
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100/90 dark:bg-primary/20 text-primary text-xs font-semibold border border-purple-200/70 dark:border-primary/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Powered by QuickRuit
              </span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="rounded-3xl bg-white/95 dark:bg-card/95 border border-purple-200/80 dark:border-border shadow-[0_24px_64px_-24px_rgba(124,58,237,0.2)] overflow-hidden"
            >
              <div className="px-6 py-4 sm:px-8 border-b border-purple-100 dark:border-border bg-gradient-to-r from-purple-50/90 via-white to-indigo-50/60 dark:from-primary/10 dark:via-card dark:to-purple-950/20 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  External career board embedded seamlessly using QuickRuit&apos;s drop-in widget.
                </p>
                <span className="text-[11px] font-mono text-primary/80 bg-purple-100/70 dark:bg-primary/15 px-2.5 py-1 rounded-md">
                  quickruit-careers-widget
                </span>
              </div>

              <div className="p-4 sm:p-8 bg-white dark:bg-card">
                <div
                  id="quickruit-careers-widget"
                  ref={widgetContainerRef}
                  className="min-h-[240px] w-full"
                />
              </div>
            </motion.div>
          </section>

          {/* How Applying Works */}
          <section className="container mx-auto max-w-5xl mt-20">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                How applying works
              </p>
              <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Simple for you,{" "}
                <span className="text-primary">from start to offer.</span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                Every role runs on QuickRuit so you always know what comes next—fair
                skill evaluation and zero guesswork.
              </p>
            </div>

            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {APPLY_STEPS.map((step, idx) => (
                <motion.li
                  key={step.num}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="rounded-2xl bg-white/90 dark:bg-card/85 border border-purple-200/75 dark:border-border p-6 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-primary/40 transition-all"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-purple-100 dark:bg-primary/20 text-primary text-xs font-extrabold tracking-wider">
                    {step.num}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {step.desc}
                  </p>
                </motion.li>
              ))}
            </ol>
          </section>

          {/* Bottom CTA */}
          <section className="container mx-auto max-w-4xl mt-20">
            <div className="relative rounded-[2rem] overflow-hidden border border-purple-200/80 dark:border-white/10 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-700 via-violet-700 to-indigo-800" />
              <div className="absolute -top-24 -right-24 w-72 h-72 bg-fuchsia-400/25 rounded-full blur-[70px] pointer-events-none" />
              <div className="relative z-10 p-8 sm:p-12 text-center">
                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Looking to build a hackathon squad too?
                </h2>
                <p className="mt-3 text-purple-100/90 max-w-xl mx-auto text-sm sm:text-base">
                  Match with complementary builders, ship projects faster, and win
                  together on GitTogether.
                </p>
                <Link
                  to="/auth"
                  className="mt-7 inline-flex items-center gap-2 bg-white text-purple-900 px-7 py-3 rounded-full text-sm font-bold shadow-lg hover:bg-purple-50 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  Explore GitTogether
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="relative py-6 px-4 border-t border-purple-200/60 dark:border-white/10 bg-white/70 dark:bg-black/40 backdrop-blur-lg">
          <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4 max-w-5xl">
            <div className="flex items-center gap-3">
              <img
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='22' fill='%23222222'/%3E%3Ccircle cx='35' cy='40' r='12' fill='%23FF6B6B'/%3E%3Crect x='28' y='55' width='14' height='28' rx='7' fill='%23FF6B6B'/%3E%3Ccircle cx='65' cy='40' r='12' fill='%2342C2FF'/%3E%3Crect x='58' y='55' width='14' height='28' rx='7' fill='%2342C2FF'/%3E%3Cpath d='M35 65 Q50 50 65 65' stroke='%2300FF88' stroke-width='4' stroke-linecap='round' fill='none'/%3E%3Ccircle cx='50' cy='52' r='3' fill='%2300FF88'/%3E%3C/svg%3E"
                alt="GitTogether Logo"
                className="w-7 h-7 rounded-lg"
              />
              <span className="font-bold text-base tracking-tight">
                GitTogether
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              © 2026 GitTogether. All rights reserved.
            </p>
          </div>
        </footer>
      </div>

      {/* Role Quick-Preview Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-card border border-purple-200 dark:border-border p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedJob(null)}
              aria-label="Close role details"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-primary/20 text-primary text-xs font-semibold">
              {selectedJob.department} • {selectedJob.type}
            </span>

            <h3 className="mt-3 text-xl sm:text-2xl font-extrabold text-foreground">
              {selectedJob.title}
            </h3>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                {selectedJob.location}
              </span>
              <span className="font-semibold text-foreground">
                {selectedJob.salary}
              </span>
              <span>Exp: {selectedJob.experience}</span>
            </div>

            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              {selectedJob.summary}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {selectedJob.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full bg-purple-50 dark:bg-secondary text-purple-800 dark:text-secondary-foreground text-xs font-medium border border-purple-100 dark:border-border"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  setAppliedJobIds((prev) => ({
                    ...prev,
                    [selectedJob.id]: true,
                  }));
                  setSelectedJob(null);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity"
              >
                {appliedJobIds[selectedJob.id]
                  ? "Interest Already Recorded"
                  : "Quick Express Interest"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedJob(null);
                  document
                    .getElementById("quickruit-live-portal")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex-1 py-2.5 px-4 rounded-xl border border-purple-200 dark:border-border bg-purple-50/70 dark:bg-secondary text-foreground text-xs font-bold hover:bg-purple-100/70 dark:hover:bg-secondary/80 transition-colors"
              >
                Open QuickRuit Portal ↓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Careers;

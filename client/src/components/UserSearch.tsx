import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Code,
  CornerDownLeft,
  GraduationCap,
  Trophy,
  Lightbulb,
  Radar,
  BarChart3,
} from "lucide-react";

interface SearchUser {
  id: string;
  name: string;
  role: string;
  college?: string;
  mode?: string;
  devScore?: number;
  karmaScore?: number;
  squadScore?: number;
  avatarGradient?: string;
  techStack: string[];
}

interface UserSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: SearchUser[];
  onSelectUser: (userId: string) => void;
}

const QUICK_FILTERS = ["All", "Top Dev Score", "Frontend", "Backend", "FullStack", "AI/ML", "Design"];

export function UserSearch({
  open,
  onOpenChange,
  users,
  onSelectUser,
}: UserSearchProps) {
  const navigate = useNavigate();
  const [selectedFilter, setSelectedFilter] = useState("All");

  const visibleUsers = useMemo(() => {
    let list = [...users];
    if (selectedFilter === "Top Dev Score") {
      list.sort((a, b) => (b.devScore ?? 0) - (a.devScore ?? 0));
    } else if (selectedFilter !== "All") {
      list = list.filter((u) =>
        (u.role || "").toLowerCase().includes(selectedFilter.toLowerCase())
      );
    }
    return list;
  }, [users, selectedFilter]);

  const go = (path: string) => {
    onOpenChange(false);
    navigate(path);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 overflow-hidden shadow-2xl sm:max-w-3xl top-[14%] translate-y-0 border-purple-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <DialogHeader className="sr-only">
          <DialogTitle>Search Developers & Commands</DialogTitle>
          <DialogDescription>
            Search developers by name, college, role, skills, or jump to tools
          </DialogDescription>
        </DialogHeader>

        <Command className="w-full bg-white dark:bg-zinc-950 h-[530px] flex flex-col">
          {/* 1. Clean Single-Icon Search Input */}
          <CommandInput
            placeholder="Search by name, college (DTU, VIT), role, or skill (React, AI)..."
            className="h-14 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500"
          />

          {/* 2. Quick Filter Chips */}
          <div className="flex items-center gap-1.5 px-3 py-2 border-b border-purple-100 dark:border-zinc-800 overflow-x-auto bg-purple-50/40 dark:bg-zinc-900/50">
            {QUICK_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFilter(f)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap border transition-colors ${
                  selectedFilter === f
                    ? "bg-primary text-white border-primary"
                    : "bg-white dark:bg-white/5 text-slate-600 dark:text-zinc-300 border-purple-200 dark:border-white/10 hover:bg-purple-50 dark:hover:bg-white/10"
                }`}
              >
                {f === "Top Dev Score" ? "🏆 Top Dev Score" : f}
              </button>
            ))}
          </div>

          {/* 3. Scrollable Results List */}
          <CommandList className="flex-1 overflow-y-auto max-h-full p-2 bg-white dark:bg-zinc-950">
            <CommandEmpty className="py-10 text-center text-slate-500 dark:text-zinc-400">
              <p className="text-base font-semibold text-slate-700 dark:text-zinc-200">
                No matching developers found.
              </p>
              <p className="text-xs mt-1">
                Try searching "React", "Python", "DTU", or switch the filter above.
              </p>
            </CommandEmpty>

            <CommandGroup
              heading={`Developers (${visibleUsers.length})`}
              className="text-slate-500 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-purple-600 dark:[&_[cmdk-group-heading]]:text-zinc-400"
            >
              {visibleUsers.map((user) => (
                <CommandItem
                  key={user.id}
                  value={`${user.name} ${user.role} ${user.college || ""} ${user.mode || ""} ${user.techStack.join(" ")}`}
                  onSelect={() => {
                    onSelectUser(user.id);
                    onOpenChange(false);
                  }}
                  className="cursor-pointer flex items-center gap-3.5 p-3 rounded-xl mb-1.5 aria-selected:bg-purple-50 dark:aria-selected:bg-zinc-900 data-[selected='true']:bg-purple-50 dark:data-[selected='true']:bg-zinc-900 transition-colors group"
                >
                  {/* Gradient Initial Avatar */}
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-bold text-sm shadow-sm"
                    style={{
                      background:
                        user.avatarGradient ||
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    }}
                  >
                    {(user.name?.[0] || "H").toUpperCase()}
                  </div>

                  {/* Developer Details */}
                  <div className="flex flex-col flex-1 min-w-0 gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 group-data-[selected='true']:text-purple-950 dark:group-data-[selected='true']:text-white">
                        {user.name}
                      </span>

                      <span className="text-[10px] uppercase tracking-wider font-bold text-purple-700 dark:text-emerald-400 bg-purple-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-purple-200 dark:border-emerald-800/70">
                        {user.role}
                      </span>

                      {(user.devScore ?? 0) > 0 && (
                        <span className="text-[10px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-500/30">
                          💻 {user.devScore} Dev
                        </span>
                      )}

                      {typeof user.squadScore === "number" && (
                        <span className="text-[10px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                          ⚡ {user.squadScore}% Fit
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {user.college && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400 mr-1">
                          <GraduationCap className="w-3 h-3 text-primary" />
                          {user.college}
                        </span>
                      )}
                      <Code className="w-3 h-3 text-slate-400 dark:text-zinc-500" />
                      {user.techStack.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] text-purple-800 dark:text-zinc-300 font-medium bg-purple-50 dark:bg-zinc-900 px-1.5 py-0.5 rounded border border-purple-200 dark:border-zinc-800"
                        >
                          {skill}
                        </span>
                      ))}
                      {user.techStack.length > 4 && (
                        <span className="text-[11px] text-slate-500 dark:text-zinc-500">
                          +{user.techStack.length - 4}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5 text-purple-600 dark:text-primary opacity-0 group-data-[selected='true']:opacity-100 transition-opacity shrink-0">
                    <span className="text-xs font-medium">View Card</span>
                    <CornerDownLeft className="h-3 w-3" />
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator className="my-2 border-purple-100 dark:border-zinc-800" />

            <CommandGroup
              heading="Quick Actions"
              className="text-slate-500 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-purple-600 dark:[&_[cmdk-group-heading]]:text-zinc-400"
            >
              <CommandItem
                value="sort top dev score leaderboard"
                onSelect={() => setSelectedFilter("Top Dev Score")}
                className="py-2.5 cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-zinc-900 rounded-lg"
              >
                <Trophy className="mr-2.5 h-4 w-4 text-amber-500" />
                <span className="text-slate-700 dark:text-zinc-200">
                  Sort by Top GitHub Dev Score
                </span>
              </CommandItem>
              <CommandItem
                value="open idea forge ai project generator"
                onSelect={() => go("/dashboard/ideas")}
                className="py-2.5 cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-zinc-900 rounded-lg"
              >
                <Lightbulb className="mr-2.5 h-4 w-4 text-purple-500" />
                <span className="text-slate-700 dark:text-zinc-200">
                  Open Idea Forge (AI Blueprints)
                </span>
              </CommandItem>
              <CommandItem
                value="open hackathon radar events"
                onSelect={() => go("/dashboard/hackathons")}
                className="py-2.5 cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-zinc-900 rounded-lg"
              >
                <Radar className="mr-2.5 h-4 w-4 text-cyan-500" />
                <span className="text-slate-700 dark:text-zinc-200">
                  Scan Live Hackathons
                </span>
              </CommandItem>
              <CommandItem
                value="open team balance skill coverage"
                onSelect={() => go("/dashboard/team-analysis")}
                className="py-2.5 cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-zinc-900 rounded-lg"
              >
                <BarChart3 className="mr-2.5 h-4 w-4 text-emerald-500" />
                <span className="text-slate-700 dark:text-zinc-200">
                  View Team Balance & Skill Gaps
                </span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

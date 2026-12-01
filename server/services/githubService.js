const axios = require("axios");

const RESERVED_PATHS = new Set([
  "signup",
  "login",
  "join",
  "settings",
  "explore",
  "topics",
  "features",
  "marketplace",
  "pricing",
  "orgs",
  "about",
  "search",
]);

function parseGitHubUsername(input) {
  if (!input) return null;
  const raw = String(input).trim().replace(/^@/, "");
  if (!raw) return null;

  // Match plain username or URL like https://github.com/username/repo?tab=repositories
  const urlMatch = raw.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?)/i);
  const candidate = urlMatch
    ? urlMatch[1]
    : /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(raw)
      ? raw
      : null;

  if (!candidate || RESERVED_PATHS.has(candidate.toLowerCase())) {
    return null;
  }
  return candidate;
}

function computeDevScore({
  publicRepos,
  totalStars,
  followers,
  totalCommits,
  activeDays,
  topLanguages,
}) {
  const repoPts = Math.min(25, publicRepos * 2);
  const commitPts = Math.min(30, Math.round(totalCommits / 10));
  const activePts = Math.min(20, Math.round(activeDays / 4));
  const impactPts = Math.min(15, totalStars * 2 + followers);
  const langPts = Math.min(10, Math.round((topLanguages?.length || 0) * 2.5));

  const total = Math.round(repoPts + commitPts + activePts + impactPts + langPts);
  return Math.max(15, Math.min(100, total));
}

async function fetchContributionsStats(username) {
  try {
    const res = await axios.get(`https://github.com/users/${username}/contributions`, {
      timeout: 4500,
      headers: {
        "User-Agent": "GitTogether-Analyzer/1.0",
        Accept: "text/html",
      },
    });
    const html = String(res.data || "");

    // Match total yearly contributions from heading if present (e.g. "248 contributions in the last year")
    let headingTotal = 0;
    const headingMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
    if (headingMatch) {
      headingTotal = parseInt(headingMatch[1].replace(/,/g, ""), 10) || 0;
    }

    // Count active days from contribution calendar cells (data-date + data-level > 0)
    let activeDays = 0;
    let tooltipSum = 0;

    const cellMatches = html.matchAll(/<td[^>]*data-date="[^"]+"[^>]*>/gi);
    for (const m of cellMatches) {
      const tag = m[0];
      const levelMatch = tag.match(/data-level="(\d+)"/i);
      const level = levelMatch ? parseInt(levelMatch[1], 10) : 0;
      if (level > 0) activeDays++;
    }

    const tooltipMatches = html.matchAll(/(\d+)\s+contributions?\s+on\s+/gi);
    for (const m of tooltipMatches) {
      tooltipSum += parseInt(m[1], 10) || 0;
    }

    const totalCommits = headingTotal || tooltipSum || activeDays * 2;
    return { activeDays, totalCommits };
  } catch {
    return { activeDays: 0, totalCommits: 0 };
  }
}

async function analyzeGitHubProfile(githubInput) {
  const username = parseGitHubUsername(githubInput);
  if (!username) {
    return {
      valid: false,
      message: "Please enter a valid GitHub username or profile URL.",
    };
  }

  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "GitTogether-Analyzer/1.0",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const [userRes, reposRes, contrib] = await Promise.allSettled([
      axios.get(`https://api.github.com/users/${username}`, { headers, timeout: 4500 }),
      axios.get(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`, {
        headers,
        timeout: 4500,
      }),
      fetchContributionsStats(username),
    ]);

    if (userRes.status === "rejected" && userRes.reason?.response?.status === 404) {
      return {
        valid: false,
        message: `GitHub user "@${username}" was not found. Create an account on github.com/signup to get your Dev Score.`,
      };
    }

    const userData = userRes.status === "fulfilled" ? userRes.value.data : {};
    const reposData =
      reposRes.status === "fulfilled" && Array.isArray(reposRes.value.data)
        ? reposRes.value.data
        : [];
    const contribData =
      contrib.status === "fulfilled" ? contrib.value : { activeDays: 0, totalCommits: 0 };

    // Aggregate stars & top languages
    let totalStars = 0;
    const langCounts = new Map();
    for (const repo of reposData) {
      totalStars += repo.stargazers_count || 0;
      if (repo.language) {
        langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + 1);
      }
    }

    const topLanguages = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([lang]) => lang);

    const publicRepos = userData.public_repos ?? reposData.length ?? 0;
    const followers = userData.followers ?? 0;
    const activeDays = contribData.activeDays || 0;
    const totalCommits = contribData.totalCommits || 0;

    const devScore = computeDevScore({
      publicRepos,
      totalStars,
      followers,
      totalCommits,
      activeDays,
      topLanguages,
    });

    const activityLevel =
      activeDays >= 45 || totalCommits >= 150
        ? "High"
        : activeDays >= 10 || totalCommits >= 25 || publicRepos >= 3
          ? "Medium"
          : "Low";

    return {
      valid: true,
      username: userData.login || username,
      profileUrl: userData.html_url || `https://github.com/${username}`,
      avatarUrl: userData.avatar_url || "",
      name: userData.name || "",
      bio: userData.bio || "",
      publicRepos,
      totalStars,
      followers,
      totalCommits,
      activeDays,
      topLanguages,
      devScore,
      activityLevel,
    };
  } catch {
    return {
      valid: true,
      username,
      profileUrl: `https://github.com/${username}`,
      avatarUrl: "",
      name: "",
      bio: "",
      publicRepos: 0,
      totalStars: 0,
      followers: 0,
      totalCommits: 0,
      activeDays: 0,
      topLanguages: [],
      devScore: 25,
      activityLevel: "Low",
    };
  }
}

module.exports = { parseGitHubUsername, analyzeGitHubProfile };

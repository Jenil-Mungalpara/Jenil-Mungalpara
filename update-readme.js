const fs = require('fs');
const https = require('https');
const { generateAllSvgs } = require('./scripts/generate-svgs');

const GITHUB_USER = 'Jenil-Mungalpara';
const CF_HANDLE = 'Jenil_Mungalpara';
const LC_USERNAME = 'Jenil_Mungalpara';

// Verified baseline values from latest resume (used as safe fallbacks)
const FALLBACK = {
  github: {
    publicRepos: 20,
    followers: 0,
    repos: [],
  },
  codeforces: {
    rating: 1466,
    maxRating: 1466,
    rank: 'Specialist',
    solvedLabel: '1000+',
  },
  leetcode: {
    rating: 1876,
    maxRating: 1876,
    badge: 'Knight',
    solvedLabel: '400+',
  },
};

function requestJson(options, body = null, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (err) {
            reject(new Error(`Invalid JSON response: ${err.message}`));
          }
        } else {
          reject(new Error(`HTTP ${res.statusCode} for ${options.hostname}${options.path}`));
        }
      });
    });

    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`Timeout after ${timeoutMs}ms`));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function githubHeaders() {
  const headers = {
    'User-Agent': 'Jenil-Profile-README-Bot/2.0',
    Accept: 'application/vnd.github+json',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchGitHub() {
  try {
    const [profile, repos] = await Promise.all([
      requestJson({
        hostname: 'api.github.com',
        path: `/users/${GITHUB_USER}`,
        method: 'GET',
        headers: githubHeaders(),
      }),
      requestJson({
        hostname: 'api.github.com',
        path: `/users/${GITHUB_USER}/repos?sort=updated&per_page=6&type=owner`,
        method: 'GET',
        headers: githubHeaders(),
      }),
    ]);

    return {
      publicRepos: profile.public_repos ?? FALLBACK.github.publicRepos,
      followers: profile.followers ?? FALLBACK.github.followers,
      repos: Array.isArray(repos)
        ? repos.filter((r) => !r.fork).slice(0, 5)
        : [],
    };
  } catch (err) {
    console.warn(`[GitHub] Falling back to defaults: ${err.message}`);
    return FALLBACK.github;
  }
}

async function fetchCodeforces() {
  try {
    const res = await requestJson({
      hostname: 'codeforces.com',
      path: `/api/user.info?handles=${encodeURIComponent(CF_HANDLE)}`,
      method: 'GET',
      headers: { 'User-Agent': 'Jenil-Profile-README-Bot/2.0' },
    });

    const user = res?.result?.[0];
    if (!user) throw new Error('Empty Codeforces user payload');

    return {
      rating: user.rating ?? FALLBACK.codeforces.rating,
      maxRating: Math.max(user.maxRating ?? 0, FALLBACK.codeforces.maxRating),
      rank: user.maxRank || user.rank || FALLBACK.codeforces.rank,
      solvedLabel: FALLBACK.codeforces.solvedLabel,
    };
  } catch (err) {
    console.warn(`[Codeforces] Falling back to resume baseline: ${err.message}`);
    return FALLBACK.codeforces;
  }
}

async function fetchLeetCode() {
  try {
    const payload = JSON.stringify({
      query: `
        query userProfile($username: String!) {
          matchedUser(username: $username) {
            submitStatsGlobal {
              acSubmissionNum {
                difficulty
                count
              }
            }
          }
          userContestRanking(username: $username) {
            rating
            badge {
              name
            }
          }
        }
      `,
      variables: { username: LC_USERNAME },
    });

    const res = await requestJson(
      {
        hostname: 'leetcode.com',
        path: '/graphql',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          'User-Agent': 'Jenil-Profile-README-Bot/2.0',
        },
      },
      payload
    );

    const allSolved = res?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum?.find(
      (item) => item.difficulty === 'All'
    )?.count;
    const contest = res?.data?.userContestRanking;
    const liveRating = contest?.rating ? Math.round(contest.rating) : FALLBACK.leetcode.rating;

    return {
      rating: liveRating,
      maxRating: Math.max(liveRating, FALLBACK.leetcode.maxRating),
      badge: contest?.badge?.name || FALLBACK.leetcode.badge,
      solvedLabel: allSolved && allSolved >= 400 ? `${allSolved}` : FALLBACK.leetcode.solvedLabel,
    };
  } catch (err) {
    console.warn(`[LeetCode] Falling back to resume baseline: ${err.message}`);
    return FALLBACK.leetcode;
  }
}

function replaceSection(content, startMarker, endMarker, replacement) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Markers not found or out of order: ${startMarker} / ${endMarker}`);
  }
  return (
    content.slice(0, startIdx + startMarker.length) +
    '\n' +
    replacement.trimEnd() +
    '\n' +
    content.slice(endIdx)
  );
}

function buildActivityMarkdown(repos) {
  if (!repos || repos.length === 0) {
    return [
      '| Repository | Description | Language |',
      '|---|---|---|',
      '| [Jenil-Mungalpara](https://github.com/Jenil-Mungalpara/Jenil-Mungalpara) | Dynamic GitHub profile README powered by CI/CD & CSS-animated SVGs | JavaScript |',
    ].join('\n');
  }

  const rows = repos.map((repo) => {
    const name = repo.name;
    const url = repo.html_url;
    const desc = (repo.description || 'Active repository').replace(/\|/g, '\\|');
    const lang = repo.language || '—';
    const stars = repo.stargazers_count > 0 ? ` ⭐ ${repo.stargazers_count}` : '';
    return `| [**${name}**](${url})${stars} | ${desc} | \`${lang}\` |`;
  });

  return ['| Repository | Description | Language |', '|---|---|---|', ...rows].join('\n');
}

function buildCpSummaryMarkdown(cf, lc) {
  const cfRank = String(cf.rank || 'Specialist')
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  return [
    `- ⚡ **Codeforces ${cfRank}** (Max Rating: **${cf.maxRating}**, Handle: \`${CF_HANDLE}\`) — Solved **${cf.solvedLabel}** problems; proficient in Greedy Algorithms, Math, and Dynamic Programming.`,
    `- 🧠 **LeetCode ${lc.badge}** (Max Rating: **${lc.maxRating}**, Handle: \`${LC_USERNAME}\`) — Solved **${lc.solvedLabel}** DSA problems involving graphs, DP, trees, strings, and arrays.`,
  ].join('\n');
}

async function main() {
  const [github, codeforces, leetcode] = await Promise.all([
    fetchGitHub(),
    fetchCodeforces(),
    fetchLeetCode(),
  ]);

  const updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  const data = { github, codeforces, leetcode, updatedAt };

  const generatedSvgs = generateAllSvgs(data);
  console.log(`Generated ${generatedSvgs.length} animated SVGs in assets/: ${generatedSvgs.join(', ')}`);

  let readme = fs.readFileSync('README.template.md', 'utf8');
  readme = replaceSection(
    readme,
    '<!-- LATEST_ACTIVITY_START -->',
    '<!-- LATEST_ACTIVITY_END -->',
    buildActivityMarkdown(github.repos)
  );
  readme = replaceSection(
    readme,
    '<!-- CP_SUMMARY_START -->',
    '<!-- CP_SUMMARY_END -->',
    buildCpSummaryMarkdown(codeforces, leetcode)
  );
  readme = replaceSection(
    readme,
    '<!-- LAST_UPDATED_START -->',
    '<!-- LAST_UPDATED_END -->',
    `<sub>🔄 Auto-updated by GitHub Actions on **${updatedAt}**</sub>`
  );

  fs.writeFileSync('README.md', readme, 'utf8');
  console.log('Successfully generated README.md');
}

main().catch((err) => {
  console.error('Failed to update README:', err);
  process.exit(1);
});

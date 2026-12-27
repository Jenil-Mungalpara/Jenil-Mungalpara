const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, '..', 'assets');

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function capitalize(str) {
  const s = String(str ?? '').trim();
  if (!s) return '';
  return s
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function buildHeroSvg(data) {
  const publicRepos = data.github?.publicRepos ?? 20;
  const cfRank = capitalize(data.codeforces?.rank || 'Specialist');
  const lcBadge = data.leetcode?.badge || 'Knight';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="240" viewBox="0 0 880 240" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="880" y2="240" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#090D1A" />
      <stop offset="50%" stop-color="#14102E" />
      <stop offset="100%" stop-color="#0B132B" />
    </linearGradient>
    <linearGradient id="borderGrad" x1="0" y1="0" x2="880" y2="240" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#7C3AED" />
      <stop offset="50%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#C084FC" />
    </linearGradient>
    <linearGradient id="titleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF">
        <animate attributeName="stop-color" values="#FFFFFF;#E9D5FF;#BAE6FD;#FFFFFF" dur="8s" repeatCount="indefinite" />
      </stop>
      <stop offset="50%" stop-color="#C4B5FD">
        <animate attributeName="stop-color" values="#C4B5FD;#7DD3FC;#F0ABFC;#C4B5FD" dur="8s" repeatCount="indefinite" />
      </stop>
      <stop offset="100%" stop-color="#38BDF8">
        <animate attributeName="stop-color" values="#38BDF8;#A78BFA;#FFFFFF;#38BDF8" dur="8s" repeatCount="indefinite" />
      </stop>
    </linearGradient>
    <radialGradient id="orb1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7C3AED" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#7C3AED" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="orb2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="orb3" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#E879F9" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#E879F9" stop-opacity="0" />
    </radialGradient>
    <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(167,139,250,0.08)" stroke-width="1" />
    </pattern>
    <clipPath id="cardClip">
      <rect x="2" y="2" width="876" height="236" rx="18" />
    </clipPath>
  </defs>
  <style>
    .title {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      font-size: 46px;
      font-weight: 800;
      letter-spacing: -0.8px;
    }
    .subtitle {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 14.5px;
      font-weight: 500;
      fill: #CBD5E1;
      letter-spacing: 0.3px;
    }
    .badge-text {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 11.5px;
      font-weight: 600;
      fill: #E2E8F0;
    }
    .status-text {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 11px;
      font-weight: 600;
      fill: #86EFAC;
    }
    .orb-a {
      animation: floatA 9s ease-in-out infinite;
    }
    .orb-b {
      animation: floatB 11s ease-in-out infinite;
    }
    .orb-c {
      animation: floatC 13s ease-in-out infinite;
    }
    .pulse-dot {
      animation: pulse 2s ease-in-out infinite;
    }
    .cursor {
      animation: blink 1.1s step-end infinite;
    }
    .grid-move {
      animation: drift 20s linear infinite;
    }
    @keyframes floatA {
      0%, 100% { transform: translate(0px, 0px); }
      50% { transform: translate(28px, -18px); }
    }
    @keyframes floatB {
      0%, 100% { transform: translate(0px, 0px); }
      50% { transform: translate(-24px, 20px); }
    }
    @keyframes floatC {
      0%, 100% { transform: translate(0px, 0px); }
      50% { transform: translate(18px, 14px); }
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0; }
    }
    @keyframes drift {
      0% { transform: translate(0px, 0px); }
      100% { transform: translate(36px, 36px); }
    }
  </style>

  <g clip-path="url(#cardClip)">
    <rect x="0" y="0" width="880" height="240" fill="url(#bg)" />
    <g class="grid-move">
      <rect x="-36" y="-36" width="952" height="312" fill="url(#grid)" />
    </g>
    <circle class="orb-a" cx="150" cy="60" r="170" fill="url(#orb1)" />
    <circle class="orb-b" cx="740" cy="180" r="190" fill="url(#orb2)" />
    <circle class="orb-c" cx="460" cy="20" r="140" fill="url(#orb3)" />
  </g>

  <rect x="1.5" y="1.5" width="877" height="237" rx="18" stroke="url(#borderGrad)" stroke-width="2" stroke-opacity="0.7" />

  <!-- Top status pill -->
  <rect x="330" y="28" width="220" height="26" rx="13" fill="rgba(16,185,129,0.12)" stroke="rgba(52,211,153,0.45)" stroke-width="1" />
  <circle class="pulse-dot" cx="348" cy="41" r="4" fill="#34D399" />
  <text x="448" y="45" text-anchor="middle" class="status-text">LIVE PROFILE  •  CI/CD POWERED</text>

  <!-- Name -->
  <text x="440" y="112" text-anchor="middle" class="title" fill="url(#titleGrad)">Jenil Mungalpara</text>

  <!-- Subtitle + cursor -->
  <text x="434" y="146" text-anchor="middle" class="subtitle">Full-Stack Developer  |  Competitive Programmer  |  AI Builder</text>
  <rect class="cursor" x="703" y="133" width="8" height="16" rx="2" fill="#A78BFA" />

  <!-- Pills row -->
  <g transform="translate(0, 174)">
    <rect x="92" y="0" width="164" height="30" rx="8" fill="rgba(124,58,237,0.18)" stroke="rgba(167,139,250,0.4)" />
    <text x="174" y="19" text-anchor="middle" class="badge-text">🎓 CGPA 9.42 / 10.0</text>

    <rect x="268" y="0" width="176" height="30" rx="8" fill="rgba(56,189,248,0.14)" stroke="rgba(56,189,248,0.38)" />
    <text x="356" y="19" text-anchor="middle" class="badge-text">🏆 4× Hackathon Finalist</text>

    <rect x="456" y="0" width="168" height="30" rx="8" fill="rgba(245,158,11,0.14)" stroke="rgba(251,191,36,0.38)" />
    <text x="540" y="19" text-anchor="middle" class="badge-text">⚔️ CF ${escapeXml(cfRank)} • LC ${escapeXml(lcBadge)}</text>

    <rect x="636" y="0" width="152" height="30" rx="8" fill="rgba(232,121,249,0.14)" stroke="rgba(232,121,249,0.38)" />
    <text x="712" y="19" text-anchor="middle" class="badge-text">📦 ${escapeXml(publicRepos)} Public Repos</text>
  </g>
</svg>`;
}

function buildDividerSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="16" viewBox="0 0 880 16" fill="none">
  <defs>
    <linearGradient id="track" x1="0" y1="8" x2="880" y2="8" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#7C3AED" stop-opacity="0" />
      <stop offset="50%" stop-color="#7C3AED" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="beam" x1="0" y1="8" x2="180" y2="8" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0" />
      <stop offset="50%" stop-color="#E879F9" stop-opacity="1" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0" />
    </linearGradient>
  </defs>
  <rect x="0" y="7" width="880" height="2" rx="1" fill="url(#track)" />
  <rect x="-180" y="6" width="180" height="4" rx="2" fill="url(#beam)">
    <animate attributeName="x" from="-180" to="880" dur="3.6s" repeatCount="indefinite" />
  </rect>
</svg>`;
}

function buildWhoamiSvg(data) {
  const cfMax = data.codeforces?.maxRating ?? 1466;
  const cfRank = capitalize(data.codeforces?.rank || 'Specialist');
  const lcMax = data.leetcode?.maxRating ?? 1876;
  const lcBadge = data.leetcode?.badge || 'Knight';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="258" viewBox="0 0 880 258" fill="none">
  <defs>
    <linearGradient id="tBg" x1="0" y1="0" x2="880" y2="258" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0D1117" />
      <stop offset="100%" stop-color="#111827" />
    </linearGradient>
    <linearGradient id="tBorder" x1="0" y1="0" x2="880" y2="258" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#7C3AED" stop-opacity="0.7" />
      <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#C084FC" stop-opacity="0.7" />
    </linearGradient>
  </defs>
  <style>
    .mono {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 13px;
    }
    .hdr { fill: #94A3B8; font-size: 12px; font-weight: 600; }
    .kw { fill: #C084FC; font-weight: 600; }
    .var { fill: #7DD3FC; }
    .key { fill: #93C5FD; }
    .str { fill: #86EFAC; }
    .num { fill: #FCD34D; }
    .punc { fill: #CBD5E1; }
    .cursor { animation: blink 1s step-end infinite; }
    @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
  </style>

  <rect x="1" y="1" width="878" height="256" rx="14" fill="url(#tBg)" stroke="url(#tBorder)" stroke-width="1.5" />
  <path d="M1 15C1 7.26801 7.26801 1 15 1H865C872.732 1 879 7.26801 879 15V38H1V15Z" fill="#161B22" />
  <line x1="1" y1="38" x2="879" y2="38" stroke="#30363D" stroke-width="1" />

  <circle cx="24" cy="20" r="6" fill="#FF5F56" />
  <circle cx="44" cy="20" r="6" fill="#FFBD2E" />
  <circle cx="64" cy="20" r="6" fill="#27C93F" />
  <text x="440" y="24" text-anchor="middle" class="mono hdr">jenil@nirma-univ: ~/profile.ts</text>

  <g transform="translate(26, 66)" class="mono">
    <text y="0"><tspan class="kw">const</tspan> <tspan class="var">jenil</tspan> <tspan class="punc">= {</tspan></text>
    <text y="24">  <tspan class="key">role</tspan><tspan class="punc">:</tspan>       <tspan class="str">"Full-Stack Developer &amp; Competitive Programmer"</tspan><tspan class="punc">,</tspan></text>
    <text y="48">  <tspan class="key">education</tspan><tspan class="punc">:</tspan>  <tspan class="str">"B.Tech CSE @ Nirma University (2024–2028) • CGPA 9.42/10.0"</tspan><tspan class="punc">,</tspan></text>
    <text y="72">  <tspan class="key">leadership</tspan><tspan class="punc">:</tspan> <tspan class="str">"Joint Secretary @ CodeAdda — Programming Club (Nov 2025–Present)"</tspan><tspan class="punc">,</tspan></text>
    <text y="96">  <tspan class="key">ratings</tspan><tspan class="punc">:</tspan>    <tspan class="punc">{</tspan> <tspan class="key">codeforces</tspan><tspan class="punc">:</tspan> <tspan class="str">"${escapeXml(cfRank)} (${escapeXml(cfMax)})"</tspan><tspan class="punc">,</tspan> <tspan class="key">leetcode</tspan><tspan class="punc">:</tspan> <tspan class="str">"${escapeXml(lcBadge)} (${escapeXml(lcMax)})"</tspan> <tspan class="punc">},</tspan></text>
    <text y="120">  <tspan class="key">stack</tspan><tspan class="punc">:</tspan>      <tspan class="punc">[</tspan><tspan class="str">"C/C++"</tspan><tspan class="punc">,</tspan> <tspan class="str">"JavaScript"</tspan><tspan class="punc">,</tspan> <tspan class="str">"TypeScript"</tspan><tspan class="punc">,</tspan> <tspan class="str">"React"</tspan><tspan class="punc">,</tspan> <tspan class="str">"Node.js"</tspan><tspan class="punc">,</tspan> <tspan class="str">"MongoDB"</tspan><tspan class="punc">,</tspan> <tspan class="str">"PostgreSQL"</tspan><tspan class="punc">],</tspan></text>
    <text y="144">  <tspan class="key">contact</tspan><tspan class="punc">:</tspan>    <tspan class="str">"jenilmungalpara43@gmail.com"</tspan><tspan class="punc">,</tspan></text>
    <text y="168"><tspan class="punc">};</tspan> <tspan fill="#64748B">// updated automatically via GitHub Actions</tspan></text>
    <rect class="cursor" x="355" y="156" width="8" height="15" rx="2" fill="#38BDF8" />
  </g>
</svg>`;
}

function buildCpDashboardSvg(data) {
  const cf = data.codeforces || {};
  const lc = data.leetcode || {};

  const cfRating = cf.rating ?? 1466;
  const cfMax = cf.maxRating ?? 1466;
  const cfRank = capitalize(cf.rank || 'Specialist');
  const cfSolved = cf.solvedLabel || '1000+';
  const cfPct = Math.max(12, Math.min(100, Math.round((cfMax / 1600) * 100)));
  const cfBarWidth = Math.round((348 * cfPct) / 100);

  const lcRating = lc.rating ?? 1876;
  const lcMax = lc.maxRating ?? 1876;
  const lcBadge = lc.badge || 'Knight';
  const lcSolved = lc.solvedLabel || '400+';
  const lcPct = Math.max(12, Math.min(100, Math.round((lcMax / 2150) * 100)));
  const lcBarWidth = Math.round((348 * lcPct) / 100);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="205" viewBox="0 0 880 205" fill="none">
  <defs>
    <linearGradient id="cardBg" x1="0" y1="0" x2="420" y2="195" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0D1117" />
      <stop offset="100%" stop-color="#151B2B" />
    </linearGradient>
    <linearGradient id="cfBar" x1="0" y1="0" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#38BDF8" />
    </linearGradient>
    <linearGradient id="lcBar" x1="0" y1="0" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#FCD34D" />
    </linearGradient>
  </defs>
  <style>
    .title { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 18px; font-weight: 700; fill: #F8FAFC; }
    .handle { font-family: 'SFMono-Regular', Consolas, monospace; font-size: 11.5px; fill: #94A3B8; }
    .label { font-family: 'SFMono-Regular', Consolas, monospace; font-size: 11px; fill: #94A3B8; }
    .val { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 26px; font-weight: 800; }
    .pill { font-family: 'SFMono-Regular', Consolas, monospace; font-size: 11px; font-weight: 700; }
    .meta { font-family: 'SFMono-Regular', Consolas, monospace; font-size: 11px; fill: #CBD5E1; }
    .bar-cf { animation: growCf 1.4s ease-out forwards; }
    .bar-lc { animation: growLc 1.4s ease-out forwards; }
    @keyframes growCf { from { width: 0; } to { width: ${cfBarWidth}px; } }
    @keyframes growLc { from { width: 0; } to { width: ${lcBarWidth}px; } }
  </style>

  <!-- Codeforces Card -->
  <g transform="translate(8, 8)">
    <rect x="0" y="0" width="424" height="189" rx="14" fill="url(#cardBg)" stroke="rgba(56,189,248,0.45)" stroke-width="1.5" />
    <text x="26" y="34" class="title">Codeforces</text>
    <text x="26" y="52" class="handle">@Jenil_Mungalpara</text>

    <rect x="296" y="20" width="102" height="24" rx="12" fill="rgba(56,189,248,0.16)" stroke="rgba(56,189,248,0.5)" />
    <text x="347" y="36" text-anchor="middle" class="pill" fill="#38BDF8">${escapeXml(cfRank)}</text>

    <text x="26" y="88" class="label">MAX RATING</text>
    <text x="26" y="118" class="val" fill="#38BDF8">${escapeXml(cfMax)}</text>

    <text x="166" y="88" class="label">CURRENT</text>
    <text x="166" y="118" class="val" fill="#E2E8F0">${escapeXml(cfRating)}</text>

    <text x="296" y="88" class="label">SOLVED</text>
    <text x="296" y="118" class="val" fill="#34D399">${escapeXml(cfSolved)}</text>

    <text x="26" y="146" class="meta">Progress to Expert (1600)</text>
    <text x="374" y="146" text-anchor="end" class="meta">${cfPct}%</text>
    <rect x="26" y="155" width="348" height="10" rx="5" fill="#1E293B" />
    <rect class="bar-cf" x="26" y="155" width="${cfBarWidth}" height="10" rx="5" fill="url(#cfBar)" />
  </g>

  <!-- LeetCode Card -->
  <g transform="translate(448, 8)">
    <rect x="0" y="0" width="424" height="189" rx="14" fill="url(#cardBg)" stroke="rgba(251,191,36,0.45)" stroke-width="1.5" />
    <text x="26" y="34" class="title">LeetCode</text>
    <text x="26" y="52" class="handle">@Jenil_Mungalpara</text>

    <rect x="308" y="20" width="90" height="24" rx="12" fill="rgba(251,191,36,0.16)" stroke="rgba(251,191,36,0.5)" />
    <text x="353" y="36" text-anchor="middle" class="pill" fill="#FCD34D">${escapeXml(lcBadge)}</text>

    <text x="26" y="88" class="label">MAX RATING</text>
    <text x="26" y="118" class="val" fill="#FCD34D">${escapeXml(lcMax)}</text>

    <text x="166" y="88" class="label">CURRENT</text>
    <text x="166" y="118" class="val" fill="#E2E8F0">${escapeXml(lcRating)}</text>

    <text x="296" y="88" class="label">SOLVED</text>
    <text x="296" y="118" class="val" fill="#34D399">${escapeXml(lcSolved)}</text>

    <text x="26" y="146" class="meta">Progress to Guardian (2150)</text>
    <text x="374" y="146" text-anchor="end" class="meta">${lcPct}%</text>
    <rect x="26" y="155" width="348" height="10" rx="5" fill="#1E293B" />
    <rect class="bar-lc" x="26" y="155" width="${lcBarWidth}" height="10" rx="5" fill="url(#lcBar)" />
  </g>
</svg>`;
}

function buildFooterSvg(data) {
  const updated = data.updatedAt || new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="100" viewBox="0 0 880 100" fill="none">
  <defs>
    <linearGradient id="waveGrad" x1="0" y1="0" x2="880" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#7C3AED" />
      <stop offset="50%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#C084FC" />
    </linearGradient>
    <linearGradient id="waveGrad2" x1="880" y1="0" x2="0" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#7C3AED" stop-opacity="0.45" />
      <stop offset="50%" stop-color="#E879F9" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.45" />
    </linearGradient>
  </defs>
  <style>
    .ft { font-family: 'SFMono-Regular', Consolas, monospace; font-size: 11.5px; fill: #E2E8F0; font-weight: 600; }
    .sub { font-family: 'SFMono-Regular', Consolas, monospace; font-size: 10px; fill: #E9D5FF; opacity: 0.9; }
  </style>
  <path d="M0 40 C220 10, 440 70, 660 35 C770 18, 830 28, 880 35 L880 100 L0 100 Z" fill="url(#waveGrad2)">
    <animate attributeName="d"
      values="M0 40 C220 10, 440 70, 660 35 C770 18, 830 28, 880 35 L880 100 L0 100 Z;
              M0 28 C220 65, 440 12, 660 44 C770 55, 830 22, 880 30 L880 100 L0 100 Z;
              M0 40 C220 10, 440 70, 660 35 C770 18, 830 28, 880 35 L880 100 L0 100 Z"
      dur="9s" repeatCount="indefinite" />
  </path>
  <path d="M0 52 C240 28, 460 72, 700 42 C790 30, 845 45, 880 48 L880 100 L0 100 Z" fill="url(#waveGrad)">
    <animate attributeName="d"
      values="M0 52 C240 28, 460 72, 700 42 C790 30, 845 45, 880 48 L880 100 L0 100 Z;
              M0 45 C240 72, 460 28, 700 56 C790 64, 845 36, 880 42 L880 100 L0 100 Z;
              M0 52 C240 28, 460 72, 700 42 C790 30, 845 45, 880 48 L880 100 L0 100 Z"
      dur="7s" repeatCount="indefinite" />
  </path>
  <text x="440" y="70" text-anchor="middle" class="ft">Thanks for stopping by!  •  Let's build something impactful together</text>
  <text x="440" y="88" text-anchor="middle" class="sub">Auto-synced via GitHub Actions  •  Last updated: ${escapeXml(updated)}</text>
</svg>`;
}

function generateAllSvgs(data) {
  if (!fs.existsSync(ASSETS_DIR)) {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
  }
  const files = {
    'hero.svg': buildHeroSvg(data),
    'divider.svg': buildDividerSvg(),
    'whoami.svg': buildWhoamiSvg(data),
    'cp-dashboard.svg': buildCpDashboardSvg(data),
    'footer.svg': buildFooterSvg(data),
  };

  for (const [filename, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(ASSETS_DIR, filename), content, 'utf8');
  }
  return Object.keys(files);
}

module.exports = { generateAllSvgs };

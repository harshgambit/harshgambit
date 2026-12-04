import { writeFile } from "node:fs/promises";

const USER = "harshgambit";
const CHESS = "colharshvardhan";
const LICHESS = "Ltharsh";

const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
}[c]));

function card(title, subtitle, rows, accent = "#83e8ff") {
  const height = 170 + rows.length * 48;
  const rowMarkup = rows.map(([k, v], i) => `
    <text x="34" y="${132 + i * 48}" fill="#91a9c2" font-size="14">${esc(k)}</text>
    <text x="566" y="${132 + i * 48}" fill="#f1f7ff" font-size="18" text-anchor="end" font-weight="600">${esc(v)}</text>
    <path d="M34 ${148 + i * 48}H566" stroke="#24364d" stroke-width="1"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="${height}" viewBox="0 0 600 ${height}">
  <defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#111b32"/><stop offset="1" stop-color="#080e1d"/></linearGradient></defs>
  <rect width="600" height="100%" rx="18" fill="url(#g)" stroke="#263d59"/>
  <rect x="28" y="28" width="4" height="40" rx="2" fill="${accent}"/>
  <text x="48" y="47" fill="#f3f8ff" font-size="21" font-family="Arial" font-weight="700">${esc(title)}</text>
  <text x="48" y="70" fill="#829bb4" font-size="12" font-family="Arial" letter-spacing="1.5">${esc(subtitle)}</text>
  ${rowMarkup}</svg>`;
}

async function getJson(url, headers = {}) {
  const response = await fetch(url, {
    headers: { "User-Agent": "harshgambit-cinematic-profile", ...headers }
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

function chessRating(perf) {
  return perf?.last?.rating ?? "Unavailable";
}
function chessRecord(perf) {
  const r = perf?.record;
  return r ? `${r.win ?? 0}W · ${r.draw ?? 0}D · ${r.loss ?? 0}L` : "Unavailable";
}

let githubRows = [
  ["Public repositories", "Unavailable"],
  ["Followers", "Unavailable"],
  ["Following", "Unavailable"],
  ["Stars across fetched repositories", "Unavailable"]
];
try {
  const [user, repos] = await Promise.all([
    getJson(`https://api.github.com/users/${USER}`),
    getJson(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`)
  ]);
  const stars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
  githubRows = [
    ["Public repositories", user.public_repos],
    ["Followers", user.followers],
    ["Following", user.following],
    ["Stars across fetched repositories", stars]
  ];
} catch (error) {
  console.warn("GitHub data unavailable:", error.message);
}
await writeFile("assets/github-stats.svg",
  card("GITHUB TELEMETRY", "PUBLIC PROFILE DATA · AUTOMATIC REFRESH", githubRows));

let chessRows = [
  ["Rapid", "Unavailable"], ["Blitz", "Unavailable"],
  ["Bullet", "Unavailable"], ["Daily", "Unavailable"]
];
try {
  const stats = await getJson(`https://api.chess.com/pub/player/${CHESS}/stats`);
  chessRows = [
    ["Rapid", chessRating(stats.chess_rapid)],
    ["Blitz", chessRating(stats.chess_blitz)],
    ["Bullet", chessRating(stats.chess_bullet)],
    ["Daily", chessRating(stats.chess_daily)],
    ["Rapid record", chessRecord(stats.chess_rapid)]
  ];
} catch (error) {
  console.warn("Chess.com data unavailable:", error.message);
}
await writeFile("assets/chesscom-stats.svg",
  card("CHESS.COM", "PUBLIC RATINGS · COLHARSHVARDHAN", chessRows, "#7cdaa5"));

let lichessRows = [
  ["Rapid", "Unavailable"], ["Blitz", "Unavailable"],
  ["Bullet", "Unavailable"], ["Classical", "Unavailable"]
];
try {
  const user = await getJson(`https://lichess.org/api/user/${LICHESS}`, {
    Accept: "application/json"
  });
  const perfs = user.perfs || {};
  lichessRows = [
    ["Rapid", perfs.rapid?.rating ?? "Unavailable"],
    ["Blitz", perfs.blitz?.rating ?? "Unavailable"],
    ["Bullet", perfs.bullet?.rating ?? "Unavailable"],
    ["Classical", perfs.classical?.rating ?? "Unavailable"],
    ["Total games in listed formats", Object.values(perfs).reduce((n, p) => n + (p.games || 0), 0)]
  ];
} catch (error) {
  console.warn("Lichess data unavailable:", error.message);
}
await writeFile("assets/lichess-stats.svg",
  card("LICHESS", "PUBLIC RATINGS · LTHARSH", lichessRows, "#f5c66b"));

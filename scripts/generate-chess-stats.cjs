const fs = require("node:fs");
const path = require("node:path");

const OUT = path.join(process.cwd(), "assets");
fs.mkdirSync(OUT, { recursive: true });

function esc(value) {
  return String(value ?? "—").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  }[c]));
}

function card({ title, subtitle, rating, rapid, blitz, bullet, classical, games, accent }) {
  const stats = [
    ["RAPID", rapid], ["BLITZ", blitz], ["BULLET", bullet], ["CLASSICAL", classical]
  ].filter(([, v]) => v !== null && v !== undefined);
  const cells = stats.map(([label, value], i) => {
    const x = 22 + (i % 2) * 218;
    const y = 160 + Math.floor(i / 2) * 66;
    return `<g><text x="${x}" y="${y}" class="label">${label}</text><text x="${x}" y="${y+27}" class="value">${esc(value)}</text></g>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="300" viewBox="0 0 460 300">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#07172e"/><stop offset="1" stop-color="#160d35"/></linearGradient>
  <linearGradient id="glow"><stop stop-color="${accent}"/><stop offset="1" stop-color="#9b7cff"/></linearGradient>
  <filter id="blur"><feGaussianBlur stdDeviation="16"/></filter></defs>
  <rect x="1" y="1" width="458" height="298" rx="22" fill="url(#bg)" stroke="${accent}" stroke-opacity=".8"/>
  <circle cx="405" cy="42" r="60" fill="${accent}" opacity=".13" filter="url(#blur)"/>
  <text x="22" y="42" fill="#e9f3ff" font-size="22" font-family="Arial" font-weight="700">${esc(title)}</text>
  <text x="22" y="68" fill="#91a9ca" font-size="13" font-family="Arial">${esc(subtitle)}</text>
  <text x="22" y="116" fill="#91a9ca" font-size="12" font-family="Arial" letter-spacing="2">CURRENT RATING</text>
  <text x="22" y="146" fill="#ffffff" font-size="31" font-family="Arial" font-weight="700">${esc(rating)}</text>
  ${cells}
  <path d="M22 274 H438" stroke="${accent}" stroke-opacity=".4"/>
  <text x="22" y="290" fill="#91a9ca" font-size="11" font-family="Arial">GAMES PLAYED: ${esc(games)}</text>
  <text x="438" y="290" fill="${accent}" font-size="10" text-anchor="end" font-family="Arial">LIVE PUBLIC API</text>
  </svg>`;
}

async function getJson(url, headers = {}) {
  const response = await fetch(url, { headers: { "User-Agent": "harshgambit-profile-readme", ...headers } });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

async function chessCom() {
  try {
    const d = await getJson("https://api.chess.com/pub/player/colharshvardhan/stats");
    const perf = (key) => d[key]?.last?.rating ?? null;
    const games = ["chess_rapid", "chess_blitz", "chess_bullet", "chess_daily"]
      .reduce((n, k) => n + (d[k]?.record ? d[k].record.win + d[k].record.loss + d[k].record.draw : 0), 0);
    const rating = perf("chess_rapid") ?? perf("chess_blitz") ?? perf("chess_bullet") ?? "Unavailable";
    return card({ title: "CHESS.COM", subtitle: "Colharshvardhan", rating,
      rapid: perf("chess_rapid"), blitz: perf("chess_blitz"), bullet: perf("chess_bullet"),
      classical: perf("chess_daily"), games, accent: "#55d6a3" });
  } catch (e) {
    console.error("Chess.com API:", e.message);
    return card({ title: "CHESS.COM", subtitle: "Colharshvardhan", rating: "Unavailable",
      rapid: null, blitz: null, bullet: null, classical: null, games: "—", accent: "#55d6a3" });
  }
}

async function lichess() {
  try {
    const d = await getJson("https://lichess.org/api/user/Ltharsh", { Accept: "application/json" });
    const perf = (key) => d.perfs?.[key]?.rating ?? null;
    const games = Object.values(d.perfs ?? {}).reduce((n, p) => n + (p.games ?? 0), 0);
    const rating = perf("rapid") ?? perf("blitz") ?? perf("bullet") ?? "Unavailable";
    return card({ title: "LICHESS", subtitle: "Ltharsh", rating,
      rapid: perf("rapid"), blitz: perf("blitz"), bullet: perf("bullet"),
      classical: perf("classical"), games, accent: "#a58bff" });
  } catch (e) {
    console.error("Lichess API:", e.message);
    return card({ title: "LICHESS", subtitle: "Ltharsh", rating: "Unavailable",
      rapid: null, blitz: null, bullet: null, classical: null, games: "—", accent: "#a58bff" });
  }
}

(async () => {
  const [chess, lichessSvg] = await Promise.all([chessCom(), lichess()]);
  fs.writeFileSync(path.join(OUT, "chesscom-stats.svg"), chess);
  fs.writeFileSync(path.join(OUT, "lichess-stats.svg"), lichessSvg);
  console.log("Chess profile cards generated.");
})();

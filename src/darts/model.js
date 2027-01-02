// Data model, 301/501/Cricket scoring, and household leaderboard for ha-darts-card.

export const DART_SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
export const CRICKET_TARGETS = [20, 19, 18, 17, 16, 15, 25];
const LAYOUTS = new Set(["board", "cricket", "leaderboard"]);
const MODES = new Set(["301", "501", "cricket"]);

export function scoreHit(sector, mult = 1) {
  if (sector === 25) return mult === 2 ? 50 : 25;
  if (sector <= 0) return 0;
  return sector * mult;
}

export function createMatch(players = ["Alex", "Sam"], mode = "501") {
  const start = mode === "301" ? 301 : mode === "501" ? 501 : 0;
  return {
    mode: MODES.has(mode) ? mode : "501",
    players: players.map((name) => ({
      name,
      score: start,
      darts: 0,
      pointsScored: 0,
      marks: Object.fromEntries(CRICKET_TARGETS.map((k) => [k, 0])),
    })),
    turn: 0,
    turnDarts: [],
    winner: null,
  };
}

// A match kept in the browser, or null when it is not one: another version of the card, or a damaged copy.
export function readMatch(kept, players) {
  const count = (v) => Number.isInteger(v) && v >= 0;
  const sound = (m) =>
    MODES.has(m?.mode) &&
    Array.isArray(m.players) &&
    m.players.length === players.length &&
    m.players.every((p, i) => p?.name === players[i] && count(p.score) && count(p.darts) && count(p.pointsScored) && p.marks && typeof p.marks === "object") &&
    count(m.turn) &&
    m.turn < players.length &&
    Array.isArray(m.turnDarts) &&
    m.turnDarts.length <= (m.winner ? 3 : 2) &&
    (m.mode === "cricket" || !m.turnDarts.length || (count(m.turnStart?.score) && count(m.turnStart?.pointsScored)));
  return sound(kept) ? { ...structuredClone(kept), past: Array.isArray(kept.past) ? kept.past.filter(sound) : [] } : null;
}

const UNDO = 12;

// Back to what the match was before the last dart.
export function undoDart(match) {
  const past = match.past ?? [];
  const before = past.pop();
  return before ? Object.assign(match, before, { past }) : match;
}

export function applyDart(match, sector, mult = 1) {
  if (match.winner) return match;
  const { past = [], ...now } = match;
  match.past = [...past, structuredClone(now)].slice(-UNDO);
  const p = match.players[match.turn];
  const pts = scoreHit(sector, mult);
  const label = sector === 0 ? "0" : sector === 25 ? (mult === 2 ? "DB" : "B") : `${mult === 3 ? "T" : mult === 2 ? "D" : ""}${sector}`;
  p.darts += 1;

  if (match.mode === "cricket") {
    if (CRICKET_TARGETS.includes(sector)) {
      const prev = p.marks[sector] || 0;
      const next = prev + mult;
      const overflow = Math.max(0, next - 3) - Math.max(0, prev - 3);
      p.marks[sector] = Math.min(3, next);
      const anyOpen = match.players.some((o, i) => i !== match.turn && (o.marks[sector] || 0) < 3);
      if (overflow > 0 && anyOpen) p.score += overflow * sector;
      const allClosed = CRICKET_TARGETS.every((k) => (p.marks[k] || 0) >= 3);
      const topScore = match.players.every((o) => p.score >= o.score);
      if (allClosed && topScore) match.winner = p.name;
    }
  } else {
    if (!match.turnDarts.length) match.turnStart = { score: p.score, pointsScored: p.pointsScored };
    const nextScore = p.score - pts;
    if (nextScore === 0) {
      p.score = 0;
      p.pointsScored += pts;
      match.winner = p.name;
    } else if (nextScore > 0) {
      p.score = nextScore;
      p.pointsScored += pts;
    } else {
      // Bust: the turn is over, and its points are taken back.
      Object.assign(p, match.turnStart);
      return nextTurn(match);
    }
  }

  match.turnDarts.push(label);
  return !match.winner && match.turnDarts.length >= 3 ? nextTurn(match) : match;
}

function nextTurn(match) {
  match.turnDarts = [];
  match.turn = (match.turn + 1) % match.players.length;
  return match;
}

// What the header shows: the two players on the slates (those of the turn, when there are more), the last three scores
// each of them crossed out, and the darts of the turn.
export function slates(match) {
  const first = match.turn - (match.turn % 2);
  const shown = match.players.slice(first, first + 2).map((p, i) => {
    const before = (match.past ?? []).filter((m) => m.turn === first + i && !m.turnDarts.length).map((m) => m.players[first + i].score);
    return { name: p.name, score: p.score, before: [...new Set(before)].filter((v) => v !== p.score).slice(-3) };
  });
  return { slates: shown, turn: match.turn - first, thrown: match.turnDarts };
}

export function threeDartAvg(player) {
  if (!player?.darts) return 0;
  return Math.round(((player.pointsScored / player.darts) * 3) * 10) / 10;
}

export function normalizeConfig(config = {}) {
  const players = Array.isArray(config.players) && config.players.length ? config.players.map(String) : ["Alex", "Sam"];
  const layout = LAYOUTS.has(config.layout) ? config.layout : "board";
  return {
    layout,
    // The marks of cricket are those of a game of cricket.
    mode: layout === "cricket" ? "cricket" : MODES.has(String(config.mode)) ? String(config.mode) : "501",
    illustration: config.illustration !== false,
    illustration_theme: config.illustration_theme === "day" || config.illustration_theme === "night" ? config.illustration_theme : "auto",
    zoom: config.zoom !== false,
    title: config.title || "",
    players,
    leaderboard: Array.isArray(config.leaderboard) ? config.leaderboard.filter((e) => e && typeof e === "object") : [],
  };
}

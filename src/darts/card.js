import { DT_ICONS, dartsScene, svgPath, zoomButton } from "./scene.js";
import { DT_CSS } from "./styles.js";
import { applyDart, CRICKET_TARGETS, createMatch, DART_SECTORS, normalizeConfig, threeDartAvg } from "./model.js";
import { STRINGS } from "./i18n/strings.js";

export const dtWords = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

let uidSeq = 0;

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function ringArc(cx, cy, r1, r2, a1, a2) {
  const [x1, y1] = polar(cx, cy, r2, a1);
  const [x2, y2] = polar(cx, cy, r2, a2);
  const [x3, y3] = polar(cx, cy, r1, a2);
  const [x4, y4] = polar(cx, cy, r1, a1);
  return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r2},${r2} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} L${x3.toFixed(1)},${y3.toFixed(1)} A${r1},${r1} 0 0,0 ${x4.toFixed(1)},${y4.toFixed(1)} Z`;
}

export class DartsCard extends HTMLElement {
  static getStubConfig() {
    return { layout: "board", mode: "501", players: ["Alex", "Sam"] };
  }

  static getConfigElement() {
    return document.createElement("darts-card-editor");
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._uid = `dt${++uidSeq}`;
    this._content = null;
    this._match = null;
    this._wins = {};
    this.open = false;
    this._onOutside = (ev) => {
      if (this.open && !ev.composedPath().includes(this)) {
        this.open = false;
        this._render();
      }
    };
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._match = createMatch(this._config.players, this._config.mode);
    this._content = null;
    if (this._config.zoom === false) this.open = false;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 6;
  }

  connectedCallback() {
    document.addEventListener("click", this._onOutside);
    this._render();
  }

  disconnectedCallback() {
    document.removeEventListener("click", this._onOutside);
  }

  _fill(className, html) {
    const content = `${className}\n${html}`;
    if (content === this._content) return false;
    this._content = content;
    let card = this.shadowRoot.querySelector("ha-card");
    if (!card) {
      this.shadowRoot.innerHTML = `<style>${DT_CSS}</style><ha-card class="${className}">${html}</ha-card>`;
      card = this.shadowRoot.querySelector("ha-card");
      card.addEventListener("click", (ev) => this._onClick(ev));
      return true;
    }
    card.className = className;
    card.innerHTML = html;
    return true;
  }

  _onClick(ev) {
    const zoom = ev.target.closest(".zoom");
    if (zoom) {
      ev.stopPropagation();
      this.open = !this.open;
      this._render();
      if (ev.detail === 0) this.shadowRoot.querySelector(".zoom")?.focus({ preventScroll: true });
      return;
    }
    const modeBtn = ev.target.closest("[data-mode]");
    if (modeBtn) {
      this._match = createMatch(this._config.players, modeBtn.dataset.mode);
      this._render();
      return;
    }
    if (ev.target.closest("[data-reset]")) {
      this._match = createMatch(this._config.players, this._match.mode);
      this._render();
      return;
    }
    const hit = ev.target.closest("[data-sector]");
    if (hit) {
      const s = Number(hit.dataset.sector);
      const m = Number(hit.dataset.mult || 1);
      applyDart(this._match, s, m);
      if (this._match.winner) this._wins[this._match.winner] = (this._wins[this._match.winner] || 0) + 1;
      this._render();
    }
  }

  _t(key) {
    return dtWords(this._hass)[key] ?? STRINGS.en[key] ?? key;
  }

  _boardSvg() {
    const segs = DART_SECTORS.map((sec, i) => {
      const a1 = i * 18 - 9;
      const a2 = a1 + 18;
      const even = i % 2 === 0;
      const [lx, ly] = polar(110, 110, 96, i * 18);
      return `<path class="seg" data-sector="${sec}" data-mult="2" d="${ringArc(110, 110, 78, 86, a1, a2)}" fill="${even ? "#dc2626" : "#15803d"}"/>
        <path class="seg" data-sector="${sec}" data-mult="1" d="${ringArc(110, 110, 56, 78, a1, a2)}" fill="${even ? "#18181b" : "#f5f0e1"}"/>
        <path class="seg" data-sector="${sec}" data-mult="3" d="${ringArc(110, 110, 48, 56, a1, a2)}" fill="${even ? "#dc2626" : "#15803d"}"/>
        <path class="seg" data-sector="${sec}" data-mult="1" d="${ringArc(110, 110, 16, 48, a1, a2)}" fill="${even ? "#18181b" : "#f5f0e1"}"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#f8fafc">${sec}</text>`;
    }).join("");
    return `<svg class="board-svg" viewBox="0 0 220 220" role="img" aria-label="Dartboard">
      <circle cx="110" cy="110" r="106" fill="#18181b"/>
      ${segs}
      <circle class="seg" data-sector="25" data-mult="1" cx="110" cy="110" r="15" fill="#15803d"/>
      <circle class="seg" data-sector="25" data-mult="2" cx="110" cy="110" r="7" fill="#dc2626"/>
    </svg>`;
  }

  _boardBody(m) {
    const controls = `<div class="modes">
      <div style="display:flex;gap:6px">${["301", "501", "cricket"].map((md) => `<button type="button" data-mode="${md}" aria-pressed="${m.mode === md}">${md === "cricket" ? "Cricket" : md}</button>`).join("")}</div>
      <div style="display:flex;gap:6px"><button type="button" data-sector="0" data-mult="1">${esc(this._t("miss"))}</button><button type="button" data-reset="1">${esc(this._t("new_leg"))}</button></div>
    </div>`;
    const players = `<div class="grid">${m.players
      .map(
        (p, idx) => `<div class="tile${idx === m.turn ? " active" : ""}">
          <div class="kv"><strong>${esc(p.name)}</strong><span>${threeDartAvg(p)} ${esc(this._t("avg"))}</span></div>
          <div class="score-big">${p.score}</div>
        </div>`,
      )
      .join("")}</div>`;
    return `${controls}${players}${this._boardSvg()}`;
  }

  _cricketBody(m) {
    const mark = (n) => (n >= 3 ? "⊗" : n === 2 ? "X" : n === 1 ? "/" : "·");
    const rows = CRICKET_TARGETS.map(
      (t) => `<div class="ck-row"><strong>${t === 25 ? "Bull" : t}</strong>${m.players.slice(0, 2).map((p) => `<span>${mark(p.marks[t] || 0)}</span>`).join("")}</div>`,
    ).join("");
    return `<div class="tile"><div class="ck-row"><span></span>${m.players.slice(0, 2).map((p) => `<strong>${esc(p.name)} (${p.score})</strong>`).join("")}</div>${rows}</div>`;
  }

  _leaderboardBody(cfg, m) {
    const entries = cfg.leaderboard.length
      ? cfg.leaderboard
      : m.players.map((p) => ({ name: p.name, wins: this._wins[p.name] || 0, avg: threeDartAvg(p) }));
    return `<div class="tile">${entries
      .map((e) => `<div class="kv"><strong>${esc(e.name)}</strong><span>${e.wins} ${esc(this._t("wins"))} · ${e.avg} ${esc(this._t("avg"))}</span></div>`)
      .join("")}</div>`;
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass || { language: "en", states: {}, themes: { darkMode: false } };
    const dark = Boolean(hass.themes?.darkMode);
    const night = cfg.illustration_theme === "auto" ? dark : cfg.illustration_theme === "night";
    const m = this._match || createMatch(cfg.players, cfg.mode);

    const activeP = m.players[m.turn];
    const title = cfg.title || this._t("card_title");
    const sub = m.winner ? `${esc(this._t("winner"))}: ${m.winner}` : `${activeP.name} · ${m.turnDarts.join(" · ") || "—"}`;
    const pillTxt = m.mode === "cricket" ? "Cricket" : m.mode;

    const header = `<header class="banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"}">
      ${cfg.illustration ? `${dartsScene({ layout: cfg.layout, night, uid: this._uid })}<div class="scrim"></div>` : ""}
      <div class="head">
        <div class="badge">${svgPath(DT_ICONS.target)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (key) => this._t(key)) : ""}
    </header>`;

    let body = "";
    if (!this.mini || this.open) {
      const inner = cfg.layout === "cricket" ? this._cricketBody(m) : cfg.layout === "leaderboard" ? this._leaderboardBody(cfg, m) : this._boardBody(m);
      body = `<div class="body">${inner}</div>`;
    }

    this._fill(dark ? "dark" : "", `${header}${body}`);
  }
}

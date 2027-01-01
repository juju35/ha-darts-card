import { CardBase, esc } from "./base.js";
import { followSaved, keepSaved, loadSaved } from "./saved.js";
import { DT_ICONS, dartsScene, svgPath, zoomButton } from "./scene.js";
import { DT_CSS } from "./styles.js";
import { CRICKET_TARGETS, DART_SECTORS, applyDart, createMatch, normalizeConfig, readMatch, slates, threeDartAvg, undoDart } from "./model.js";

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

export class DartsCard extends CardBase {
  static prefix = "dt";
  static css = DT_CSS;

  static getStubConfig() {
    return { layout: "board", mode: "501", players: ["Alex", "Sam"] };
  }

  static getConfigElement() {
    return document.createElement("darts-card-editor");
  }

  _normalize(config) {
    return normalizeConfig(config);
  }

  // The match under way comes back after a reload.
  _configured() {
    const { mode, players } = this._config;
    this._saveKey = `darts-card:${mode}:${JSON.stringify(players)}`;
    this._match = readMatch(loadSaved(this._saveKey), players) ?? createMatch(players, mode);
  }

  // The same game on two cards, or in two tabs, is one game.
  _sync() {
    if (!this.isConnected || this._followed === this._saveKey) return;
    this._release();
    this._followed = this._saveKey;
    this._unfollow = followSaved(this._saveKey, (value) => {
      this._match = readMatch(value, this._config.players) ?? this._match;
      this._render();
    });
    this._match = readMatch(loadSaved(this._saveKey), this._config.players) ?? this._match;
  }

  _release() {
    this._unfollow?.();
    this._unfollow = null;
    this._followed = null;
  }

  _watched() {
    return this._config.leaderboard.map((e) => e.wins_entity).filter(Boolean);
  }

  _newMatch(mode) {
    this._match = createMatch(this._config.players, mode);
    this._keep();
  }

  _act(target) {
    const mode = target.closest("[data-mode]")?.dataset.mode;
    if (mode || target.closest("[data-reset]")) return this._newMatch(mode || this._match.mode);
    if (target.closest("[data-undo]")) return this._undo();
    const hit = target.closest("[data-sector]");
    if (!hit || this._match.winner) return;
    applyDart(this._match, Number(hit.dataset.sector), Number(hit.dataset.mult || 1));
    this._count("increment");
    this._keep();
  }

  // The dart is taken back, and the win it may have brought.
  _undo() {
    if (!this._match.past?.length) return;
    this._count("decrement");
    undoDart(this._match);
    this._keep();
  }

  _count(service) {
    const counter = this._match.winner && this._config.leaderboard.find((e) => e.name === this._match.winner)?.wins_entity;
    if (counter) this._hass?.callService(counter.split(".")[0], service, {}, { entity_id: counter });
  }

  _keep() {
    keepSaved(this._saveKey, this._match);
    this._render();
  }

  // The board is one stop of the Tab key: the arrows go round it and across its rings, Enter throws.
  _key(ev) {
    const hit = ev.target.closest?.(".seg");
    if (!hit) return;
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      this._act(hit);
      return;
    }
    const turn = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    const ring = { ArrowUp: -1, ArrowDown: 1 }[ev.key];
    if (!turn && !ring) return;
    ev.preventDefault();
    const at = Number(hit.dataset.at);
    const bull = at >= 80;
    const next = turn ? (bull ? at : ((Math.floor(at / 4) + turn + 20) % 20) * 4 + (at % 4)) : bull ? at + ring : at % 4 === 3 && ring > 0 ? 80 : at % 4 === 0 && ring < 0 ? at : at + ring;
    this._aim = next === 79 ? 3 : Math.min(81, next);
    for (const seg of this.shadowRoot.querySelectorAll(".seg")) seg.setAttribute("tabindex", Number(seg.dataset.at) === this._aim ? "0" : "-1");
    this.shadowRoot.querySelector(`.seg[data-at="${this._aim}"]`)?.focus({ preventScroll: true });
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 6;
  }

  _boardSvg() {
    const aim = this._aim ?? 2;
    const seg = (at, sector, mult) => `class="seg" role="button" tabindex="${at === aim ? 0 : -1}" aria-label="${mult === 3 ? "T" : mult === 2 ? "D" : ""}${sector === 25 ? "Bull" : sector}" data-at="${at}" data-sector="${sector}" data-mult="${mult}"`;
    const segs = DART_SECTORS.map((sec, i) => {
      const a1 = i * 18 - 9;
      const a2 = a1 + 18;
      const even = i % 2 === 0;
      const [lx, ly] = polar(110, 110, 96, i * 18);
      return `<path ${seg(i * 4 + 0, sec, 2)} d="${ringArc(110, 110, 78, 86, a1, a2)}" fill="${even ? "#dc2626" : "#15803d"}"/>
        <path ${seg(i * 4 + 1, sec, 1)} d="${ringArc(110, 110, 56, 78, a1, a2)}" fill="${even ? "#18181b" : "#f5f0e1"}"/>
        <path ${seg(i * 4 + 2, sec, 3)} d="${ringArc(110, 110, 48, 56, a1, a2)}" fill="${even ? "#dc2626" : "#15803d"}"/>
        <path ${seg(i * 4 + 3, sec, 1)} d="${ringArc(110, 110, 16, 48, a1, a2)}" fill="${even ? "#18181b" : "#f5f0e1"}"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#f8fafc">${sec}</text>`;
    }).join("");
    return `<svg class="board-svg" viewBox="0 0 220 220" role="group" aria-label="${esc(this._t("layout_board"))}">
      <circle cx="110" cy="110" r="106" fill="#18181b"/>
      ${segs}
      <circle ${seg(80, 25, 1)} cx="110" cy="110" r="15" fill="#15803d"/>
      <circle ${seg(81, 25, 2)} cx="110" cy="110" r="7" fill="#dc2626"/>
    </svg>`;
  }

  _button(data, label) {
    return `<button type="button" ${data}>${esc(this._t(label))}</button>`;
  }

  _boardBody(m) {
    const controls = `<div class="modes">
      <div class="btn-row">${["301", "501", "cricket"].map((md) => `<button type="button" data-mode="${md}" aria-pressed="${m.mode === md}">${md === "cricket" ? "Cricket" : md}</button>`).join("")}</div>
      <div class="btn-row">${this._button('data-sector="0" data-mult="1"', "miss")}${m.past?.length ? this._button('data-undo="1"', "undo") : ""}${this._button('data-reset="1"', "new_leg")}</div>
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
    const cols = ` style="grid-template-columns:44px repeat(${m.players.length}, minmax(0, 1fr))"`;
    const mark = (n) => (n >= 3 ? "⊗" : n === 2 ? "X" : n === 1 ? "/" : "·");
    const rows = CRICKET_TARGETS.map(
      (t) => `<div class="ck-row"${cols}><strong>${t === 25 ? "Bull" : t}</strong>${m.players.map((p) => `<span>${mark(p.marks[t] || 0)}</span>`).join("")}</div>`,
    ).join("");
    const controls = `<div class="btn-row">${this._button('data-sector="0" data-mult="1"', "miss")}${m.past?.length ? this._button('data-undo="1"', "undo") : ""}${this._button('data-reset="1"', "new_leg")}</div>`;
    return `<div class="tile"><div class="ck-row"${cols}><span></span>${m.players.map((p) => `<strong>${esc(p.name)} (${p.score})</strong>`).join("")}</div>${rows}</div>${controls}${this._boardSvg()}`;
  }

  _leaderboardBody(cfg, m) {
    const entries = cfg.leaderboard.length ? cfg.leaderboard : m.players.map((p) => ({ name: p.name, avg: threeDartAvg(p) }));
    const wins = (e) => {
      const n = Number(e.wins_entity ? this._hass?.states?.[e.wins_entity]?.state : (e.wins ?? Number.NaN));
      return Number.isFinite(n) ? `${n} ${this._t("wins")}` : "";
    };
    const avg = (e) => (e.avg == null ? "" : `${e.avg} ${this._t("avg")}`);
    return `<div class="tile">${entries
      .map((e) => `<div class="kv"><strong>${esc(e.name)}</strong><span>${esc([wins(e), avg(e)].filter(Boolean).join(" · ") || "—")}</span></div>`)
      .join("")}</div>`;
  }

  // Plays once what the class starts in the scene. The class goes at the end: left there, the animation would play again
  // on a change of theme, or when the view is opened again.
  _play(name) {
    const scene = this.shadowRoot.querySelector(".scene");
    if (!scene) return;
    scene.classList.add(name);
    const done = () => scene.classList.remove(name);
    Promise.all(scene.getAnimations({ subtree: true }).map((anim) => anim.finished)).then(done, done);
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass || { language: "en", states: {}, themes: { darkMode: false } };
    const dark = Boolean(hass.themes?.darkMode);
    const night = cfg.illustration_theme === "auto" ? dark : cfg.illustration_theme === "night";
    const m = this._match;

    const activeP = m.players[m.turn];
    const title = cfg.title || this._t("card_title");
    const sub = m.winner ? `${this._t("winner")}: ${m.winner}` : `${activeP.name} · ${m.turnDarts.join(" · ") || "—"}`;
    const pillTxt = m.mode === "cricket" ? "Cricket" : m.mode;

    const look = `banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"}`;
    const art = cfg.illustration ? `${dartsScene({ night, uid: this._uid, ...slates(m) })}<div class="scrim"></div>` : "";
    const head = `<div class="head">
        <div class="badge">${svgPath(DT_ICONS.target)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (key) => this._t(key)) : ""}`;

    let body = "";
    if (!this.mini || this.open) {
      const inner = cfg.layout === "cricket" ? this._cricketBody(m) : cfg.layout === "leaderboard" ? this._leaderboardBody(cfg, m) : this._boardBody(m);
      body = `<div class="body">${inner}</div>`;
    }

    this._fill(dark ? "dark" : "", { look, art, head, body });
    // The last dart flies in when it is thrown: not when the card opens, nor when a dart is taken back.
    const thrown = m.turnDarts.length;
    if (thrown > (this._thrown ?? thrown)) this._play("throwing");
    this._thrown = thrown;
  }
}

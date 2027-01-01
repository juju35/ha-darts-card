// The illustrated header (90 px, by day and by night) and the icons.
import { esc } from "./base.js";
import { disc, line, oval, parquet, place, planks, rect, rnd, round, sceneSvg, shadow, shape, srand, text, times } from "./scene-kit.js";

export const DT_ICONS = {
  target: "M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12C22,10.84 21.79,9.69 21.39,8.61L19.79,10.21C19.93,10.8 20,11.4 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4C12.6,4 13.2,4.07 13.79,4.21L15.4,2.6C14.31,2.21 13.16,2 12,2M19,2L15,6V7.5L12.45,10.05C12.3,10 12.15,10 12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12C14,11.85 14,11.7 13.95,11.55L16.5,9H18L22,5H19V2M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12H16A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8V6Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
};

export const svgPath = (d, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(open ? DT_ICONS.collapse : DT_ICONS.expand)}</button>`;
}

// The cabinet on the pub wall. `slates`: two players, their score in chalk and the ones they crossed out; `turn`: which
// of them plays; `thrown`: the darts of the turn, where they landed.
const drawDarts = ({ night, slates, turn, thrown, flying }) => {
  srand(301);
  const wedge = (r0, r1, a0, a1, c) => { const p = (r, a) => `${round(Math.sin(a) * r)} ${round(-Math.cos(a) * r)}`; return shape(`M${p(r0, a0)}L${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`, c); };
  const N20 = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const dartboard = (x, y, r, s = 1) => place(x, y, disc(0.8, 1.4, r + 1.5, "#1b2430", 'opacity=".4"') + disc(0, 0, r +
    1, "#2a2f33") + disc(0, 0, r, "#16191c") + times(20, (i) => { const a = (i - 0.5) * 0.314159, b = a + 0.314159, d = i % 2 === 0; return wedge(r * 0.12, r * 0.82, a, b, d ? "#22262a" : "#f0e3c0") +
    wedge(r * 0.46, r * 0.53, a, b, d ? "#c8342c" : "#1f8a4c") + wedge(r * 0.75, r * 0.82, a, b, d ? "#c8342c" : "#1f8a4c"); }) +
    line(times(20, (i) => { const a = (i - 0.5) * 0.314159; return `M${round(Math.sin(a) * r * 0.12)} ${round(-Math.cos(a) * r * 0.12)}L${round(Math.sin(a) * r * 0.84)} ${round(-Math.cos(a) * r * 0.84)}`; }), "#aeb6bb", 0.35) +
    [0.46, 0.53, 0.75, 0.82].map((k) => disc(0, 0, r * k, "none", 'stroke="#aeb6bb" stroke-width=".35"')).join("") +
    disc(0, 0, r * 0.1, "#1f8a4c", 'stroke="#aeb6bb" stroke-width=".4"') + disc(0, 0, r * 0.05, "#c8342c") + N20.map((v, i) => text(round(Math.sin(i * 0.314159) * r * 0.91), round(-Math.cos(i * 0.314159) * r * 0.91 +
    r * 0.045), round(r * 0.13), "#eef1f2", v)).join(""), s);
  const dart = (x, y, rot, c, s = 1) => place(x, y, line("M1 2.4L26 2.4", "#1b2430", 1.4, 'opacity=".25"') + line("M0 0H8", "#8f9aa3", 0.8) +
    rect(7, -1.5, 11, 3, "#c9952f", 1.2) + rect(7, -1.5, 11, 1, "#f4dc97", 0.5) + line("M10-1.5v3M12-1.5v3M14-1.5v3M16-1.5v3", "#8a6318", 0.5) +
    rect(18, -0.7, 8, 1.4, "#39424b", 0.5) + shape("M24 0L28-4.6H36L33 0Z", c) + shape("M24 0L28 4.6H36L33 0Z", c) +
    shape("M24 0L28 4.6H36L33 0Z", "#1b2430", 'opacity=".28"') + line("M25 0H33", "#ffffff", 0.4), s, rot);
  const door = (x) => rect(x, 6, 40, 66, "#7a4526", 1.4) + rect(x, 6, 40, 1.4, "#b0713f", 0.6) + rect(x + 3, 10, 34, 58, "#2c3934", 0.6) +
    shape(`M${x + 3} 30L${x + 23} 10H${x + 31}L${x + 3} 40Z`, "#ffffff", 'opacity=".05"') + rect(x + 8, 68.6, 9, 2, "#f4f6f2", 0.8) +
    rect(x + 20, 68.4, 10, 2.6, "#b98a58", 0.6);
  const RINGS = { S: 0.65, D: 0.785, T: 0.495, B: 0.075, DB: 0 };
  const landed = thrown.map((label, i) => {
    const [, ring, sector] = label.match(/^(DB|B|[DT]?)(\d*)$/) ?? [];
    if (ring == null || label === "0") return "";
    const a = N20.indexOf(Number(sector)) * 0.314159 + (i - 1) * 0.07;
    const r = RINGS[ring || "S"] * 27.5;
    const x = round(424 + Math.sin(a) * r);
    const y = round(39 - Math.cos(a) * r);
    const body = dart(x, y, -26 + i * 7, "#2f6b9a", 0.62);
    return flying && i === thrown.length - 1 ? `<g class="flying"><g class="stuck" style="transform-origin:${x}px ${y}px">${body}</g></g>` : body;
  }).join("");
  // What the players typed stays text, and « @ » is the mark of the card's id.
  const plain = (v) => esc(v).replaceAll("@", "&#64;");
  const chalk = slates.map(({ name, score, before }, i) => {
    const x = i ? 477 : 371;
    const short = [...name.toUpperCase()].slice(0, 7).join("");
    const old = before.map((v, j) => text(x, 31 + j * 8, 6.6, "#b9c3bd", v) + line(`M${x - 9} ${28.6 + j * 8}L${x + 9} ${28.2 + j * 8}`, "#b9c3bd", 0.7)).join("");
    return text(x, 20, short.length > 5 ? 5 : 6.6, "#f4f6f2", plain(short)) + line(`M${x - 14} 23H${x + 14}`, "#f4f6f2", 0.6) +
      old + text(x, 61, i === turn ? 11 : 9, i === turn ? "#ffd76a" : "#f4f6f2", score);
  }).join("");
  return {
    sky: ["#e9dcc4", "#f1e7d3"],
    back: times(33, (i) => rect(i * 16, 0, 8, 54, "#e3d3b6")) + planks(0, 54, 520, 28, 30, ["#8f5f3c", "#98673f", "#6f4629"]) +
      rect(0, 51, 520, 4, "#b0713f") + rect(0, 51, 520, 1.2, "#dca36e"),
    front: `<g class="wide">${place(300, 82, shadow(0, 0, 24) + oval(0, -32, 19, 3.6, "#8a5230") + oval(0, -33.4, 19, 3.4, "#b97a48") + line("M0-31V-3", "#39424b", 3.4) + shape("M-13 0Q-4-5 0-5T13 0Z", "#39424b") + place(-6, -33.6, shape("M-5-18H5L4 0H-4Z", "#e89b1c") + shape("M-5-18H-2.4L-2.6 0H-4Z", "#ffd37a") + oval(0, -18, 5.4, 2.4, "#fffaf0")) + place(9, -33.6, oval(0, -0.6, 6, 1.6, "#8f9aa3") + dart(-6, -2, 4, "#c8342c", 0.34) + dart(-5, -4, -5, "#2f6b9a", 0.34)))}</g>` +
    `<g class="near">${door(351) + door(457) + rect(391, 3, 66, 72, "#6b3a1f", 1.6) + rect(391, 3, 66, 1.6, "#b0713f", 0.8) + rect(394.6, 6.6, 58.8, 65, "#b98a58", 0.6) + times(40, () => disc(rnd(396, 452), rnd(8, 70), 0.5, "#98673f")) + dartboard(424, 39, 27.5) + landed}</g>`,
    ground: parquet("#8a5a38", "#7b4e2e", "#4f321d"),
    glow: `<g class="near">${(night ? shape("M404 0H444L474 82H374Z", "#ffe2a0", 'opacity=".16"') : "") + chalk}</g>`,
    indoors: true,
  };
};

export const dartsScene = (state) => sceneSvg(drawDarts, state);

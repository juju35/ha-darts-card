import assert from "node:assert/strict";
import { test } from "node:test";
import * as csstree from "css-tree";
import { mod } from "./source.mjs";

const { DT_CSS, applyDart, createMatch, dartsScene, slates } = mod;

test("all CSS rules parse cleanly with css-tree", () => {
  const errors = [];
  csstree.parse(DT_CSS, { onParseError: (err) => errors.push(err.message) });
  assert.deepEqual(errors, []);
});

test("charter: no filled buttons, 10 px tiles, 90 px banner, 40 px badge", () => {
  const ast = csstree.parse(DT_CSS);
  let buttonTransparent = false;
  let hoverTintOk = false;
  let tileRadiusOk = false;
  let bannerHeightOk = false;
  let badgeSizeOk = false;

  csstree.walk(ast, {
    visit: "Rule",
    enter(node) {
      const sel = csstree.generate(node.prelude);
      const block = csstree.generate(node.block);
      if (sel === "button" && block.includes("background:transparent")) buttonTransparent = true;
      if (sel === "button:hover" && block.includes("8%")) hoverTintOk = true;
      if (sel === ".tile" && block.includes("border-radius:10px")) tileRadiusOk = true;
      if (sel === ".banner" && block.includes("height:90px")) bannerHeightOk = true;
      if (sel === ".badge" && block.includes("width:40px") && block.includes("height:40px")) badgeSizeOk = true;
    },
  });

  assert.ok(buttonTransparent && hoverTintOk && tileRadiusOk && bannerHeightOk && badgeSizeOk);
});

test("the scene is drawn by day and by night, without round halos, and with ids of its own", () => {
  for (const night of [false, true]) {
    const state = { night, slates: [{ name: "Alex", score: 261, before: [501, 441] }, { name: "Sam", score: 316, before: [] }], turn: 0, thrown: ["T20", "B", "0"] };
    const svg = dartsScene({ ...state, uid: "t1" });
    assert.ok(svg.includes('viewBox="0 0 520 90"') && svg.includes('id="t1sky"'));
    assert.ok(!svg.includes("radialGradient"));
    assert.ok(!/undefined|NaN|@/.test(svg));
    assert.ok(!dartsScene({ ...state, uid: "t2" }).includes('"t1'));
  }
});

test("the scene follows what the card knows", () => {
  const match = createMatch(["Alex", "Sam"], "501");
  const scene = (m = match) => dartsScene({ night: false, uid: "t1", ...slates(m) });
  assert.ok(scene().includes(">ALEX</text>") && scene().includes(">SAM</text>"));
  const empty = scene();
  applyDart(match, 20, 3);
  assert.ok(scene().includes(">441</text>") && scene() !== empty);
  applyDart(match, 20, 3);
  applyDart(match, 20, 1);
  assert.deepEqual(slates(match), { slates: [{ name: "Alex", score: 361, before: [501] }, { name: "Sam", score: 501, before: [] }], turn: 1, thrown: [] });
  assert.ok(!scene(createMatch(["<b>@</b>", "#000000"], "501")).includes("<B>"), "a name stays text");
  assert.equal(slates({ ...createMatch(["A", "B", "C"], "501"), turn: 2 }).slates[0].name, "C");
});

test("the ground bar keeps one plain colour: the veil behind the title stops above it", () => {
  const veil = mod.DT_CSS.match(/\.banner \.scrim \{([^}]*)\}/)[1];
  assert.match(veil, /inset: 0 0 8px;/);
});

test("a dart only flies when it has just been thrown", () => {
  const scene = (state) => dartsScene({ night: false, uid: "t1", ...state });
  const state = { slates: [], turn: 0, thrown: ["T20", "5"] };
  assert.equal(scene({ ...state, flying: true }).split('class="flying"').length - 1, 1);
  assert.ok(!scene({ ...state, flying: false }).includes("flying"));
});

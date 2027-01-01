// What a dashboard does to a card: many updates, a page scrolled down, a view left and opened again.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, test } from "node:test";
import * as playwright from "playwright";

// BROWSER=webkit runs them on Safari's engine.
const engine = process.env.BROWSER === "webkit" ? "webkit" : "chromium";
const browser = await playwright[engine].launch(engine === "chromium" ? { executablePath: process.env.CHROMIUM_PATH } : {}).catch((err) => {
  if (process.env.CI) throw err;
  return null;
});
after(() => browser?.close());

const CONFIG = {"players": ["Alex", "Sam"], "layout": "board"};
const STATES = {};
// An entity the card shows, with a first value, the same one to the eye, and another one.
const LIVE = null;

async function open() {
  const page = await browser.newPage({ viewport: { width: 500, height: 500 } });
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.setContent('<html lang="en"><body style="margin:0"><div id="root"></div></body></html>');
  // Like the real one, the stand-in renders its slot a moment after it is created.
  await page.evaluate(() => {
    customElements.define(
      "ha-card",
      class extends HTMLElement {
        connectedCallback() {
          if (this.shadowRoot) return;
          const shadow = this.attachShadow({ mode: "open" });
          queueMicrotask(() => {
            shadow.innerHTML = "<style>:host { display: block; }</style><slot></slot>";
          });
        }
      },
    );
    window.frames2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.calls = [];
    window.makeHass = (states, dark = false) => ({
      language: "en",
      themes: { darkMode: dark },
      entities: {},
      states,
      callService: async (...args) => window.calls.push(args),
    });
  });
  await page.addScriptTag({ content: readFileSync(new URL("../dist/darts-card.js", import.meta.url), "utf8") });
  return page;
}

const skip = !browser && "no browser";

test("other entities, and decimals nobody sees, write nothing", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(
    async ({ CONFIG, STATES, LIVE }) => {
      const el = document.createElement("darts-card");
      el.setConfig(CONFIG);
      el.hass = makeHass(STATES);
      document.getElementById("root").append(el);
      await frames2();
      let writes = 0;
      new MutationObserver((list) => {
        writes += list.length;
      }).observe(el.shadowRoot, { childList: true, subtree: true, attributes: true, characterData: true });
      for (let i = 0; i < 100; i++) el.hass = makeHass({ ...STATES, "sensor.other": { state: String(i), attributes: {} } });
      await frames2();
      const r = { other: writes };
      if (LIVE) {
        const [id, same, next] = LIVE;
        const text = () => el.shadowRoot.querySelector("ha-card").textContent;
        const before = text();
        el.hass = makeHass({ ...STATES, [id]: { ...STATES[id], state: same } });
        await frames2();
        r.same = writes;
        el.hass = makeHass({ ...STATES, [id]: { ...STATES[id], state: next } });
        await frames2();
        r.changed = text() !== before;
      }
      return r;
    },
    { CONFIG, STATES, LIVE },
  );
  assert.equal(out.other, 0);
  if (LIVE) {
    assert.equal(out.same, 0);
    assert.ok(out.changed, "a visible change is drawn");
  }
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("the page stays where it is when the card is drawn again, and the focus too", { skip }, async () => {
  const page = await open();
  for (const tag of ["darts-card", "darts-mini-card"]) {
    const out = await page.evaluate(
      async ({ tag, CONFIG, STATES }) => {
        const root = document.getElementById("root");
        document.scrollingElement.style.overflowAnchor = "none";
        root.innerHTML = '<div style="height:900px"></div>';
        const el = document.createElement(tag);
        el.setConfig(CONFIG);
        el.hass = makeHass(STATES);
        root.append(el);
        await frames2();
        window.scrollTo(0, 1e6);
        await frames2();
        const y = scrollY;
        const card = el.shadowRoot.querySelector("ha-card");
        const button = el.shadowRoot.querySelector("button");
        button?.focus({ preventScroll: true });
        let lowest = y;
        for (let i = 0; i < 10; i++) {
          el.hass = makeHass(STATES, i % 2 === 0);
          el.getBoundingClientRect();
          lowest = Math.min(lowest, scrollY);
          await frames2();
          lowest = Math.min(lowest, scrollY);
        }
        return { y, lowest, card: card === el.shadowRoot.querySelector("ha-card"), focus: !button || Boolean(el.shadowRoot.activeElement) };
      },
      { tag, CONFIG, STATES },
    );
    assert.ok(out.y > 0);
    assert.equal(out.lowest, out.y, tag);
    assert.ok(out.card && out.focus, tag);
  }
  await page.close();
});

test("the mini card comes back folded, and a preview waits to be seen", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(
    async ({ CONFIG, STATES }) => {
      const root = document.getElementById("root");
      const mini = document.createElement("darts-mini-card");
      mini.setConfig(CONFIG);
      mini.hass = makeHass(STATES);
      root.append(mini);
      await frames2();
      mini.shadowRoot.querySelector(".zoom").click();
      const open = Boolean(mini.shadowRoot.querySelector(".body"));
      mini.remove();
      root.append(mini);
      await frames2();
      const folded = !mini.shadowRoot.querySelector(".body");

      const picker = document.createElement("hui-card-picker");
      picker.attachShadow({ mode: "open" }).innerHTML = '<div style="height:3000px"></div>';
      root.append(picker);
      const config = customElements.get("darts-card").getStubConfig(makeHass({}));
      const preview = document.createElement("darts-card");
      preview.setConfig(config);
      preview.hass = makeHass(STATES);
      picker.shadowRoot.append(preview);
      await frames2();
      return { open, folded, waits: !preview._hass };
    },
    { CONFIG, STATES },
  );
  assert.deepEqual(out, { open: true, folded: true, waits: true });
  await page.close();
});

test("without options, and with empty lines in its lists, the card shows nothing made up", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(async (lists) => {
    const texts = [];
    for (const config of [{}, lists]) {
      const el = document.createElement("darts-card");
      el.setConfig(config);
      el.hass = makeHass({});
      document.getElementById("root").append(el);
      await frames2();
      texts.push(el.shadowRoot.querySelector("ha-card").textContent);
    }
    return texts;
  }, {"leaderboard": [null]});
  for (const text of out) assert.doesNotMatch(text, /undefined|NaN|null|€/);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("a match survives a reload, and a win is counted", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(async () => {
    const make = (config, states = {}) => {
      const el = document.createElement("darts-card");
      el.setConfig(config);
      el.hass = makeHass(states);
      document.getElementById("root").append(el);
      return el;
    };
    const hit = (el, s, m) => el.shadowRoot.querySelector(`[data-sector="${s}"][data-mult="${m}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    const config = { mode: "301", players: ["A"], leaderboard: [{ name: "A", wins_entity: "counter.a" }] };
    const el = make(config, { "counter.a": { state: "4", attributes: {} } });
    for (let i = 0; i < 5; i++) hit(el, 20, 3);
    const left = el.shadowRoot.querySelector(".score-big").textContent;
    hit(el, 1, 1);
    return { left, calls: calls.map((c) => c.join ? `${c[0]}.${c[1]}` : c) };
  });
  assert.equal(out.left, "1");
  assert.deepEqual(out.calls, ["counter.increment"]);
  await page.close();
});

test("a click elsewhere folds the mini card, and what was clicked stays under the pointer", { skip }, async () => {
  for (const overflowAnchor of ["auto", "none"]) {
    const page = await open();
    const at = await page.evaluate(
      async ({ CONFIG, STATES, overflowAnchor }) => {
        document.documentElement.style.overflowAnchor = overflowAnchor;
        const root = document.getElementById("root");
        const mini = document.createElement("darts-mini-card");
        mini.setConfig(CONFIG);
        mini.hass = makeHass(STATES);
        const next = document.createElement("button");
        next.id = "next";
        next.style.cssText = "display:block;height:40px;margin-bottom:3000px";
        root.append(mini, next);
        await frames2();
        mini.shadowRoot.querySelector(".zoom").click();
        await frames2();
        // Scrolled down: the unfolded card is above, out of sight or nearly.
        scrollTo(0, next.offsetTop - 20);
        await frames2();
        return { top: next.getBoundingClientRect().top, height: mini.offsetHeight, open: mini.open };
      },
      { CONFIG, STATES, overflowAnchor },
    );
    await page.click("#next");
    const after = await page.evaluate(async () => {
      await frames2();
      const mini = document.querySelector("darts-mini-card");
      const next = document.getElementById("next");
      return { top: next.getBoundingClientRect().top, height: mini.offsetHeight, open: mini.open, y: scrollY };
    });
    assert.deepEqual([at.open, after.open], [true, false]);
    assert.ok(after.height < at.height, "folded");
    // At the top of the page, there is nothing left to scroll.
    assert.ok(Math.abs(after.top - at.top) < 1 || after.y === 0, `${overflowAnchor}: moved from ${at.top} to ${after.top}`);
    await page.close();
  }
});

test("a list clicked elsewhere keeps its own place when the card folds", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(
    async ({ CONFIG, STATES }) => {
      const root = document.getElementById("root");
      const mini = document.createElement("darts-mini-card");
      mini.setConfig(CONFIG);
      mini.hass = makeHass(STATES);
      const list = document.createElement("div");
      list.style.cssText = "height:200px;overflow:auto;margin-bottom:3000px";
      list.innerHTML = '<div style="height:600px"></div><button style="height:40px">x</button><div style="height:600px"></div>';
      root.append(mini, list);
      await frames2();
      mini.shadowRoot.querySelector(".zoom").click();
      list.scrollTop = 560;
      await frames2();
      const at = list.scrollTop;
      list.querySelector("button").click();
      await frames2();
      return { open: mini.open, moved: list.scrollTop - at };
    },
    { CONFIG, STATES },
  );
  assert.deepEqual(out, { open: false, moved: 0 });
  await page.close();
});

test("a change of the body leaves the scene alone", { skip }, async () => {
  const page = await open();
  const kept = await page.evaluate(
    async ({ CONFIG, STATES }) => {
      const el = document.createElement("darts-card");
      el.setConfig(CONFIG);
      el.hass = makeHass(STATES);
      document.getElementById("root").append(el);
      await frames2();
      const scene = el.shadowRoot.querySelector(".scene");
      el._fill(el._content.className, { ...el._content, body: "<p>other</p>" });
      return Boolean(scene) && scene === el.shadowRoot.querySelector(".scene") && el.shadowRoot.querySelector("p").textContent === "other";
    },
    { CONFIG, STATES },
  );
  assert.equal(kept, true);
  await page.close();
});

test("two cards of one match play together, a dart is taken back, and a damaged copy is left out", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(async () => {
    // about:blank has no storage.
    const kept = new Map();
    Object.defineProperty(window, "localStorage", { value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) } });
    kept.set('darts-card:501:["A","B"]', JSON.stringify({ players: [{}, {}] }));
    const make = () => {
      const el = document.createElement("darts-card");
      el.setConfig({ players: ["A", "B"], leaderboard: [{ name: "A", wins_entity: "counter.a" }] });
      el.hass = makeHass({ "counter.a": { state: "1", attributes: {} } });
      document.getElementById("root").append(el);
      return el;
    };
    const [one, two] = [make(), make()];
    const hit = (el) => el.shadowRoot.querySelector('[data-sector="20"][data-mult="3"]').dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    hit(one);
    hit(two);
    const together = [one, two].map((el) => el._match.players[0].score);
    two.shadowRoot.querySelector("[data-undo]").click();
    const back = [one, two].map((el) => el._match.players[0].score);
    // A win taken back is taken off its counter.
    one._match.players[0].score = 60;
    hit(one);
    one.shadowRoot.querySelector("[data-undo]").click();
    return { together, back, counted: window.calls.map((c) => c[1]), again: one._match.players[0].score };
  });
  assert.deepEqual(out, { together: [381, 381], back: [441, 441], counted: ["increment", "decrement"], again: 60 });
  await page.close();
});

test("the board is played with the keyboard", { skip }, async () => {
  const page = await open();
  await page.evaluate(async () => {
    const el = document.createElement("darts-card");
    el.setConfig({ players: ["A", "B"] });
    el.hass = makeHass({});
    document.getElementById("root").append(el);
    await frames2();
    el.shadowRoot.querySelector('.seg[tabindex="0"]').focus();
  });
  for (const key of ["Enter", "ArrowRight", "ArrowDown", "ArrowDown", "ArrowDown", "Enter"]) await page.keyboard.press(key);
  const out = await page.evaluate(() => {
    const el = document.querySelector("darts-card");
    return { darts: el._match.turnDarts, stops: el.shadowRoot.querySelectorAll('.seg[tabindex="0"]').length, focus: el.shadowRoot.activeElement?.dataset.sector };
  });
  assert.deepEqual(out, { darts: ["T20", "DB"], stops: 1, focus: "25" });
  await page.close();
});

test("a dart thrown flies once: neither the theme nor the view opened again plays it again", { skip }, async () => {
  const page = await open();
  const out = await page.evaluate(async () => {
    const el = document.createElement("darts-card");
    el.setConfig({ players: ["Alex", "Sam"] });
    el.hass = window.makeHass({});
    document.getElementById("root").append(el);
    await window.frames2();
    const running = () => el.shadowRoot.getAnimations({ subtree: true });
    el.shadowRoot.querySelector('[data-sector="20"][data-mult="3"]').dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    const first = running().length;
    for (const anim of running()) anim.finish();
    await window.frames2();
    const seen = [first];
    const root = el.parentNode;
    el.remove();
    root.append(el);
    await window.frames2();
    seen.push(running().length);
    el.hass = window.makeHass({}, true);
    await window.frames2();
    seen.push(running().length);
    return seen;
  });
  assert.ok(out[0] > 0);
  assert.deepEqual(out.slice(1), [0, 0]);
  assert.deepEqual(page.errors, []);
  await page.close();
});

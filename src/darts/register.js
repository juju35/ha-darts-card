import { pickerDefine } from "../card-picker.js";
import { DartsCard } from "./card.js";
import { DartsCardEditor } from "./editor.js";
import { DartsMiniCard } from "./mini.js";

const DARTS_CARD_VERSION = "__VERSION__";

pickerDefine("darts-card-editor", DartsCardEditor);
for (const [type, Card] of [
  ["darts-card", DartsCard],
  ["darts-mini-card", DartsMiniCard],
]) {
  pickerDefine(type, Card);
  (window.customCards ??= []).push({
    type,
    version: DARTS_CARD_VERSION,
    name: type === "darts-card" ? "Darts" : "Darts Mini",
    preview: true,
    description: "Tap a dartboard to score 301, 501 or Cricket and keep a household leaderboard",
    documentationURL: "https://github.com/juju35/ha-darts-card",
  });
}

console.info(`%c HA-DARTS-CARD %c v${DARTS_CARD_VERSION} `, "background:#15803d;color:#fff;font-weight:700", "");

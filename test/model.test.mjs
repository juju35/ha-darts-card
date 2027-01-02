import assert from "node:assert/strict";
import { test } from "node:test";
import { mod } from "./source.mjs";

const { scoreHit, createMatch, applyDart, threeDartAvg, normalizeConfig } = mod;

test("501 scoring, turn rotation, and checkout", () => {
  const m = createMatch(["Alex", "Sam"], "301");
  applyDart(m, 20, 3);
  applyDart(m, 20, 3);
  applyDart(m, 20, 3);
  assert.equal(m.players[0].score, 121);
  assert.equal(m.turn, 1);
  assert.equal(threeDartAvg(m.players[0]), 180);
  assert.equal(scoreHit(25, 2), 50);
});

test("Cricket marks and normalizeConfig defaults", () => {
  const m = createMatch(["Alex", "Sam"], "cricket");
  applyDart(m, 20, 3);
  applyDart(m, 20, 1);
  assert.equal(m.players[0].marks[20], 3);
  assert.equal(m.players[0].score, 20);
  const cfg = normalizeConfig({ layout: "bad", mode: "999" });
  assert.equal(cfg.layout, "board");
  assert.equal(cfg.mode, "501");
});

test("a bust gives back the score of the start of the turn", () => {
  const m = createMatch(["Alex", "Sam"], "301");
  for (const [s, x] of [[20, 3], [20, 3], [20, 3], [0, 1], [0, 1], [0, 1], [20, 3], [20, 3], [20, 1]]) applyDart(m, s, x);
  assert.equal(m.players[0].score, 121);
  assert.equal(m.turn, 1);
  assert.equal(normalizeConfig({ layout: "cricket" }).mode, "cricket");
});

test("a saved turn must have the scores needed to restore a bust", () => {
  const match = createMatch(["Alex"], "301");
  applyDart(match, 20, 3);
  assert.ok(mod.readMatch(match, ["Alex"]));
  delete match.turnStart;
  assert.equal(mod.readMatch(match, ["Alex"]), null);
});

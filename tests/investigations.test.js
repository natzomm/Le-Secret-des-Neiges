import test from "node:test";
import assert from "node:assert/strict";
import {
  seated,
  projected,
  viewers,
  bits,
  valueOf,
  decoded,
  emptyBoard,
  samples,
  specimens,
  recognized,
  foundCache,
  adjacent,
  points,
  trails,
  validTrail,
  recordExperiment,
  opened,
  progress,
  resetPhase,
  experiments,
  migrateBoards,
} from "../src/investigations.js";
import { canPlay, solution } from "../src/logic.js";
import { pages } from "../src/clues.js";
global.window = {};
await import("../config.js");
const { freshBoards, cfg } = await import("../src/data.js");
const { board } = await import("../src/puzzles.js");
const { previous, newGame } = await import("../src/state.js");

function permutations(ids) {
  if (!ids.length) return [[]];
  return ids.flatMap((id) =>
    permutations(ids.filter((v) => v !== id)).map((p) => [id, ...p]),
  );
}
test("Cinéma • une seule rangée sur 120 et un décodage en deux étapes", () => {
  const all = permutations([0, 1, 2, 3, 4]);
  assert.equal(all.length, 120);
  assert.deepEqual(all.filter(seated), [[0, 1, 2, 3, 4]]);
  assert.deepEqual(bits, [16, 8, 4, 2, 1]);
  assert.deepEqual(
    viewers.map((v) => v[2]),
    ["01110", "00101", "01001", "00111", "00101"],
  );
  assert.deepEqual(
    viewers.map((v) => valueOf(v[2])),
    [14, 5, 9, 7, 5],
  );
  const b = emptyBoard(5);
  b.letters = [..."NEIGE"];
  assert.ok(!projected(b));
  b.seats = [0, 1, 2, 3, 4];
  assert.ok(!projected(b));
  b.values = ["14", "5", "9", "7", "5"];
  assert.ok(decoded(b));
  assert.ok(!projected(b));
  b.phase = 2;
  assert.ok(projected(b));
  b.values[0] = "13";
  assert.ok(!projected(b));
  b.values[0] = "14";
  resetPhase(5, b);
  assert.ok(decoded(b));
  assert.ok(!projected(b));
});
test("Lac • la signature et un seul des quatre relevés donnent accès à la piste", () => {
  const b = emptyBoard(11);
  assert.ok(!recognized(b));
  b.name = [..."LOUP"];
  assert.equal(new Set(samples).size, 4);
  assert.deepEqual(
    samples.map((_, choice) => recognized({ ...b, choice })),
    [false, false, false, true],
  );
  assert.equal(specimens[samples[3]][0], "Loup");
  b.choice = 3;
  b.phase = 2;
  b.path = [0, 1, 3, 4, 5, 7, 8, 10];
  assert.ok(foundCache(b));
  resetPhase(11, b);
  assert.deepEqual(b.path, [0]);
  assert.ok(recognized(b));
  assert.equal(b.phase, 2);
});
test("Lac • tous les chemins simples, un seul compatible avec l’aller, les lieux et l’espèce", () => {
  const routes = [];
  function walk(p) {
    if (p.at(-1) === 10) {
      routes.push(p);
      return;
    }
    for (let n = 0; n < points.length; n++)
      if (!p.includes(n) && adjacent(p.at(-1), n)) walk([...p, n]);
  }
  walk([0]);
  assert.ok(routes.length > 10);
  const solutions = routes.filter((p) => validTrail(p, 2));
  assert.deepEqual(solutions, [[0, 1, 3, 4, 5, 7, 8, 10]]);
  assert.ok(!validTrail([0, 1, 3, 5, 7, 8, 10], 2)); // renard
  assert.ok(!validTrail([0, 1, 3, 4, 5, 6, 7, 8, 10], 2)); // retour
  assert.ok(!validTrail([0, 1, 3, 4, 8, 10], 2)); // raccourci
  assert.equal(
    new Set(trails.map(([a, b]) => [a, b].sort().join())).size,
    trails.length,
  );
  assert.equal(new Set(trails.map((t) => t[2])).size, 4);
});
test("Balance • écarte les pesées fortuites et exige les trois constats même avec le code", () => {
  const b = emptyBoard(6);
  b.digits = [4, 2, 3];
  assert.ok(!opened(b));
  for (const pans of [
    [[], []],
    [[0], [0]],
    [
      [1, 1, 1],
      [2, 2],
    ],
    [[1, 1, 1, 2], [4]],
    [[3], [1, 1, 2]],
  ]) {
    b.pans = pans;
    assert.equal(recordExperiment(b), false);
  }
  for (const i of [2, 0, 1]) {
    const e = experiments[i];
    b.pans = [e.right, [...e.left].reverse()];
    assert.ok(recordExperiment(b));
    assert.equal(recordExperiment(b), false);
    assert.equal(opened(b), i === 1);
  }
  const codes = [];
  for (let n = 0; n < 1000; n++) {
    b.digits = [...String(n).padStart(3, "0")].map(Number);
    if (opened(b)) codes.push(n);
  }
  assert.deepEqual(codes, [423]);
  resetPhase(6, b);
  assert.deepEqual(b.observed, [true, true, true]);
  assert.ok(!opened(b));
});
test("Balance • les trois équations admettent un seul triplet de chiffres", () => {
  const answers = [];
  for (let a = 0; a < 10; a++)
    for (let b = 0; b < 10; b++)
      for (let c = 0; c < 10; c++)
        if (a === 2 * b && a + b + c === 9 && a + c === 7)
          answers.push([a, b, c]);
  assert.deepEqual(answers, [[4, 2, 3]]);
});
test("Aides • trois niveaux par étape, aucun niveau ancien transféré à l’étape suivante", () => {
  const p = newGame(4);
  for (const i of [5, 6, 11])
    for (let n = 0; n < pages[i].length; n++) {
      progress(p, i, n);
      assert.equal(p.hints[i], 0);
      assert.equal(pages[i][n].length, 5);
      assert.equal(new Set(pages[i][n].slice(2)).size, 3);
      p.hints[i] = 3;
    }
});
test("Sauvegarde v1 • seuls les trois anciens plateaux sont adaptés, la progression est intacte", () => {
  for (const done of [
    [0, 1, 4, 10],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  ]) {
    const p = newGame(4);
    p.done = done;
    p.end = done.includes(14);
    p.boards[5] = [1, 0, 1, 1];
    p.boards[6] = { pans: [[0], [1]], digits: [1, 2, 3] };
    p.boards[11] = [2, 0, 1];
    p.hints.fill(2);
    p.found = [0, 1, 2, 3];
    p.scene = p.end ? 7 : 2;
    p.notes = [1, 2];
    const before = JSON.stringify(p);
    window.localStorage = { getItem: () => before };
    const after = previous();
    assert.deepEqual(after.done, done);
    assert.equal(after.end, p.end);
    assert.equal(after.scene, p.scene);
    assert.deepEqual(after.boards[6].digits, [1, 2, 3]);
    for (let j = 0; j < 15; j++) {
      if (![5, 6, 11].includes(j)) {
        assert.deepEqual(p.boards[j], after.boards[j]);
        assert.equal(after.hints[j], 2);
      } else {
        assert.equal(after.boards[j].revision, 2);
        assert.equal(after.hints[j], 0);
      }
    }
    assert.deepEqual(migrateBoards(JSON.parse(JSON.stringify(after))), after);
  }
});
test("Chalet • les 127 sous-ensembles incomplets restent bloqués même si le code est connu", () => {
  const f = [1, 3, 5, 7, 9, 11, 13];
  for (let mask = 0; mask < 128; mask++) {
    const done = f.filter((_, i) => mask & (1 << i));
    assert.equal(
      canPlay(done, 14) && solution(14, [1, 1, 0, 7], cfg),
      mask === 127,
    );
  }
  assert.equal(canPlay([1, 1, 3, 5, 7, 9, 11], 14), false);
});
test("Pas de réponses automatiques sur les panneaux ni d’anciennes consignes", () => {
  const p = newGame(0);
  for (const i of [5, 6, 11]) {
    const html = board(i, p);
    assert.doesNotMatch(
      html,
      /lentille|miroir|NEIGE|423|vers le nord|biscuit pèse/i,
    );
    if (i === 11) assert.doesNotMatch(html, /loup/i);
    assert.ok(!solution(i, p.boards[i], cfg));
  }
});

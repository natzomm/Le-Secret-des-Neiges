import test from "node:test";
import assert from "node:assert/strict";
global.window = {};
await import("../config.js");
const { freshBoards, cfg, cypher } = await import("../src/data.js");
const {
  solution,
  canPlay,
  solveIce,
  slide,
  rocks,
  decipher,
  endCode,
  network,
  wires,
  toggle,
  turn,
} = await import("../src/logic.js");
const { village, interior, walkable, route, destinations } =
  await import("../src/scenes.js");
test("15 plateaux non résolus puis 15 solutions", () => {
  const boards = freshBoards();
  const good = [
    [1, 3, 2, 0],
    [0, 1, 2, 3],
    1,
    [0, 1, 2, 3],
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    {
      phase: 2,
      seats: [0, 1, 2, 3, 4],
      values: ["14", "5", "9", "7", "5"],
      letters: [..."NEIGE"],
    },
    { digits: [4, 2, 3], observed: [true, true, true] },
    [0, 1, 2, 3, 4, 5, 6],
    wires(),
    Array(9).fill(1),
    40,
    { phase: 2, name: [..."LOUP"], choice: 3, path: [0, 1, 3, 4, 5, 7, 8, 10] },
    [0, 1, 2],
    3,
    [1, 1, 0, 7],
  ];
  for (const [i, b] of boards.entries()) {
    assert.equal(solution(i, b, cfg), false, "départ " + i);
    assert.equal(solution(i, good[i], cfg), true, "solution " + i);
  }
  assert.equal(solution(0, [null, 0, 1, 2], cfg), false);
  assert.equal(decipher(cypher, 3), "LE BANC GARDE UN SOUVENIR");
  assert.equal(endCode(cfg), "1107");
});
test("les doubles énigmes et le chalet restent verrouillés", () => {
  const fr = [1, 3, 5, 7, 9, 11, 13];
  for (const j of fr) {
    assert.equal(canPlay([], j), false);
    assert.equal(canPlay([j - 1], j), true);
    assert.equal(
      canPlay(
        fr.filter((k) => j !== k),
        14,
      ),
      false,
    );
  }
  assert.ok(canPlay(fr, 14));
});
test("les fils sont des rotations de la solution, les lampes sont réversibles", () => {
  const boards = freshBoards();
  for (const [i, m] of boards[8].entries())
    assert.ok(
      [m, turn(m), turn(turn(m)), turn(turn(turn(m)))].includes(wires()[i]),
    );
  assert.equal(network(wires()).size, 25);
  const broken = wires();
  broken[0] = 1;
  assert.equal(network(broken).size, 1);
  assert.deepEqual(
    [0, 2, 3, 4, 7, 8].reduce(toggle, boards[9]),
    Array(9).fill(1),
  );
});
test("glace • 11 mouvements minimum, toutes les positions récupérables", () => {
  const paths = solveIce(rocks);
  assert.equal(paths.get(40).length, 11);
  assert.equal(
    paths.get(40).reduce((p, d) => slide(p, d, rocks), 72),
    40,
  );
  for (const p of paths.keys()) assert.ok(solveIce(rocks, p).has(40));
});
test("accès à tous les objets depuis chaque entrée et collision des décors", () => {
  for (const scene of [0, 1, 2, 3, 4, 7]) {
    const objs = scene ? interior(scene) : village;
    const start = scene ? { x: 720, y: 674 } : { x: 1520, y: 1170 };
    assert.ok(walkable(scene, objs, start.x, start.y));
    for (const o of objs) {
      if (o.r)
        assert.ok(!walkable(scene, objs, o.x, o.base), "obstacle " + o.key);
      if (!o.id) continue;
      const dest = { x: o.ax, y: o.ay };
      const path = route(scene, objs, start, dest);
      const last = path.at(-1) || start;
      assert.ok(Math.hypot(last.x - o.ax, last.y - o.ay) < 45, "accès " + o.id);
      for (const node of path) assert.ok(walkable(scene, objs, node.x, node.y));
    }
    if (scene > 0 && scene < 5)
      for (let k = 0; k < 2; k++)
        assert.ok(objs.some((o) => o.id === "p" + (scene * 2 + k)));
  }
  for (const id of destinations) assert.ok(village.find((o) => o.id === id));
});

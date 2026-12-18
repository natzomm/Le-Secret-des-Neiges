import { projected, opened, foundCache } from "./investigations.js";
// N, E, S, O. Un connecteur est un masque des quatre directions.
export const dirs = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
export const turn = (mask) => ((mask << 1) & 15) | (mask >> 3);
export function network(grid, n = 5) {
  const lit = new Set(),
    queue = [0];
  while (queue.length) {
    const i = queue.pop();
    if (lit.has(i)) continue;
    lit.add(i);
    for (const [d, [dx, dy]] of dirs.entries()) {
      const x = (i % n) + dx,
        j = i + dx + n * dy;
      if (
        x >= 0 &&
        x < n &&
        grid[i] & (1 << d) &&
        grid[j] & (1 << ((d + 2) % 4))
      )
        queue.push(j);
    }
  }
  return lit;
}
export function wires() {
  const g = Array(25).fill(0);
  for (const path of [
    [0, 1, 6, 7, 2, 3, 4],
    [6, 5, 10, 15, 16, 21, 20],
    [10, 11, 12, 17, 18, 19, 24],
    [12, 13, 8, 9, 14],
    [18, 23, 22],
  ]) {
    path.slice(1).forEach((j, k) => {
      const i = path[k],
        d = [-5, 1, 5, -1].indexOf(j - i);
      g[i] |= 1 << d;
      g[j] |= 1 << ((d + 2) % 4);
    });
  }
  return g;
}
export function toggle(bits, i) {
  return bits.map((b, k) =>
    Math.abs((i % 3) - (k % 3)) +
      Math.abs(Math.floor(i / 3) - Math.floor(k / 3)) <=
    1
      ? 1 - b
      : b,
  );
}
export const baseLights = [0, 2, 3, 4, 7, 8].reduce(toggle, Array(9).fill(1));
export const iceN = 9;
export function slide(pos, d, rocks, n = iceN, target = 40) {
  let p = pos;
  while (p !== target) {
    const [dx, dy] = dirs[d],
      x = (p % n) + dx,
      j = p + dx + dy * n;
    if (x < 0 || x >= n || j < 0 || j >= n * n || rocks.includes(j)) break;
    p = j;
  }
  return p;
}
export function solveIce(rocks, start = 72) {
  const paths = new Map([[start, []]]);
  for (const [p, seq] of paths) {
    for (let d = 0; d < 4; d++) {
      const q = slide(p, d, rocks);
      if (!paths.has(q)) paths.set(q, [...seq, d]);
    }
  }
  return paths;
}
export const decipher = (msg, shift) =>
  msg.replace(/[A-Z]/g, (c) =>
    String.fromCharCode(((c.charCodeAt(0) - 65 - shift + 26) % 26) + 65),
  );
export function endCode(cfg) {
  const [, m, a] = cfg.rencontre.split("-").map(Number),
    [, n, b] = cfg.ensemble.split("-").map(Number);
  return [a + b, Math.abs(m - n)].map((i) => ("0" + i).slice(-2)).join("");
}
export const dateText = (d) =>
  new Date(d + "T12:00:00")
    .toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .replace(/^1 /, "1er ");
export const rocks = [
  0, 8, 11, 17, 19, 25, 28, 39, 46, 47, 50, 52, 60, 61, 68, 75,
];
export const sorted = (b) => b.every((v, i) => i === v);
export function canPlay(done, i) {
  return i === 14
    ? [1, 3, 5, 7, 9, 11, 13].every((j) => done.includes(j))
    : i % 2 === 0 || done.includes(i - 1);
}
export function solution(i, b, cfg) {
  switch (i) {
    case 0:
      return [0, 1, 2, 3].every((id) => b.includes(id));
    case 2:
      return b === Number(cfg.rencontre.slice(-2));
    case 5:
      return projected(b);
    case 6:
      return opened(b);
    case 8:
      return network(b).size === 25;
    case 9:
      return b.every(Boolean);
    case 10:
      return b === 40;
    case 11:
      return foundCache(b);
    case 13:
      return b === 3;
    case 14:
      return b.join("") === endCode(cfg);
    default:
      return sorted(b);
  }
}

import { places, npcs, faces, decor } from "./data.js";
export const width = 3080,
  height = 2120;
export const rooms = [
  "",
  "biblio",
  "cine",
  "four",
  "atelier",
  "",
  "",
  "chalet",
];
export const doors = [
  [1540, 1020],
  [1070, 835],
  [1970, 790],
  [785, 1300],
  [2290, 1240],
  [705, 1720],
  [2370, 1695],
  [1550, 442],
];
export const destinations = [
  "tree",
  "door1",
  "door2",
  "door3",
  "door4",
  "p10",
  "p12",
  "door7",
];
// World coordinates are projected screen coordinates. All anchors sit at the feet.
function outside() {
  const a = [];
  function add(
    key,
    x,
    y,
    h,
    r,
    ry = r * 0.55,
    id = "",
    label = "",
    extra = {},
  ) {
    const entity = {
      key,
      x,
      y,
      h,
      r,
      ry,
      id,
      label,
      ax: x,
      ay: y + ry + 34,
      base: y - ry * 0.37,
      ...extra,
    };
    a.push(entity);
    return entity;
  }
  const prop = (i, ...rest) => add("o" + i, ...rest);
  const npc = (i, x, y, h = 100) =>
    add("a" + faces[i], x, y, h, 27, 17, "npc" + i, npcs[i], { animal: true });
  for (const i of [1, 2, 3, 4, 7]) {
    const [x, y] = doors[i],
      h = i === 7 ? 374 : 349;
    add("m" + (i === 7 ? 4 : i - 1), x, y, h, 164, 88, "door" + i, places[i], {
      ax: x - 67,
      ay: y + 38,
      base: y - 62,
      house: true,
      markX: x - 69,
      markY: y - 75,
    });
    prop(2, x - 197, y + 17, 145, 20);
    prop(1, x + 167, y - 18, 179, 49);
    prop(11, x + 128, y + 7, 69, 34);
    prop(5, x + 65, y + 16, 60, 28);
  }
  for (const [x, y, h, m] of [
    [420, 572, 314, 5],
    [866, 395, 305, 2],
    [2180, 390, 310, 5],
    [2640, 660, 350, 2],
    [405, 1030, 292, 5],
    [2650, 1070, 275, 5],
    [1220, 1650, 275, 5],
    [1790, 1730, 293, 2],
    [1550, 2070, 310, 5],
    [2770, 1530, 271, 5],
  ]) {
    add("m" + m, x, y, h, h * 0.46, h * 0.23, "", "", {
      house: true,
      base: y - 56,
      flip: true,
    });
    prop(1, x - h * 0.49, y + 8, 170, 45);
    prop(8, x + 108, y + 36, 89, 52, 21);
  }
  prop(0, 1540, 1020, 306, 95, 52, "tree", "Grand sapin", {
    markY: 882,
    base: 996,
  });
  prop(3, 1265, 1020, 110, 24, 16, "find0", decor[0][0]);
  prop(6, 1770, 1210, 94, 50, 24, "find1", decor[1][0]);
  prop(10, 1880, 957, 126, 37, 24, "find2", decor[2][0]);
  prop(5, 1315, 1275, 91, 42, 21, "find3", decor[3][0]);
  npc(0, 1670, 1085, 83);
  prop(7, 1460, 1365, 132, 28, 16, "map", "Plan du village");
  prop(9, 1130, 1220, 188, 89, 43, "stall", "Chocolat chaud");
  prop(9, 1980, 1450, 184, 80, 40);
  for (const [x, y] of [
    [1195, 1102],
    [1820, 1090],
    [1400, 800],
    [1690, 798],
    [1410, 1500],
    [1670, 1500],
    [422, 1440],
    [935, 1580],
    [2200, 1520],
    [2560, 1760],
    [1400, 515],
    [1740, 510],
    [1020, 1795],
    [575, 750],
    [2380, 835],
  ])
    prop(2, x, y, 163, 19);
  for (const [x, y, flip] of [
    [1240, 1350],
    [1840, 1360, 1],
    [1760, 910, 1],
    [1310, 908],
    [957, 1031, 1],
    [1005, 1450],
    [1975, 1215],
    [2080, 995, 1],
    [2275, 1800, 1],
    [917, 1492, 1],
    [1285, 545],
    [1780, 545, 1],
    [2520, 1300],
    [1520, 1620, 1],
  ])
    prop(8, x, y, 94, 56, 24, "", "", { flip });
  for (const [x, y, h] of [
    [950, 1160, 210],
    [1880, 1325, 170],
    [1350, 935, 142],
    [1715, 950, 136],
    [2020, 1160, 210],
    [1100, 1480, 160],
    [1820, 589, 211],
    [1250, 605, 190],
    [2450, 860, 212],
    [2340, 570, 236],
    [620, 855, 275],
    [480, 1290, 199],
    [1410, 1840, 218],
    [1930, 1840, 188],
    [1690, 1820, 222],
    [1460, 1690, 160],
    [818, 1004, 165],
    [1270, 782, 190],
    [2280, 1435, 183],
    [2380, 1490, 222],
    [2600, 1540, 196],
    [2620, 1720, 216],
    [2180, 1810, 195],
    [2450, 1930, 218],
    [1000, 1690, 164],
    [1030, 1900, 200],
    [360, 1660, 192],
    [530, 1520, 155],
    [602, 1495, 115],
    [650, 1920, 180],
    [450, 1850, 200],
  ])
    prop(1, x, y, h, h * 0.255);
  for (const [x, y] of [
    [1140, 1260],
    [1870, 1350],
    [1180, 1480],
    [1700, 1480],
    [1350, 570],
    [1950, 900],
    [2650, 1210],
    [448, 788],
    [1510, 1720],
    [1290, 1795],
    [2300, 765],
  ])
    prop(11, x, y, 60, 34);
  // Ice rim & clearing
  add("", 636, 1733, 0, 290, 142, "", "", { base: 1733, water: true });
  prop(6, 681, 1600, 88, 43, 20, "p10", "Traverser le lac", { ay: 1555 });
  prop(11, 911, 1810, 93, 55, 26, "p11", "Empreintes", { ax: 998, ay: 1825 });
  npc(5, 800, 1540);
  prop(7, 513, 1430, 112, 22, 12, "map", "Plan du village");
  add("a12", 2370, 1695, 123, 33, 18, "p12", "Louve", { animal: true });
  add("a14", 2270, 1660, 88, 28, 15, "fox", "Renard", { animal: true });
  add("a13", 2460, 1654, 102, 25, 15, "deer", "Cerf", { animal: true });
  prop(4, 2605, 1870, 139, 74, 27, "p13", "Vieux banc");
  prop(7, 2150, 1620, 102, 26, 12, "map", "Plan du village");
  let seed = 814;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 3; j++) {
    for (let x = 0; x < width + 120; x += 110 + rand() * 65) {
      prop(1, x, 50 + j * 74 + rand() * 50, 160 + rand() * 131, 37);
      prop(
        1,
        x + 40,
        height + 136 - j * 78 + rand() * 42,
        155 + rand() * 110,
        38,
      );
    }
    for (let y = 310; y < height; y += 130 + rand() * 30) {
      prop(1, j * 64 + rand() * 46, y, 180 + rand() * 116, 39);
      prop(1, width - j * 71 - rand() * 45, y, 175 + rand() * 125, 39);
    }
  }
  return a;
}
export const village = outside();
const spots = {
  1: [
    [143, 490, 360, 600, "Calendrier"],
    [1250, 361, 1150, 585, "Étagère"],
    [770, 505],
  ],
  2: [
    [126, 377, 335, 551, "Guichet"],
    [1190, 269, 1070, 475, "Projecteur"],
    [742, 425],
  ],
  3: [
    [232, 209, 397, 382, "Balance"],
    [1010, 202, 997, 391, "Four à biscuits"],
    [708, 414],
  ],
  4: [
    [124, 261, 321, 477, "Établi"],
    [1300, 225, 1095, 458, "Machine à lumières"],
    [740, 399],
  ],
  7: [[1250, 466, 1139, 533, "Ouvrir le cadeau"]],
};
export function interior(i) {
  const a = spots[i].map(([x, y, ax, ay, label], j) =>
    j === 2
      ? {
          x,
          y,
          h: 155,
          base: y - 8,
          r: 44,
          ry: 22,
          key: "a" + faces[i],
          id: "npc" + i,
          label: npcs[i],
          animal: true,
          ax: x,
          ay: y + 60,
        }
      : {
          x,
          y,
          h: 0,
          base: y,
          ax,
          ay,
          id: i === 7 ? "gift" : "p" + (i * 2 + j),
          label,
          markY: i === 7 ? y - 158 : undefined,
          area: i === 7 ? 150 : 129,
        },
  );
  if (i === 3)
    for (const [j, [x, y, ax, ay]] of [
      [57, 333, 315, 500],
      [554, 130, 570, 345],
      [1320, 267, 1160, 485],
    ].entries())
      a.push({
        x,
        y,
        h: 0,
        base: y,
        ax,
        ay,
        id: "note" + j,
        label: "Mot de cuisine",
        area: 59,
      });
  a.push({
    x: 720,
    y: 754,
    h: 0,
    base: 760,
    id: "exit",
    label: "Sortir",
    ax: 720,
    ay: 725,
    area: 90,
  });
  return a;
}
export function walkable(scene, objects, x, y) {
  if (scene) {
    const cutoff =
      [0, 466, 339, 305, 311, 0, 0, 359][scene] +
      Math.max(0, Math.abs(x - 720) - 180) * (scene === 2 ? 0.71 : 0.41);
    if (x < 129 || x > 1311 || y < cutoff || y > 770) return false;
    if (scene === 1 && x < 330 && y > 515) return false;
    if (scene === 7 && x > 1175 && y < 525) return false;
  } else if (x < 200 || x > width - 200 || y < 289 || y > height - 125)
    return false;
  for (const o of objects) {
    if (!o.r || Math.abs(x - o.x) > o.r + 12) continue;
    if (o.house) {
      if (y > o.y - o.ry * 1.72 && y < o.y + 7 - Math.abs(x - o.x) * 0.18)
        return false;
    } else if (
      ((x - o.x) / (o.r + 10)) ** 2 + ((y - o.base) / (o.ry + 8)) ** 2 <
      1
    )
      return false;
  }
  return true;
}
// A* with eight neighbours. A blocked click resolves to the closest reachable point.
export function route(scene, objects, player, goal) {
  const step = 16,
    map = new Map(),
    open = [];
  const root = { x: player.x, y: player.y, g: 0, f: 0 };
  let best = root,
    dist = Infinity;
  const key = (x, y) => Math.round(y / step) * 300 + Math.round(x / step);
  const blocked = new Set();
  open.push(root);
  map.set(key(root.x, root.y), root);
  while (open.length && map.size < 27000) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[k].f) k = i;
    const node = open[k];
    open[k] = open.at(-1);
    open.pop();
    if (node.closed) continue;
    node.closed = true;
    const d = Math.hypot(node.x - goal.x, node.y - goal.y);
    if (d < dist) {
      best = node;
      dist = d;
    }
    if (d < step) break;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const x = node.x + dx * step,
          y = node.y + dy * step,
          g = node.g + step * (dx && dy ? 1.414 : 1),
          id = key(x, y);
        if (blocked.has(id) || map.get(id)?.g <= g) continue;
        if (!walkable(scene, objects, x, y)) {
          blocked.add(id);
          continue;
        }
        if (dx && dy && !walkable(scene, objects, x - dx * 8, y - dy * 8))
          continue;
        const next = {
          x,
          y,
          g,
          f: g + 1.12 * Math.hypot(goal.x - x, goal.y),
          parent: node,
        };
        map.set(id, next);
        open.push(next);
      }
  }
  const path = [];
  for (let n = best; n.parent; n = n.parent) path.unshift(n);
  return path;
}

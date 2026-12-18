// Les identifiants sont ceux de la première version du jeu.
export const revised = [5, 6, 11];
export const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const viewers = [
  ["Lapin", "a0", "01110", "Je suis juste à gauche du renard."],
  ["Renard", "a14", "00101", "Le pingouin n’est pas à côté du lapin."],
  ["Loup", "a12", "01001", "Ma place est exactement au milieu."],
  ["Hibou", "a10", "00111", "Je suis assis à droite du loup."],
  ["Pingouin", "a4", "00101", "J’occupe l’une des deux extrémités."],
];
export const bits = [16, 8, 4, 2, 1];
export const valueOf = (pattern) =>
  bits.reduce((n, w, i) => n + (pattern[i] === "1" ? w : 0), 0);
export function seated(order) {
  const [rabbit, fox, wolf, owl, penguin] = viewers.map((_, id) =>
    order.indexOf(id),
  );
  return (
    order.length === 5 &&
    new Set(order).size === 5 &&
    order.every((id) => !!viewers[id]) &&
    wolf === 2 &&
    rabbit + 1 === fox &&
    [0, 4].includes(penguin) &&
    owl > wolf &&
    Math.abs(penguin - rabbit) !== 1
  );
}
export function decoded(b) {
  return (
    seated(b.seats) &&
    b.seats.every((id, i) => Number(b.values[i]) === valueOf(viewers[id][2]))
  );
}
export function projected(b) {
  return (
    b.phase === 2 &&
    decoded(b) &&
    b.letters.join("") === b.values.map((v) => alphabet[Number(v) - 1]).join("")
  );
}

export const weights = [4, 2, 3, 7, 9];
export const mass = (pan) => pan.reduce((n, id) => n + weights[id], 0);
export const experiments = [
  {
    task: "Combien de biscuits équilibrent un pain d’épices ?",
    left: [0],
    right: [1, 1],
    result: "Un pain d’épices équilibre deux biscuits.",
  },
  {
    task: "Pèse une pâtisserie de chaque sorte face au poids de 9.",
    left: [0, 1, 2],
    right: [4],
    result: "Les trois pâtisseries réunies équilibrent le poids de 9.",
  },
  {
    task: "Vérifie si un pain d’épices et une canne équilibrent le poids de 7.",
    left: [0, 2],
    right: [3],
    result: "Un pain d’épices et une canne équilibrent le poids de 7.",
  },
];
const matches = (a, b) =>
  a.length === b.length && [...a].sort().join() === b.join();
export function recordExperiment(b) {
  const [a, c] = b.pans;
  if (mass(a) !== mass(c)) return false;
  const j = experiments.findIndex(
    ({ left, right }) =>
      (matches(a, left) && matches(c, right)) ||
      (matches(c, left) && matches(a, right)),
  );
  if (j < 0 || b.observed[j]) return false;
  b.observed[j] = true;
  return true;
}
export const allRecorded = (b) =>
  experiments.every((_, i) => b.observed?.[i] === true);
export const opened = (b) =>
  allRecorded(b) && b.digits.join("") === weights.slice(0, 3).join("");

export const specimens = [
  [
    "Renard",
    "a14",
    "Quatre doigts serrés, fines griffes. Le coussinet est étroit et pointu.",
  ],
  [
    "Chat",
    "etude0",
    "Quatre doigts ronds, sans griffe visible. Le coussinet a trois lobes.",
  ],
  [
    "Loup",
    "a12",
    "Quatre doigts écartés, de fortes griffes. Le coussinet est large et arrondi.",
  ],
  [
    "Lièvre",
    "etude1",
    "Deux longs pieds en avant et deux petites pattes en décalé à l’arrière.",
  ],
];
export const identity = "LOUP";
export const samples = [1, 3, 0, 2];
export const identifies = (b) => b.name.join("") === identity;
export const recognized = (b) =>
  identifies(b) && specimens[samples[b.choice]]?.[0].toUpperCase() === identity;
export const trailLetter =
  "« J’ai quitté la luge pour le grand sapin. Plus loin, une lumière m’a guidé. J’ai contourné la pierre, puis franchi l’eau pour gagner ma cache. Jamais deux fois au même endroit. »";
// Les carrefours sans nom ne figurent pas dans la lettre. Chaque piste est
// dessinée dans son sens de marche, même quand elle revient vers le départ.
export const points = [
  [56, 202, "Luge", "o6"],
  [190, 185],
  [164, 337],
  [310, 63, "Sapin", "o1"],
  [466, 66],
  [346, 206, "Lanterne", "o2"],
  [331, 347, "Panneau", "o7"],
  [508, 330, "Rocher", "o11"],
  [604, 124, "Pont", "etude2"],
  [713, 339],
  [738, 173, "Cache", "o5"],
];
export const trails = [
  [0, 1, 2],
  [0, 2, 2],
  [2, 1, 1],
  [2, 6, 3],
  [1, 3, 2],
  [1, 6, 2],
  [5, 1, 2],
  [3, 4, 2],
  [3, 5, 0],
  [4, 5, 2],
  [4, 8, 2],
  [6, 5, 2],
  [7, 6, 2],
  [5, 7, 2],
  [7, 8, 2],
  [8, 9, 2],
  [9, 10, 0],
  [8, 10, 2],
];
export function adjacent(a, b) {
  return trails.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}
export function validTrail(path, kind) {
  if (path[0] !== 0 || path.at(-1) !== 10 || new Set(path).size !== path.length)
    return false;
  const milestones = path.filter((i) => points[i]?.[2]);
  return (
    milestones.join() === "0,3,5,7,8,10" &&
    path
      .slice(1)
      .every((p, i) =>
        trails.some(([a, b, k]) => a === path[i] && b === p && k === kind),
      )
  );
}
export const foundCache = (b) =>
  b.phase === 2 && recognized(b) && validTrail(b.path, samples[b.choice]);
export const emptyBoard = (i) => {
  const shared = { revision: 2, phase: 0, history: [] };
  if (i === 5)
    return {
      ...shared,
      seats: [3, 4, 0, 1, 2],
      read: [],
      values: Array(5).fill(""),
      letters: Array(5).fill(""),
    };
  if (i === 6)
    return {
      ...shared,
      pans: [[], []],
      digits: [0, 0, 0],
      observed: [false, false, false],
    };
  if (i === 11)
    return { ...shared, name: Array(4).fill(""), choice: null, path: [0] };
};
export function migrateBoards(p) {
  for (const i of revised) {
    const old = p.boards[i];
    if (old?.revision === 2) continue;
    const b = emptyBoard(i);
    if (i === 6 && old?.digits?.length === 3) {
      b.digits = old.digits;
      if (old.pans?.length === 2) b.pans = old.pans;
    }
    if (p.done.includes(i)) {
      if (i === 6) b.observed.fill(true);
      b.phase = i === 6 ? 3 : 2;
    }
    p.boards[i] = b;
    p.hints[i] = 0;
  }
  return p;
}
export function progress(p, i, phase) {
  const b = p.boards[i];
  if (b.phase === phase) return;
  b.history[b.phase] = p.hints[i];
  b.phase = phase;
  p.hints[i] = b.history[phase] || 0;
}
export function resetPhase(i, b) {
  const fresh = emptyBoard(i);
  if (i === 5) {
    if (b.phase === 0) b.seats = fresh.seats;
    if (b.phase === 1) b.values = fresh.values;
    if (b.phase === 2) b.letters = fresh.letters;
  } else if (i === 6) {
    b.pans = fresh.pans;
    b.digits = fresh.digits;
  } else if (b.phase === 0) b.name = fresh.name;
  else if (b.phase === 1) b.choice = null;
  else b.path = [0];
}

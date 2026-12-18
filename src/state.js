import { migrateBoards } from "./investigations.js";
import { freshBoards } from "./data.js";
import { defaults } from "./audio.js";
const key = "neiges.aventure.1",
  snd = "neiges.audio.1";
function read(k) {
  try {
    return JSON.parse(window.localStorage.getItem(k));
  } catch {
    return null;
  }
}
export const settings = { ...defaults, ...read(snd) };
export function previous() {
  const p = read(key);
  return p?.version === 1 && p.boards?.length === 15 ? migrateBoards(p) : null;
}
export function persist(p) {
  try {
    localStorage.setItem(snd, JSON.stringify(settings));
    if (p) localStorage.setItem(key, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}
export const newGame = (hero) => ({
  version: 1,
  hero,
  scene: 0,
  x: 1520,
  y: 1170,
  done: [],
  notes: [],
  found: [],
  boards: freshBoards(),
  hints: Array(15).fill(0),
  seen: [],
  end: false,
  zoom: 0.9,
});

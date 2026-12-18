import {
  alphabet,
  allRecorded,
  progress,
  seated,
  decoded,
  recordExperiment,
  identifies,
  recognized,
  adjacent,
  resetPhase,
} from "./investigations.js";
import { places } from "./data.js";
import { phaseText } from "./clues.js";
import { refreshScale } from "./investigation-ui.js";

function report(g, text) {
  g.sound.play("soft");
  g.toast(text);
}
function advance(g) {
  const b = g.save.boards[g.arg];
  progress(g.save, g.arg, b.phase + 1);
  g.sound.play("item");
  g.store();
  g.draw();
}
function verify(g, i, b) {
  if (i === 5) {
    if (b.phase === 0) {
      if (!seated(b.seats))
        return report(g, "La rangée ne respecte pas toutes les confidences.");
      return advance(g);
    }
    if (b.phase === 1) {
      if (!decoded(b))
        return report(
          g,
          "Les cinq nombres ne concordent pas avec les billets.",
        );
      return advance(g);
    }
    if (!g.finish())
      report(g, "Le moteur ronronne, mais la bobine reste immobile.");
  } else if (i === 11) {
    if (b.phase === 0) {
      if (!identifies(b))
        return report(
          g,
          "Cette signature ne correspond pas aux quatre étiquettes.",
        );
      return advance(g);
    }
    if (b.phase === 1) {
      if (!recognized(b))
        return report(
          g,
          "Compare encore les relevés au carnet du naturaliste.",
        );
      return advance(g);
    }
    if (b.path.at(-1) !== 10)
      return report(g, "Rejoins d’abord la cache sur la carte.");
    if (!g.finish())
      report(
        g,
        "Cette piste mène à une cache vide. Vérifie le sens des pas et les repères de la lettre.",
      );
  } else {
    if (!allRecorded(b))
      return report(g, "Basile attend encore des observations dans le carnet.");
    if (!g.finish())
      report(g, "Le coffre résiste. Vérifie l’ordre des gravures.");
  }
}

function weigh(g, b, action, n) {
  if (action === "food") {
    g.food = g.food === n ? null : n;
    document
      .querySelectorAll(".food")
      .forEach((el, j) => el.classList.toggle("chosen", g.food === j));
    return;
  }
  if (action === "clearPans") b.pans = [[], []];
  if (action === "pan") {
    if (g.food == null) b.pans[n].pop();
    else if (b.pans[n].length < 4) b.pans[n].push(g.food);
    else
      g.toast(
        "Ce plateau est plein. Clique dessus pour retirer le dernier objet.",
      );
  }
  if (action === "up" || action === "down")
    b.digits[n] = (b.digits[n] + (action === "up" ? 1 : 9)) % 10;
  if (recordExperiment(b)) {
    const j = b.observed.indexOf(false);
    progress(g.save, 6, j < 0 ? 3 : j);
    const text = phaseText(6, b);
    document.querySelector(".case6 .tag").textContent =
      places[3] + " · " + text[0];
    document.querySelector(".case6 > p").textContent = text[1];
    g.sound.play("item");
  }
  g.food = null;
  refreshScale(b);
  g.store();
}
export function investigationAction(g, action, n) {
  const i = g.arg,
    b = g.save.boards[i];
  if (action === "verify") return verify(g, i, b);
  if (action === "reset") resetPhase(i, b);
  if (i === 6) return weigh(g, b, action, n);
  if (action === "stub" && !b.read.includes(n)) b.read.push(n);
  if (action === "sample") b.choice = n;
  if (
    action === "walkTo" &&
    b.path.at(-1) !== 10 &&
    adjacent(b.path.at(-1), n) &&
    !b.path.includes(n)
  ) {
    b.path.push(n);
    g.sound.play("step");
  }
  if (action === "undoPath" && b.path.length > 1) b.path.pop();
  if (action === "dialUp" || action === "dialDown") {
    const old = alphabet.indexOf(b.letters[n]);
    const next =
      old < 0
        ? action === "dialUp"
          ? 0
          : 25
        : (old + (action === "dialUp" ? 1 : 25)) % 26;
    b.letters[n] = alphabet[next];
    document.querySelectorAll("[data-entry=letters]")[n].value = b.letters[n];
    g.store();
    return;
  }
  if (action === "type") {
    const input =
      document.querySelectorAll("[data-entry=name]")[g.entryIndex || 0];
    input.value = alphabet[n];
    writeEntry(g, input);
    return;
  }
  g.store();
  g.draw(true);
}
export function writeEntry(g, input) {
  const { entry: key, index } = input.dataset,
    idx = Number(index),
    b = g.save.boards[g.arg];
  const numeric = key === "values";
  const value = numeric
    ? input.value.replace(/\D/g, "").slice(-2)
    : input.value
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .slice(-1);
  b[key][idx] = input.value = value;
  if (value.length === (numeric ? 2 : 1)) {
    const fields = document.querySelectorAll("[data-entry]");
    g.entryIndex = (idx + 1) % fields.length;
    fields[g.entryIndex].focus();
    fields[g.entryIndex].select();
  }
  g.store();
}
export function entryKey(g, e) {
  const fields = document.querySelectorAll("[data-entry]");
  if (!fields.length) return false;
  const focused = e.target.matches("[data-entry]");
  if (e.key === "Enter" && focused) {
    e.preventDefault();
    g.act("verify");
    return true;
  }
  const i = g.entryIndex || 0;
  if (focused && e.key === "Backspace" && !e.target.value && i > 0) {
    e.preventDefault();
    fields[i - 1].focus();
    fields[i - 1].select();
    return true;
  }
  if (focused) return true;
  const allowed =
    fields[0].dataset.entry === "values" ? /^[0-9]$/ : /^[a-zA-Z]$/;
  if (!allowed.test(e.key)) return false;
  e.preventDefault();
  fields[i].focus();
  fields[i].value = e.key;
  writeEntry(g, fields[i]);
  return true;
}

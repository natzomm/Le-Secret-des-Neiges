import { btn, icon, svg, img, esc, sweets, sweet } from "./art.js";
import {
  alphabet,
  viewers,
  bits,
  samples,
  specimens,
  trails,
  points,
  adjacent,
  mass,
  trailLetter,
  allRecorded,
} from "./investigations.js";
import { observations } from "./clues.js";

const field = (key, i, value, label) =>
  `<input data-entry="${key}" data-index="${i}" value="${esc(value)}" inputmode="${key === "values" ? "numeric" : "text"}" aria-label="${label} ${i + 1}" spellcheck="false" autocomplete="off" placeholder="·">`;
const tumbler = (key, i, v, label) =>
  `<div class="tumbler">${btn("dialUp:" + i, "▲", "", "wheel")}${field(key, i, v, label)}${btn("dialDown:" + i, "▼", "", "wheel")}</div>`;
const ribbon = (pattern, example = false) =>
  `<span class="film-strip">${Array.from(pattern, (v, i) => `<i class="${v === "1" ? "lit" : ""}" aria-label="${v === "1" ? "Bordeaux" : "Ivoire"}" title="${v === "1" ? "Bordeaux" : "Ivoire"}">${example ? (v === "1" ? "1" : "0") : v === "1" ? "✦" : "·"}</i>`).join("")}</span>`;
const numbers = () =>
  `<span class="film-strip labels">${bits.map((n) => "<b>" + n + "</b>").join("")}</span>`;
function seats(b) {
  return `<div class="auditorium">${b.seats
    .map((id, i) => {
      const [name, key] = viewers[id];
      return `<div class="seat"><button draggable="true" class="tile" data-slot="${i}" aria-label="Fauteuil ${i + 1} · ${name}">
  ${img("etude3", "velvet")}${img(key, "guest")}<b>${i + 1}</b></button>
  <button data-do="stub:${id}" class="stub ${b.read.includes(id) ? "read" : ""}">${name}${icon(b.read.includes(id) ? "pen" : "book")}</button></div>`;
    })
    .join(
      "",
    )}</div><div class="ticket-notes">${b.read.length ? b.read.map((id) => `<div><b>${viewers[id][0]}</b> · ${viewers[id][3]}</div>`).join("") : '<div class="unread">' + icon("book") + " Chaque billet cache une confidence.</div>"}</div>`;
}
function ticketBacks(b) {
  return `<div class="ticket-backs">${b.seats.map((id, i) => `<div class="reverse-ticket"><b>${viewers[id][0]}</b>${numbers()}${ribbon(viewers[id][2])}${field("values", i, b.values[i], "Nombre du billet")}</div>`).join("")}</div>
 <div class="projection-note"><div>${img("a10")}<b>Les essais d’Orion</b></div>
 <div>${numbers()}${ribbon("01010", true)}<strong>8 + 2 = 10</strong></div>
 <div>${numbers()}${ribbon("10001", true)}<strong>16 + 1 = 17</strong></div>
 <p>Un 1 allume la case, un 0 l’éteint. Repère la couleur qui s’allume et additionne les valeurs de ces cases sur chaque billet.</p></div>`;
}
function machine(b) {
  return `<div class="projector-lock dark">${b.seats.map((id, i) => `<div><b>${viewers[id][0]}</b><span>${b.values[i]}</span>${tumbler("letters", i, b.letters[i], "Lettre du fauteuil")}</div>`).join("")}</div><p class="slip">« Chaque nombre est le rang d’une lettre. A vaut 1, B vaut 2, C vaut 3… jusqu’à Z qui vaut 26. »</p>`;
}
function reference(n) {
  return svg(
    `<circle cx="32" cy="12" r="9" stroke="#975f24" stroke-width="5"/><path d="M17 19Q18 15 23 15H41Q46 15 47 19L57 54Q58 60 51 60H13Q6 60 7 54Z" fill="#be8541" stroke="#713e21" stroke-width="3"/><path d="M21 21H43M13 54H51" stroke="#ffdc84" stroke-width="3"/><text x="32" y="47" fill="#fff9cd" text-anchor="middle" stroke="none" style="font:700 29px Fraunces">${n}</text>`,
    "0 0 64 64",
    "sweet",
  );
}
export const piece = (id) => (id < 3 ? sweet(id) : reference(id === 3 ? 7 : 9));
const pansText = (i) => "Plateau " + (i ? "droit" : "gauche");
export const inclination = (b) =>
  Math.max(-10, Math.min(10, (mass(b.pans[0]) - mass(b.pans[1])) * 3));
export function panContents(b, i) {
  return b.pans[i].map(piece).join("") || pansText(i);
}
export function measures(b) {
  return observations(b)
    .map(
      (text, j) =>
        `<li class="${b.observed[j] ? "checked" : j === b.phase ? "current" : ""}"><b>${j + 1}</b>${text}</li>`,
    )
    .join("");
}
export function balanceStatus(b) {
  const a = inclination(b);
  return a === 0
    ? b.pans[0].length
      ? "Équilibre"
      : "Plateaux vides"
    : a > 0
      ? "Plus lourd à gauche"
      : "Plus lourd à droite";
}
function balance(b, wheels) {
  const a = inclination(b);
  return `<div class="balance"><div>
 <div class="stock">${[...sweets, "Poids de 7", "Poids de 9"].map((s, i) => `<button class="food" draggable="true" data-do="food:${i}" data-food="${i}">${piece(i)}${s}</button>`).join("")}</div>
 <div class="scales" style="--tilt:${a}deg"><i></i>${b.pans.map((pan, i) => `<button data-do="pan:${i}" data-pan="${i}" class="pan" aria-label="${pansText(i)}" style="transform:translateY(${a * (i ? -2.25 : 2.25)}px)">${panContents(b, i)}</button>`).join("")}</div>
 <div class="measure-actions"><b class="reading" role="status">${balanceStatus(b)}</b>${btn("clearPans", "Vider les plateaux", "reset", "clear-pans")}</div>
 </div><div class="safe">${wheels(
   b.digits,
   sweets.map((s, i) => sweet(i)),
 )}<b>Coffre à recettes</b><div class="safe-note">${allRecorded(b) ? "Prêt à ouvrir" : "Trois pesées requises"}</div></div></div>
 <section class="logbook"><h3>${icon("book")} Carnet d’expériences</h3><ol>${measures(b)}</ol></section>`;
}
// Mettre à jour le mécanisme sur place pour conserver sa course entre les pesées.
export function refreshScale(b) {
  const angle = inclination(b);
  document
    .querySelectorAll(".food")
    .forEach((el) => el.classList.remove("chosen"));
  document.querySelector(".scales").style.setProperty("--tilt", angle + "deg");
  document.querySelectorAll(".pan").forEach((el, i) => {
    el.style.transform = "translateY(" + angle * (i ? -2.25 : 2.25) + "px)";
    el.innerHTML = panContents(b, i);
  });
  document.querySelector(".reading").textContent = balanceStatus(b);
  document.querySelector(".logbook ol").innerHTML = measures(b);
  document.querySelector(".safe-note").textContent = allRecorded(b)
    ? "Prêt à ouvrir"
    : "Trois pesées requises";
  document
    .querySelectorAll(".safe strong")
    .forEach((el, i) => (el.textContent = b.digits[i]));
}
const riddles = [
  "Ma première est la douzième lettre de l’alphabet.",
  "Ma deuxième est la seule voyelle qui dessine un cercle.",
  "Ma troisième est une voyelle en forme de fer à cheval.",
  "Ma dernière est la seizième lettre de l’alphabet.",
];
function secretName(b) {
  return `<div class="paper-clues">${riddles.map((s, i) => `<div><b>${["I", "II", "III", "IV"][i]}</b><p>${s}</p>${field("name", i, b.name[i], "Lettre du nom")}</div>`).join("")}</div>
 <div class="wood-keys">${Array.from(alphabet, (ch, i) => btn("type:" + i, ch, "", "letter-key")).join("")}</div><small>Clique sur les lettres ou tape le nom de l’animal au clavier.</small>`;
}

// Les dessins du carnet, des relevés et de la carte partagent les mêmes silhouettes.
function pawShape(kind) {
  if (kind === 3)
    return '<g fill="currentColor"><ellipse cx="16" cy="19" rx="8" ry="17" transform="rotate(-13 16 19)"/><ellipse cx="44" cy="19" rx="8" ry="17" transform="rotate(13 44 19)"/><ellipse cx="24" cy="42" rx="6" ry="8"/><ellipse cx="38" cy="50" rx="6" ry="8"/></g>';
  const fox = kind === 0,
    cat = kind === 1;
  const coords = fox
    ? [
        [12, 29],
        [24, 15],
        [36, 15],
        [48, 29],
      ]
    : [
        [7, 26],
        [22, 15],
        [38, 15],
        [53, 26],
      ];
  const pad = fox
    ? "M18 55L29 32Q30 30 31 32L42 55Q30 61 18 55"
    : cat
      ? "M11 46Q15 34 24 31Q30 34 36 31Q50 36 50 48Q50 58 38 54Q30 62 22 54Q8 58 11 46"
      : "M9 49Q11 39 22 32Q30 27 38 32Q50 39 51 49Q52 58 42 57Q31 54 18 57Q8 58 9 49";
  return `<g fill="currentColor"><path d="${pad}"/>${coords.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="${fox ? 4.7 : 6.7}" ry="${cat ? 6.7 : 8.3}"/>${cat ? "" : `<path d="M${x - (fox ? 2 : 4)} ${y - 9}l${fox ? 2 : 4} -7l${fox ? 2 : 4} 7Z"/>`}`).join("")}</g>`;
}
function paw(kind, angle = 0) {
  return svg(
    `<g stroke="none" transform="rotate(${angle} 30 30)">${pawShape(kind)}</g>`,
    "-5 -5 70 70",
    "print",
  );
}
function guide(b) {
  const book = [1, 2, 3, 0].map((id) => {
    const [label, key, detail] = specimens[id];
    return `<article>${img(key)}<div><h3>${label}</h3>${detail}</div>${paw(id)}</article>`;
  });
  return `<div class="naturalist"><div>${book.slice(0, 2).join("")}</div><div>${book.slice(2).join("")}</div></div>
 <div class="samples">${samples.map((id, i) => btn("sample:" + i, "<b>" + alphabet[i] + "</b>" + paw(id, [-28, 50, -60, 32][i]), "", b.choice === i ? "sample chosen" : "sample")).join("")}</div>`;
}
function snowPath([a, b, kind], path) {
  const [x, y] = points[a],
    [x1, y1] = points[b];
  const angle = Math.atan2(y1 - y, x1 - x),
    len = Math.hypot(x1 - x, y1 - y);
  const used = path.some(
    (v, i) =>
      i > 0 &&
      ((path[i - 1] === a && v === b) || (path[i - 1] === b && v === a)),
  );
  const stepCount = Math.max(2, Math.floor((len - 54) / 32));
  const stamps = Array.from({ length: stepCount }, (_, i) => {
    const dist = 42 + ((len - 84) * (i + 0.5)) / stepCount;
    return `<g transform="translate(${dist} ${i % 2 ? 4 : -4}) rotate(90) scale(.43) translate(-30 -30)"><g class="track-stamp">${pawShape(kind)}</g></g>`;
  }).join("");
  return `<g transform="translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})" stroke="none" color="${used ? "#932944" : "#395665"}"><path d="M0 0H${len}" stroke="${used ? "#f6cf84" : "#fffdfa"}" stroke-width="36"/>${stamps}</g>`;
}
function snowMap(b) {
  const here = b.path.at(-1),
    kind = samples[b.choice];
  const drawing = `<path d="M653 -20Q550 143 642 227T591 437" stroke="#fffdf3" stroke-width="53"/><path d="M653 -20Q550 143 642 227T591 437" stroke="#86c7d7" stroke-width="42"/><path d="M653 -20Q550 143 642 227T591 437" stroke="#c8eff6" stroke-dasharray="14 21" stroke-width="4"/>${trails.map((t) => snowPath(t, b.path)).join("")}`;
  const trees = [
    [78, 61, 72],
    [104, 81, 48],
    [706, 53, 61],
    [743, 68, 46],
    [41, 346, 48],
  ]
    .map(
      ([x, y, h]) =>
        `<img alt="" class="sprig" style="left:${x}px;top:${y}px;height:${h}px" src="assets/o1.webp">`,
    )
    .join("");
  const nodes = points
    .map(([x, y, label, key], i) => {
      const enabled = here !== 10 && adjacent(here, i) && !b.path.includes(i);
      const c = [
        label ? "landmark" : "crossing",
        i === here ? "here" : b.path.includes(i) ? "visited" : "",
      ].join(" ");
      return `<button data-do="walkTo:${i}" aria-label="${label || "Carrefour " + i}" class="${c}" ${enabled ? "" : "disabled"} style="left:${x}px;top:${y}px">${key ? img(key) + "<b>" + label + "</b>" : "<i></i>"}</button>`;
    })
    .join("");
  return `<div class="trail-map"><div class="snowfield">${svg(drawing, "0 0 796 410", "paths")}${trees}${nodes}</div>
 <div class="field-notes"><h3>Le dernier pli</h3><p>${trailLetter}</p><div>${paw(kind)}<b>Trace relevée</b></div>${btn("undoPath", "Reculer", "back", "clear-pans")}${btn("reset", "Départ", "reset", "clear-pans")}</div></div>`;
}
export function investigationBoard(i, b, wheels) {
  if (i === 5) return [seats, ticketBacks, machine][b.phase](b);
  if (i === 6) return balance(b, wheels);
  return [secretName, guide, snowMap][b.phase](b);
}

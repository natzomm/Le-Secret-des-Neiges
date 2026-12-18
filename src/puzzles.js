import { investigationBoard } from "./investigation-ui.js";
import {
  icon,
  svg,
  btn,
  img,
  esc,
  bauble,
  lantern,
  colors,
  colorNames,
  round,
} from "./art.js";
import { network, rocks, decipher, solveIce } from "./logic.js";
import { cfg, cypher, calendarNote, kitchen } from "./data.js";

const slots = (b, make, cls = "") =>
  `<div class="slots ${cls}">${b.map((id, i) => `<button class="tile" data-slot="${i}" draggable="true">${make(id, i)}</button>`).join("")}</div>`;
const wheels = (digits, labels = []) =>
  `<div class="wheels">${digits.map((n, i) => `<div>${labels[i] || ""}${btn("up:" + i, "▲", "", "wheel")}<strong>${n}</strong>${btn("down:" + i, "▼", "", "wheel")}</div>`).join("")}</div>`;
export const arrows = ["↑", "→", "↓", "←"];
export function iceHelp(start) {
  return (
    "Depuis ta position, suis ces directions, une glissade à la fois : " +
    solveIce(rocks, start)
      .get(40)
      .map((d) => arrows[d])
      .join("  ")
  );
}
const bookNames = ["Botanique", "Atlas", "Histoire", "Cosmos"];
const books = (b) =>
  slots(
    b,
    (id) =>
      `<span class="spine" style="--ink:${["#30705a", "#2c6680", "#923446", "#523a58"][id]};height:${[209, 225, 199, 217][id]}px">${icon(["pen", "map", "book", "star"][id])}<span>${bookNames[id]}</span>${icon("snow")}</span>`,
    "shelf",
  );
const verbs = [
  "Peser les ingrédients",
  "Mélanger la pâte",
  "Laisser reposer",
  "Étaler la pâte",
  "Découper les biscuits",
  "Passer au four",
  "Décorer",
];
function ticket() {
  return `<rect width="570" height="270" fill="#18374a"/><rect x="9" y="9" width="552" height="252" rx="15" stroke="#fdd48e" stroke-width="3"/><g stroke="#ffc968"><circle cx="92" cy="142" r="52" fill="#a84340"/><ellipse cx="92" cy="142" rx="83" ry="17" stroke-width="6" transform="rotate(-27 92 142)"/><path d="M470 0V270" stroke-dasharray="4 7"/></g>
 ${Array.from({ length: 44 }, (_, i) => `<circle cx="${((i * 143 + 17) % 552) + 8}" cy="${((i * 83 + 11) % 255) + 6}" r="${(i % 3) + 1}" fill="#ffda85" opacity=".6"/>`).join("")}
 <g fill="#ffdfaa" text-anchor="middle" stroke="none"><text x="238" y="60" style="font:700 29px Fraunces">Cinéma des étoiles</text><text x="312" y="149" style="font:40px Swash">${esc(cfg.film)}</text><text x="237" y="225" style="font:bold 23px Nunito">PREMIÈRE SORTIE • RANG D</text><text x="515" y="65" style="font:bold 19px Nunito">PLACE</text><text x="515" y="149" style="font:700 56px Fraunces">6</text><text x="515" y="230" style="font:bold 24px Nunito">F ↑</text></g>`;
}
export const wholeTicket = () => svg(ticket(), "0 0 570 270", "ticket");
function torn(id) {
  const x = (id % 3) * 190,
    y = Math.floor(id / 3) * 90;
  const edge = (x, y, n, s, v) =>
    Array.from({ length: 11 }, (_, i) => {
      const a = (i / 10) * n,
        b = i === 0 || i === 10 ? 0 : Math.sin(i * 9 + s * 43) * 10;
      return [x + (v ? b : a), y + (v ? a : b)];
    });
  const top = (j) =>
    edge(x, j, 190, x + j, false).map(([a, b]) => [
      a,
      [0, 270].includes(j) ? j : b,
    ]);
  const side = (j) =>
    edge(j, y, 90, j + y, true).map(([a, b]) => [
      [0, 570].includes(j) ? j : a,
      b,
    ]);
  const clip = [
    ...top(y),
    ...side(x + 190),
    ...top(y + 90).reverse(),
    ...side(x).reverse(),
  ]
    .map((p) => p.join(","))
    .join(" ");
  return svg(
    `<defs><clipPath id="t${id}"><polygon points="${clip}"/></clipPath></defs><g clip-path="url(#t${id})">${ticket()}</g><polygon points="${clip}" stroke="#f6d7a2" stroke-width="1"/>`,
    [x - 12, y - 12, 214, 114].join(" "),
    "piece",
  );
}
function circuit(b) {
  const lit = network(b);
  return `<div class="wires dark">${b.map((mask, i) => `<button class="${lit.has(i) ? "on" : ""}" data-do="wire:${i}" aria-label="Fil ${i + 1}">${svg([0, 1, 2, 3].map((d) => (mask & (1 << d) ? `<path d="M30 30V0" transform="rotate(${d * 90} 30 30)" stroke-width="7"/>` : "")).join("") + (i === 0 ? '<rect x="17" y="17" width="26" height="26" rx="4" fill="#a84438"/><path d="M30 22V38M22 30H38" stroke="ivory"/>' : [4, 14, 20, 24].includes(i) ? '<circle cx="30" cy="30" r="14" fill="currentColor"/><circle cx="26" cy="25" r="4" fill="white"/>' : '<circle cx="30" cy="30" r="5" fill="#6c3e2b"/>'), "0 0 60 60", "connection")}</button>`).join("")}</div><small>${lit.size} / 25 fils alimentés</small>`;
}
function ice(b, hero) {
  return `<div class="icebox"><div class="ice">${Array.from({ length: 81 }, (_, i) => `<div>${rocks.includes(i) ? img("o11") : i === 40 ? '<img alt="Îlot" src="assets/etoile.svg">' : ""}</div>`).join("")}<div class="skate" style="left:${(b % 9) * 43}px;top:${Math.floor(b / 9) * 43}px">${img("a" + hero)}</div></div><div class="arrows">${arrows.map((s, i) => btn("slide:" + i, s, "", "key")).join("")}</div></div>`;
}

function wheel(b) {
  const letters = (r, shift) =>
    Array.from(
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      (s, i) =>
        `<text x="0" y="-${r}" transform="rotate(${((i + shift) * 360) / 26})">${s}</text>`,
    ).join("");
  return `<div class="row cipher">${svg(`<circle r="167" fill="#744331" stroke="#c18344" stroke-width="6"/><circle r="132" fill="#f3d9a1" stroke="#d59452" stroke-width="4"/><circle r="99" fill="#1e504b" stroke="#8f6430" stroke-width="6"/><g text-anchor="middle" stroke="none" font-family="Fraunces" font-size="21"><g fill="#ffeecc">${letters(141, 0)}</g><g fill="#642338">${letters(107, b)}</g><text y="13" fill="#fff1ba" font-size="48">−${b}</text></g><path d="M-8 -174L0 -156L8 -174" fill="#ffd564"/>`, "-177 -177 354 354", "disc")}
 <div><small>Sur la latte</small><p>${cypher}</p><div class="row">${btn("caesar:-1", "−", "", "key")} Décalage ${btn("caesar:1", "+", "", "key")}</div><p class="slip">${decipher(cypher, b)}</p></div></div>`;
}
export function board(i, p) {
  const b = p.boards[i];
  switch (i) {
    case 0:
      return `<div class="row ornaments"><div class="bough">${img("o0")}${[0, 1, 2, 3].map((j) => `<button data-target="${j}" aria-label="Branche ${j + 1}">${b[j] != null ? bauble(b[j]) : "+"}</button>`).join("")}</div><div><h3>${icon("bag")} Sacoche</h3><div class="baubles">${p.found
        .filter((j) => !b.includes(j))
        .map(
          (id) =>
            `<button class="item" data-ball="${id}" draggable="true">${bauble(id)}</button>`,
        )
        .join(
          "",
        )}</div><p>${p.found.length} / 4 boules retrouvées</p></div></div>`;
    case 1:
      return (
        slots(
          b,
          (id) => lantern(id) + "<strong>" + colorNames[id] + "</strong>",
        ) +
        '<p class="slip">Le bleu en tête. Le bordeaux suit immédiatement l’ivoire. Le vert ne touche pas le bleu.</p>'
      );
    case 2: {
      const [y, m] = cfg.rencontre.split("-").map(Number),
        d = new Date(y, m - 1, 1);
      const prefix = (d.getDay() + 6) % 7;
      return `<div class="row calendar"><div><h3>${d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</h3><div class="month">${Array.from("LMMJVSD", (c) => "<b>" + c + "</b>").join("")}${"<i></i>".repeat(prefix)}${Array.from({ length: new Date(y, m, 0).getDate() }, (_, k) => btn("date:" + (k + 1), k + 1, "", b === k + 1 ? "chosen" : "")).join("")}</div></div><p class="slip">${esc(calendarNote)}</p></div>`;
    }
    case 3:
      return (
        books(b) +
        '<p class="slip">Atlas vient avant Histoire. Cosmos suit immédiatement Histoire. Botanique vient avant Atlas.</p>'
      );
    case 4:
      return slots(b, torn, "torn");
    case 5:
    case 6:
    case 11:
      return investigationBoard(i, b, wheels);
    case 7:
      return (
        slots(b, (id, j) => "<b>" + (j + 1) + "</b>" + verbs[id], "recipe") +
        '<p class="slip">' +
        (p.notes.map((j) => kitchen[j]).join(" ") ||
          "Trois petits mots sont cachés dans la cuisine.") +
        "</p>"
      );
    case 8:
      return circuit(b);
    case 9:
      return `<div class="lights dark">${b.map((on, j) => btn("light:" + j, "<i></i>", "", on ? "on" : "")).join("")}</div>`;
    case 10:
      return ice(b, p.hero);
    case 12:
      return (
        '<div class="guard">' +
        [12, 14, 13]
          .map(
            (f, i) =>
              "<div>" + img("a" + f) + ["Loup", "Renard", "Cerf"][i] + "</div>",
          )
          .join("") +
        "</div>" +
        slots(
          b,
          (id) => lantern([2, 1, 3][id]) + colorNames[[2, 1, 3][id]],
          "forest",
        ) +
        '<p class="slip">Le loup n’a ni l’ivoire ni la verte. Le renard n’a pas la verte.</p>'
      );
    case 13:
      return wheel(b);
    case 14:
      return (
        '<div class="lock">' +
        wheels(b) +
        '</div><p class="slip">Les deux dates sont dans ton carnet de souvenirs.</p>'
      );
  }
}

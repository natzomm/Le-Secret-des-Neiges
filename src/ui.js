import { phaseText, investigationNote } from "./clues.js";
import { revised } from "./investigations.js";
import {
  chest,
  icon,
  svg,
  btn,
  img,
  esc,
  star,
  bauble,
  round,
  flourish,
} from "./art.js";
import {
  cfg,
  who,
  from,
  places,
  npcs,
  faces,
  puzzles,
  lines,
  decor,
  first,
  second,
  letter,
  calendarNote,
  ticketNote,
  boxNote,
  kitchen,
} from "./data.js";
import { board, wholeTicket, iceHelp } from "./puzzles.js";
import { previous, settings } from "./state.js";
import { destinations } from "./scenes.js";
import { canPlay } from "./logic.js";
export const $ = (s) => document.querySelector(s);
const tips = "Flèches, ZQSD ou WASD pour marcher · E pour examiner";
const row = (...buttons) => '<div class="row">' + buttons.join("") + "</div>";
const confirm = (s = "Continuer") => btn("close", s, "", "btn red");
const tag = (s) => '<div class="tag">' + s + "</div>";
const title = (s) => "<h2>" + s + "</h2>";
const actions = () =>
  "<aside>" +
  round(
    "audio",
    settings.muted ? "Activer le son" : "Couper le son",
    settings.muted ? "mute" : "sound",
  ) +
  round("full", "Plein écran") +
  "</aside>";
const take = (i, p) => p.done.includes(i * 2 + 1);

const names = [
  "Place",
  "Bibliothèque",
  "Cinéma",
  "Boulangerie",
  "Atelier",
  "Lac",
  "Forêt",
  "Chalet",
];
export function hud(g) {
  $("#hud").innerHTML = g.save
    ? `<div class="tools">${btn("inventory", star(g.count) + "<b>" + g.count + " / 7</b>", "", "counter")}${round("inventory", "Sacoche (I)", "bag")}${round("journal", "Carnet (C)", "book")}${round("map", "Plan (M)", "map")}</div><aside>${round("help", "Aide")}${round("pause", "Pause (Échap)")}</aside>`
    : "";
}
function menu() {
  const continued = previous();
  const name = esc(cfg.titre).replace(" des ", "<br><span>des</span> ");
  return `${actions()}<div class="mainmenu ${continued ? "saved" : ""}"><div class="logo">${flourish}<h1>${name}</h1><i class="twinkle a">✦</i><i class="twinkle b">✦</i><i class="twinkle c">✧</i><i class="twinkle d">✧</i></div>
 <div class="menuButtons">
 ${continued ? btn("continue", "Continuer", "play", "plank red") : ""}
 ${btn("new", "Nouvelle partie", continued ? "star" : "play", "plank " + (continued ? "" : "red"))}
 ${btn("settings", "Paramètres", "gear", "plank")}${btn("credits", "Crédits", "heart", "plank")}
 </div></div>`;
}
const panel = (s, cls = "", close = true) =>
  `<section class="panel ${cls}">${close ? round("close", "Fermer") : ""}${s}</section>`;
function map(g) {
  return (
    title("Plan du village") +
    tag("Choisis un lieu pour t’y rendre à pied") +
    `<div class="map">${svg('<path d="M383 53L383 335 M50 174L690 174M125 95L618 291M125 291L618 95" stroke-dasharray="4 9" stroke="#996c48" stroke-width="4"/>', "0 0 760 366", "roads")}${destinations
      .map((s, i) => {
        const [x, y] = [
          [380, 197],
          [193, 95],
          [571, 95],
          [78, 208],
          [684, 208],
          [202, 316],
          [560, 316],
          [380, 55],
        ][i];
        return `<button data-do="go:${i}" style="left:${x}px;top:${y}px">${img(["o0", "m0", "m1", "m2", "m3", "o6", "a12", "m4"][i])}<b>${names[i]} ${take(i, g.save) ? icon("star") : ""}</b></button>`;
      })
      .join("")}</div>
 <p class="tiny">Les étoiles signalent les fragments retrouvés. Une touche de direction interrompt la marche.</p>`
  );
}
function objective(g) {
  const p = g.save;
  if (p.end)
    return "Le chalet est ouvert. Tu peux revoir ton cadeau quand tu veux.";
  if (p.done.includes(14)) return "Un paquet t’attend sous le sapin du chalet.";
  if (g.count === 7)
    return "L’étoile est complète. Rejoins le chalet au nord du village.";
  const j = g.quest(),
    i = j >> 1;
  return (
    places[i] +
    " · " +
    puzzles[j][0] +
    ". " +
    (i === 0 && j === 0
      ? "Cherche les quatre décorations puis retourne au grand sapin."
      : "")
  );
}
function notes(g) {
  const p = g.save;
  const n = [];
  const add = (name, body) =>
    n.push(
      "<article><h3>" + name + "</h3><div>" + esc(body) + "</div></article>",
    );
  if (p.done.includes(2))
    add(
      "La rentrée · " + first,
      who + " et " + from + ", dans la même classe au lycée.",
    );
  if (p.done.includes(13)) add("Le banc · " + second, letter);
  if (p.done.includes(4)) add("Le billet", ticketNote);
  if (!p.done.includes(0))
    add(
      "Sur la place",
      decor
        .map((a, i) => (p.found.includes(i) ? "✓ " + a[0] : a[1]))
        .join("\n"),
    );
  for (const i of p.found) add(decor[i][0], decor[i][2]);
  if (p.seen.includes(2)) add("Le calendrier", calendarNote);
  for (const id of revised)
    if (p.seen.includes(id))
      add(puzzles[id][0], investigationNote(id, p.boards[id]));
  if (p.notes.length)
    add("Dans la cuisine", p.notes.map((j) => kitchen[j]).join("\n"));
  for (const j of p.seen) {
    if ([3, 12, 13, 14].includes(j))
      add(
        puzzles[j][0],
        {
          3: "Botanique avant Atlas. Atlas avant Histoire. Cosmos juste après Histoire.",
          12: "Le loup ne porte ni ivoire ni vert. Le renard ne porte pas de vert.",
          13: "OH EDQF JDUGH XQ VRXYHQLU",
          14: puzzles[14][1],
        }[j],
      );
  }
  for (const [j, l] of p.hints.entries())
    if (l && !p.done.includes(j)) add(puzzles[j][0], hintText(j, p, l - 1));
  return (
    title("Carnet de souvenirs") +
    '<p class="slip">' +
    objective(g) +
    '</p><div class="entries">' +
    (n.join("") ||
      "<article>Le village est illuminé. Poursuis ta promenade pour trouver les fragments.</article>") +
    "</div>" +
    confirm("Refermer")
  );
}
function inventory(g) {
  const p = g.save,
    items = [];
  for (const i of p.found)
    if (!p.boards[0].includes(i))
      items.push(
        btn(
          "inspect:" + i,
          bauble(i) + "Boule " + ["bleue", "ivoire", "bordeaux", "verte"][i],
          "",
          "collect",
        ),
      );
  for (const [i, name, k] of [
    [2, "Liste de classe", "book"],
    [4, "Billet de cinéma", "star"],
    [6, "Recette", "pen"],
    [13, "Lettre du banc", "heart"],
  ])
    if (p.done.includes(i))
      items.push(btn("inspect:" + (i + 10), icon(k) + name, "", "collect"));
  return (
    title("Ma sacoche") +
    `<div class="treasure">${star(g.count)}<b>${g.count} / 7 fragments</b><div>${
      places
        .slice(0, 7)
        .filter((s, i) => take(i, p))
        .join(" · ") || "Les fragments se réuniront ici."
    }</div></div><div class="collection">${items.join("") || "Aucun objet pour le moment."}</div>` +
    row(btn("journal", "Carnet", "book"), confirm("Fermer"))
  );
}
function hintText(i, p, k) {
  if (i === 10 && k === 2) return iceHelp(p.boards[10]);
  return (phaseText(i, p.boards[i]) || puzzles[i])[k + 2];
}
function puzzle(g, i) {
  const p = g.save,
    b = p.boards[i];
  const page = phaseText(i, b);
  const manual = !!page || [1, 2, 3, 7, 12, 13, 14].includes(i);
  const action =
    i === 5
      ? ["Vérifier la rangée", "Vérifier les billets", "Projeter"][b.phase]
      : i === 11
        ? ["Signer", "Comparer", "Fouiller la cache"][b.phase]
        : i === 6 || i === 14
          ? "Ouvrir"
          : "Valider";
  return panel(
    tag(places[i >> 1] + (page ? " · " + page[0] : "")) +
      title(puzzles[i][0]) +
      "<p>" +
      (page?.[1] || puzzles[i][1]) +
      '</p><div id="board">' +
      board(i, p) +
      '</div><div class="puzzlebar">' +
      round(
        "reset",
        page
          ? i === 6
            ? "Vider les plateaux et remettre les molettes à zéro"
            : "Recommencer cette étape"
          : "Recommencer cette énigme",
      ) +
      round("journal", "Lire le carnet", "book") +
      btn("hint:" + i, "Indice", "help", "btn small") +
      (manual ? btn("verify", action, "tick", "btn red small") : "") +
      "</div>",
    page ? "puzzle investigation case" + i + " phase" + b.phase : "puzzle",
  );
}
function success(g, i) {
  const p = g.save,
    loc = i >> 1;
  const info = [
    "Les boules retrouvent leurs branches. Quatre lanternes restent à mettre en ordre au pied du sapin.",
    "Une guirlande s’allume, puis une autre. Le village a retrouvé ses couleurs !",
    "Le " +
      first +
      " · " +
      who +
      " et " +
      from +
      " se rencontrent au lycée, dans la même classe. Un petit déclic vient de l’étagère.",
    "Le tiroir s’ouvre. Une pointe d’or était glissée sous les livres !",
    ticketNote + "\nLe projecteur est prêt pour la séance.",
    "Le dernier flocon de la projection se change en étoile. Orion te tend le fragment tombé de la bobine.",
    "Le coffre s’ouvre sur une recette en désordre. Direction le four !",
    lines[3][2],
    "Le courant circule ! Sur la machine de droite, les ampoules se mettent à clignoter.",
    "La machine toussote et dépose une pointe d’étoile sur l’établi.",
    "Sur l’îlot, des traces descendent vers les rochers de la rive droite. Elles ne sont pas toutes du même animal…",
    "Les empreintes s’arrêtent devant une cache. Quelque chose brille à l’intérieur.",
    lines[6][1] + " Il est juste au sud-est.",
    "« LE BANC GARDE UN SOUVENIR »\n" + letter,
  ];
  const next =
    g.count === 7
      ? "L’étoile est complète ! Le chalet t’attend au nord."
      : g.count + " fragments sur 7";
  return panel(
    (i % 2
      ? '<div class="reward">' + star(g.count) + "</div>"
      : i === 4
        ? wholeTicket()
        : i === 6
          ? chest()
          : i === 12
            ? img("a12", "portrait")
            : icon("snow")) +
      tag(places[loc]) +
      title(
        i % 2
          ? g.count === 7
            ? "L’étoile des neiges"
            : "Un fragment retrouvé !"
          : [
              "Le sapin reprend vie",
              "",
              "Premier jour de classe",
              "",
              "Une séance à deux",
              "",
              "Le coffre de Basile",
              "",
              "Le courant passe",
              "",
              "Terre en vue !",
              "",
              "La confidence de Louve",
            ][i],
      ) +
      '<p class="story">' +
      esc(info[i]) +
      "</p>" +
      (i % 2
        ? '<p class="slip">' +
          (g.count === 1 ? "Un fragment sur sept" : next) +
          "</p>"
        : "") +
      confirm(),
    "success",
    false,
  );
}
function endingFrame(photo) {
  const holly = svg(
    `<g stroke="#103f33" stroke-width="2">
      ${[-98, -46, 8, 84]
        .map(
          (angle) => `<g transform="translate(24 24) rotate(${angle})">
        <path fill="#237055" d="M0 0Q15-5 17-17Q26-9 37-16Q40-6 57 0Q41 4 38 14Q27 8 18 17Q13 4 0 0Z"/>
        <path fill="#509467" stroke="none" d="M3 0Q16-5 18-14Q26-7 36-13Q40-5 52 0Z"/>
        <path stroke="#b6ce81" d="M3 0H44M20 0L28-6M29 0L35 5"/>
      </g>`,
        )
        .join("")}
    </g>
    ${[
      [15, 20],
      [34, 17],
      [25, 34],
    ]
      .map(
        ([x, y]) => `<g transform="translate(${x} ${y})">
      <circle r="10" fill="#a32336" stroke="#741e29"/>
      <circle cy="-2" r="7" fill="#e24a40" stroke="none"/>
      <circle cx="-3" cy="-5" r="2.5" fill="#ffdb9c" stroke="none"/>
    </g>`,
      )
      .join("")}`,
    "-36 -36 120 120",
    "holly",
  );
  return `<figure class="ending-frame">${holly}<img class="photo" src="${esc(photo)}" alt="Emma portant le sweat gris">${holly}</figure>`;
}

function endingSnow() {
  const flakes = [4, 91, 9, 97, 2, 88, 11, 94, 6, 90, 10, 96];
  const snow = flakes.map((x, i) => {
    const duration = 12 + (i % 5);
    const offset = (i / flakes.length) * duration;
    return `<i style="left:${x}%;font-size:${12 + ((i * 7) % 17)}px;animation-duration:${duration}s;animation-delay:-${offset}s">${icon("snow")}</i>`;
  });
  return `<div class="ending-snow" aria-hidden="true">${snow.join("")}</div>`;
}

function secretPanel() {
  const keys = Array.from({ length: 9 }, (_, i) =>
    btn("code:" + (i + 1), i + 1),
  );
  return panel(
    flourish +
      title("Code secret") +
      `<div class="secret-stars" aria-hidden="true">${icon("star").repeat(4)}</div>
       <p class="tiny" role="status">Entre les quatre chiffres.</p>
       <div class="secret-pad">${keys.join("")}
         ${btn("code:erase", "Effacer")}${btn("code:0", "0")}${btn("code:check", "Valider", "", "btn red")}
       </div>`,
    "secret",
  );
}

export function showCode(length, message) {
  document.querySelectorAll(".secret-stars svg").forEach((el, i) => {
    el.classList.toggle("lit", i < length);
  });
  $('.secret [role="status"]').textContent =
    message || (length ? length + " / 4" : "Entre les quatre chiffres.");
}

export function display(g) {
  const { mode: m, arg: i } = g,
    p = g.save;
  let out = "",
    cls = "";
  switch (m) {
    case "menu":
      out = menu();
      cls = "home";
      break;
    case "game":
      break;
    case "choose":
      out = panel(
        tag(esc(cfg.titre)) +
          title("Choisis ton compagnon") +
          '<div class="row picks">' +
          [0, 4]
            .map((j, i) =>
              btn(
                "pick:" + j,
                img("a" + j) + "<b>" + ["Le lapin", "Le pingouin"][i] + "</b>",
                "",
                "pick",
              ),
            )
            .join("") +
          "</div><p>Qui t’accompagnera dans la neige ?</p>",
        "choice",
      );
      break;
    case "confirm":
      out = panel(
        title("Recommencer ?") +
          "<p>La partie actuelle sera remplacée dès que tu auras choisi ton nouveau compagnon.</p>" +
          row(
            btn("close", "Annuler"),
            btn("replace", "Nouvelle partie", "", "btn red"),
          ),
      );
      break;
    case "settings":
      out = panel(
        title("Paramètres") +
          ["volume", "music", "effects"]
            .map(
              (k, j) =>
                `<label class="volume">${["Volume général", "Musique", "Effets sonores"][j]}<input aria-label="${k}" type="range" min="0" max="100" data-volume="${k}" value="${Math.round(settings[k] * 100)}"><output>${Math.round(settings[k] * 100)} %</output></label>`,
            )
            .join("") +
          row(
            btn(
              "audio",
              settings.muted ? "Activer le son" : "Couper le son",
              settings.muted ? "mute" : "sound",
            ),
            confirm("Terminé"),
          ),
      );
      break;
    case "credits":
      out = panel(
        flourish +
          title("Crédits") +
          "<p>Une aventure de Noël imaginée par <b>" +
          esc(from) +
          "</b><br>pour <b>" +
          esc(who) +
          '</b>.</p><p class="tiny">Développement avec Codex · Illustrations avec imagegen<br>Musique originale du <button class="credit-word" data-do="secret">village</button> · Berkshire Swash, Fraunces et Nunito</p>' +
          confirm("Retour"),
      );
      break;
    case "secret":
      out = secretPanel();
      break;
    case "pause":
      out = panel(
        title("Pause") +
          "<p>" +
          objective(g) +
          '</p><div class="column">' +
          btn("close", "Reprendre", "play", "btn red") +
          btn("settings", "Paramètres", "gear") +
          btn("help", "Commandes", "help") +
          btn("home", "Menu principal", "exit") +
          "</div>",
      );
      break;
    case "help":
      out = panel(
        title("Au fil des ruelles") +
          "<p>" +
          tips +
          '. Tu peux aussi cliquer sur le sol, une porte ou une étincelle pour t’y rendre.</p><p><b>I</b> · Sacoche &nbsp; <b>C</b> · Carnet &nbsp; <b>M</b> · Plan du village<br><b>Échap</b> · Retour ou pause &nbsp; <b>Molette</b> · Zoom</p><p>Pour déplacer un objet, fais-le glisser ou clique sur les deux emplacements. Les indices sont gratuits et la partie est sauvegardée automatiquement.</p><div class="slip">' +
          objective(g) +
          "</div>" +
          row(btn("hint:" + g.quest(), "Indice", "help"), confirm("Retour")),
      );
      break;
    case "map":
      out = panel(map(g), "atlas");
      break;
    case "journal":
      out = panel(notes(g), "journal");
      break;
    case "inventory":
      out = panel(inventory(g), "bag");
      break;
    case "inspect":
      out = panel(
        i < 4
          ? bauble(i) + title(decor[i][0]) + "<p>" + decor[i][2] + "</p>"
          : (i === 14 ? wholeTicket() : "") +
              '<p class="story">' +
              esc(
                {
                  12: calendarNote + "\n" + first,
                  14: ticketNote,
                  16: boxNote,
                  23: letter,
                }[i],
              ) +
              "</p>",
      );
      break;
    case "intro":
      out = panel(
        img("a15", "portrait") +
          tag("Le 24 décembre · Place des Flocons") +
          title("Bienvenue, " + esc(who) + " !") +
          '<p>La tempête a brisé l’étoile qui ouvre le chalet des cadeaux. Sept fragments sont tombés dans le village. Si on les réunissait avant la nuit ?</p><p>Pour commencer, j’ai noté quatre devinettes dans ton carnet. Elles mènent aux boules de notre grand sapin.</p><p class="slip">' +
          tips +
          "<br>Ou clique pour te déplacer et interagir.</p>" +
          confirm("Explorer"),
        "intro",
        false,
      );
      break;
    case "dialog":
      out = panel(
        (i.pic ? img(i.pic, "portrait") : "") +
          title(esc(i.name)) +
          '<p class="story">' +
          esc(i.line) +
          "</p>" +
          confirm(i.cta),
        "dialog",
        false,
      );
      break;
    case "hint": {
      const n = p.hints[i];
      out = panel(
        tag(
          (phaseText(i, p.boards[i])?.[0]
            ? phaseText(i, p.boards[i])[0] + " · "
            : "") +
            "Indice " +
            n +
            " sur 3",
        ) +
          title(puzzles[i][0]) +
          '<div class="hintHistory">' +
          Array.from(
            { length: n },
            (_, k) => "<p>" + esc(hintText(i, p, k)) + "</p>",
          ).join("") +
          "</div>" +
          row(
            n < 3 ? btn("more", "Indice suivant", "help") : "",
            confirm("Retour"),
          ),
      );
      break;
    }
    case "puzzle":
      out = puzzle(g, i);
      break;
    case "success":
      out = success(g, i);
      break;
    case "ending":
      cls = "veil ending-veil";
      out =
        endingSnow() +
        panel(
          (cfg.photo ? endingFrame(cfg.photo) : "") +
            '<div class="ending-letter">' +
            flourish +
            tag("Pour " + esc(who)) +
            title(esc(cfg.cadeau)) +
            '<p class="story">' +
            esc(cfg.message) +
            "</p><h3>" +
            esc(from) +
            "</h3>" +
            row(
              btn("replay", "Revoir", "reset"),
              btn("journal", "Souvenirs", "book"),
              btn("home", "Menu", "exit"),
            ) +
            "</div>",
          cfg.photo ? "ending with-photo" : "ending",
          false,
        );
      break;
  }
  $("#overlay").className = out ? cls || "veil" : "";
  $("#overlay").innerHTML = out;
  $("#hud").hidden = m !== "game";
  $("#context").hidden = m !== "game";
  if (m === "ending" && $(".photo")) {
    const photo = $(".photo");
    photo.onload = () => photo.classList.add("ready");
    photo.onerror = () => {
      photo.closest(".ending").classList.remove("with-photo");
      photo.closest(".ending-frame").remove();
    };
  }
}
export function context(g) {
  const o = g.focus || g.hover;
  const label = o
    ? "<kbd>" + (g.focus ? "E" : "↗") + "</kbd> " + esc(o.label)
    : "";
  if (label !== g.label) {
    g.label = label;
    $("#context").innerHTML = label;
  }
}

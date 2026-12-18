export const svg = (content, box = "0 0 24 24", cls = "icon") =>
  `<svg class="${cls}" viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;
const paths = {
  play: '<path fill="currentColor" d="M6 4 Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/>',
  pause: '<path stroke-width="4" d="M8 5V19M16 5V19"/>',
  sound: '<path d="M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19"/>',
  mute: '<path d="M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15"/>',
  full: '<path d="M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15"/>',
  close: '<path d="M6 6L18 18M6 18L18 6"/>',
  back: '<path d="M20 12H4M11 5L4 12L11 19"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M8.8 9A3.3 3.3 0 1 1 14 11.6Q12 13 12 14M12 17.5V17.6"/>',
  gear: '<path d="M10 2H14L15 5L17 6L20 5L22 9L19.6 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L7 18L4 19L2 15L4.4 13V11L2 9L4 5L7 6L9 5Z"/><circle cx="12" cy="12" r="3.3"/>',
  heart:
    '<path d="M12 21Q-2 12 4 5Q8 1 12 6Q16 1 20 5Q26 12 12 21Z" fill="currentColor"/>',
  book: '<path d="M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20M17 5V12L19 10L20 11V5"/>',
  bag: '<path d="M9 5V3Q12 1 15 3V5M5 10Q5 5 10 5H14Q19 5 19 10L21 19Q20 22 16 22H8Q4 22 3 19ZM4 12Q12 16 20 12M10 13V17H14V13"/>',
  map: '<path d="M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22"/>',
  reset: '<path d="M4 10A8.4 8.4 0 1 1 5 17M4 4V10H10"/>',
  tick: '<path d="M4 12L10 18L21 6"/>',
  pen: '<path d="M3 21L11 12M6 18Q6 5 21 3L18 10L14 11L16 12Q13 17 6 18ZM14 21H22"/>',
  star: '<path fill="currentColor" d="M12 1L15 8L23 9L17 14L19 22L12 18L5 22L7 14L1 9L9 8Z"/>',
  exit: '<path d="M12 21H4V3H12M10 12H22M17 7L22 12L17 17"/>',
  snow: Array.from(
    { length: 6 },
    (_, i) =>
      `<path transform="rotate(${i * 60} 12 12)" d="M12 12V1M9 4L12 7L15 4"/>`,
  ).join(""),
};
export const icon = (k) => svg(paths[k]);
export const img = (k, cls = "") =>
  `<img draggable="false" alt="" class="${cls}" src="assets/${k}.webp">`;
export const esc = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const btn = (act, label, iconName = "", cls = "btn") =>
  `<button class="${cls}" data-do="${act}">${iconName ? icon(iconName) : ""}${label}</button>`;
export const round = (act, label, k = act) =>
  `<button class="round" data-do="${act}" aria-label="${label}" title="${label}">${icon(k)}</button>`;
export const flourish = svg(
  `<g stroke="#ffdf91" stroke-width="2">${[1, -1].map((s) => `<g transform="translate(185 33) scale(${s} 1)"><path d="M30 2Q57 -10 102 2T181 0M38 6Q60 1 84 7"/><path d="M60 -3Q74 -19 83 -15Q80 -5 60 -3M93 -1Q102 -12 111 -11Q106 -2 93 -1M104 5Q118 3 124 17Q113 17 104 5" fill="#ffd675"/></g>`).join("")}</g><path fill="#ffc354" stroke="#fff1bc" d="M185 2L193 23L215 24L198 39L204 60L185 47L166 60L172 39L155 24L177 23Z"/><path d="M185 6V34L159 25L178 25ZM185 34L211 25L196 38L201 55ZM185 34L169 55L185 45Z" fill="#fff4b7" stroke="none"/>`,
  "0 0 370 66",
  "flourish",
);
export function star(count = 7) {
  const pts = Array.from({ length: 14 }, (_, i) => {
    const a = ((i - 1) * Math.PI) / 7 - Math.PI / 2,
      r = i % 2 ? 46 : 25;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)].join(" ");
  });
  return svg(
    Array.from(
      { length: 7 },
      (_, i) =>
        `<g class="${count === i + 1 ? "newbit" : ""}" stroke="#905a32" stroke-width="1.3"><path d="M50 50L${pts[2 * i]}L${pts[2 * i + 1]}L${pts[(2 * i + 2) % 14]}Z" fill="${i < count ? "#ffbf35" : "#d4c4a4"}"/><path d="M50 50L${pts[2 * i]}L${pts[2 * i + 1]}Z" fill="${i < count ? "#fff39c" : "#f3e7d2"}" stroke="none"/></g>`,
    ).join(""),
    "0 0 100 100",
    "star",
  );
}
export const colors = ["#28719a", "#ffe8b6", "#a62945", "#22785f"];
export const colorNames = ["Bleue", "Ivoire", "Bordeaux", "Verte"];
export function bauble(i) {
  return svg(
    `<g stroke="#6b4028" stroke-width="2"><circle cx="32" cy="10" r="7"/><rect x="22" y="15" rx="3" width="20" height="10" fill="#f3b550"/><circle cx="32" cy="45" r="23" fill="${colors[i]}"/><path d="M10 42L18 48L25 42L32 48L39 42L46 48L54 42" stroke="#ffc65b" stroke-width="4"/><ellipse cx="22" cy="33" rx="5" ry="3" fill="#fff" opacity=".7" stroke="none"/></g>`,
    "0 0 64 72",
    "bauble",
  );
}
export function lantern(i) {
  return svg(
    `<g stroke="#522d22" fill="#b46d32" stroke-width="3"><circle cx="45" cy="16" r="11" fill="none"/><path fill="${colors[i]}" d="M14 48H76L68 108H22Z"/><path d="M12 48L34 27H56L78 48ZM17 108H73L80 120H10Z"/><path d="M32 48L35 108M58 48L55 108" opacity=".42"/><path d="M45 62L50 75L60 79L50 83L45 96L40 83L30 79L40 75Z" fill="#fff6ad" stroke="#e9a856"/><path d="M24 41H66M22 114H68" stroke="#ffd681"/></g>`,
    "0 0 90 125",
    "lantern",
  );
}
export const sweets = ["Pain d’épices", "Biscuit", "Canne"];
export function sweet(i) {
  return svg(
    [
      '<path d="M25 25A12 12 0 1 1 39 25L51 22Q64 25 57 35L44 39L52 52Q49 65 39 59L32 49L24 59Q12 63 12 51L19 39L6 35Q0 24 11 22Z" fill="#b4602f"/><path stroke="ivory" d="M28 13H29M35 13H36M28 18Q32 22 36 18M32 31V32M32 38V39"/>',
      '<circle cx="32" cy="32" r="27" fill="#e69f4d"/><circle cx="32" cy="32" r="22" stroke="ivory" stroke-dasharray="4"/><path stroke-width="5" d="M21 23H22M31 40H32M42 25H43M21 37H22M41 39H42M32 20H33"/>',
      '<path d="M17 56L34 15Q42 -1 53 12Q57 17 52 26" stroke-width="14"/><path d="M17 56L34 15Q42 -1 53 12Q57 17 52 26" stroke="ivory" stroke-width="11"/><path d="M17 56L34 15Q42 -1 53 12Q57 17 52 26" stroke="#c83139" stroke-width="11" stroke-dasharray="7" stroke-linecap="butt"/>',
    ][i],
    "0 0 64 64",
    "sweet",
  );
}
export function chest() {
  const lock =
    '<rect x="69" y="71" width="22" height="28" rx="4" fill="#ffca58"/><circle cx="80" cy="82" r="3" fill="#432718"/>';
  return svg(
    `<g stroke="#642e20" stroke-width="3"><rect x="18" y="65" width="124" height="53" rx="7" fill="#98472c"/><path d="M22 84H139M22 103H139" opacity=".65"/><path fill="#edb851" d="M32 66H45V116H32ZM115 66H128V116H115Z"/><rect x="19" y="56" width="122" height="21" rx="5" fill="#411d18"/><path d="M23 70H137" stroke="#ffca5c" stroke-width="5"/>${lock}<g class="chestlid"><path d="M16 66V47Q16 28 40 28H120Q144 28 144 47V66Z" fill="#be5932"/><path d="M19 48H141"/><path d="M34 30V64M126 30V64M18 60H142" stroke="#ffc65f" stroke-width="9"/></g><path class="spark" fill="#ffed93" stroke="#d88428" d="M80 9L86 29L106 34L87 41L80 60L73 41L54 34L74 29Z"/></g>`,
    "0 -15 160 140",
    "chest",
  );
}

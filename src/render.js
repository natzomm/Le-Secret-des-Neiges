import { width as W, height as H, rooms } from "./scenes.js";

export const images = {};
export async function preload() {
  const names = [
    "village",
    "paquet",
    ...rooms.filter(Boolean),
    ...["o", "a", "m"].flatMap((k, i) =>
      Array.from({ length: [12, 16, 6][i] }, (_, j) => k + j),
    ),
  ];
  let count = 0;
  await Promise.all(
    names.map(async (name) => {
      const im = new Image();
      im.src = "assets/" + name + ".webp";
      await im.decode();
      images[name] = im;
      document.querySelector("progress").value = ++count / names.length;
    }),
  );
}
const TAU = Math.PI * 2;
function oval(c, x, y, rx, ry, col, angle = 0) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  c.fill();
}
function glow(c, x, y, size, color = "#ffdc78") {
  const g = c.createRadialGradient(x, y, 0, x, y, size);
  g.addColorStop(0, color);
  g.addColorStop(1, color + "00");
  c.fillStyle = g;
  c.fillRect(x - size, y - size, size * 2, size * 2);
}
function shine(c, x, y, r) {
  c.save();
  c.translate(x, y);
  glow(c, 0, 0, r * 2);
  c.fillStyle = "#fffee2";
  c.beginPath();
  c.moveTo(0, -r);
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0, 0, r, 0);
    c.rotate(Math.PI / 2);
  }
  c.fill();
  c.restore();
}
export function landscape(objects) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  let seed = 815;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = "#d2ebef";
  c.fillRect(0, 0, W, H);
  for (let j = 0; j < 3200; j++) {
    const x = rnd() * W,
      y = rnd() * H;
    oval(
      c,
      x,
      y,
      20 + rnd() * 120,
      6 + rnd() * 32,
      rnd() > 0.4 ? "#fffffb28" : "#87c9d519",
      rnd() * 0.45 - 0.23,
    );
  }
  const roads = [
    "M 200 1120 Q 604 1110 1060 907 Q 1380 792 1570 1090 Q 1760 1365 2240 1300 T 2950 1610",
    "M 300 1600 Q 560 1510 751 1370 Q 890 1250 1200 1237 Q 1680 1220 1870 890 Q 1990 738 2600 800",
    "M 1040 2000 Q 1530 1390 1540 1200 Q 1500 830 1500 434",
    "M 410 670 Q 960 960 990 1050 T 712 1580",
    "M 1080 950 Q 1590 650 1960 810 T 2220 1170 Q 2220 1400 2400 1770 L 2710 1920",
    "M 1230 1230 Q 1490 1410 1660 1480 T 2270 1730",
  ];
  c.lineCap = c.lineJoin = "round";
  for (const [w, col] of [
    [152, "#aeccd153"],
    [147, "#f9ffff"],
    [140, "#d7e8e8"],
    [137, "#fffdf2"],
    [112, "#fffef8"],
  ]) {
    const p = new Path2D();
    p.ellipse(1545, 1110, 345 + w * 0.48, 189 + w * 0.45, 0, 0, TAU);
    c.fillStyle = col;
    c.fill(p);
    for (const s of roads) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.stroke(new Path2D(s));
    }
  }
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * W,
      y = rnd() * H,
      r = rnd() ** 3 * 6 + 0.5;
    oval(c, x, y, r, r * 0.52, "#639aab30");
    oval(c, x, y - r * 0.3, r * 0.95, r * 0.45, "#fffffff2");
  }
  for (let i = 0; i < 22; i++) {
    const x = rnd() * W,
      y = rnd() * H;
    for (let j = 0; j < 8; j++) {
      const dx = x + j * 14,
        dy = y + j * 7 + (j % 2 ? 7 : 0);
      oval(c, dx, dy, 5, 3, "#a1cdd585", 0.5);
    }
  }
  for (const [rx, ry, color] of [
    [316, 163, "#fffef3"],
    [298, 148, "#8dc1ce"],
    [288, 140, "#f7ffff"],
    [286, 137, "#72b6d2"],
    [274, 129, "#94d4e5"],
    [254, 115, "#b1e2ea"],
  ])
    oval(c, 636, 1733, rx, ry, color);
  for (let i = 0; i < 72; i++) {
    let x = rnd() * 478 - 239,
      y = rnd() * 210 - 105;
    if ((x / 230) ** 2 + (y / 99) ** 2 < 1)
      oval(c, x + 636, y + 1733, 4 + rnd() * 45, 1.5, "#ffffffe3", -0.38);
  }
  for (let j = 0; j < 10; j++)
    for (let d = 0; d < 2; d++)
      oval(c, 956 + j * 20, 1829 + j * 9 + d * 8, 5, 3, "#527c8e96", 0.45);
  for (const o of objects) {
    if (!o.key) continue;
    const r = o.r;
    oval(
      c,
      o.x + r * 0.36,
      o.y - r * 0.13,
      r * 1.16,
      r * 0.33,
      "#408eac30",
      -0.23,
    );
    oval(c, o.x + 4, o.y - r * 0.11, r * 1.03, r * 0.28, "#49859c36");
    if (o.house) oval(c, o.x - 60, o.y, 79, 20, "#fff3c970");
  }
  const pic = c.getImageData(0, 0, W, H);
  for (let i = 0; i < pic.data.length; i += 4) {
    const u = 10 * (rnd() - 0.5);
    for (let n = 0; n < 3; n++) pic.data[i + n] += u;
  }
  c.putImageData(pic, 0, 0);
  return canvas;
}
const snow = Array.from({ length: 220 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
  Math.random() * TAU,
]);
function snowfall(c, w, h, t) {
  c.save();
  for (const [a, b, size, phi] of snow) {
    const y = ((b * (h + 20) + t * (15 + size * 52)) % (h + 20)) - 10;
    const x =
      ((a * (w + 50) + Math.sin(phi + t * 0.8) * 11 + t * 9) % (w + 50)) - 25;
    c.globalAlpha = 0.35 + size * 0.58;
    oval(c, x, y, 0.7 + size * 2.7, 0.8 + size * 2.8, "#fffef0");
  }
  c.restore();
}
function smoke(c, x, y, t) {
  c.save();
  for (let j = 0; j < 8; j++) {
    const m = (j / 8 + t * 0.23) % 1;
    c.globalAlpha = (1 - m) * 0.55;
    oval(
      c,
      x + Math.sin(7 * m + t * 1.7 + x) * m * 23 + m * 17,
      y - m * 107,
      5 + 18 * m,
      10 + 12 * m,
      "#fffdf4",
    );
  }
  c.restore();
}
function sprite(c, key, x, y, h, flip = false, tilt = 0) {
  const im = images[key];
  if (!im) return;
  const w = (h * im.width) / im.height;
  c.save();
  c.translate(x, y);
  if (flip) c.scale(-1, 1);
  if (tilt) c.rotate(tilt);
  c.drawImage(im, -w / 2, -h, w, h);
  c.restore();
}
function hero(c, g, t, s) {
  const p = g.save,
    moving = g.moving,
    jump = Math.max(0, g.cheer - t);
  const cycle = g.stride,
    dy = moving ? Math.abs(Math.sin(cycle)) * 0.055 : Math.sin(t * 3) * 0.008;
  const tall = p.hero === 0 ? 102 : 84,
    h = tall * s;
  const frame =
    g.face === "up"
      ? 3
      : g.face === "side"
        ? moving && Math.cos(cycle) < 0
          ? 2
          : 1
        : 0;
  const bounce = Math.abs(Math.sin(jump * 8)) * jump * 24;
  oval(c, p.x + 3, p.y, 31 * s, 10 * s, "#28425155");
  sprite(
    c,
    "a" + (p.hero + frame),
    p.x,
    p.y - dy * h - bounce,
    h,
    g.left,
    (moving ? Math.sin(cycle) * 0.07 : 0) +
      (g.touch > t ? 0.19 : 0) +
      (jump ? Math.sin(jump * 12) * 0.15 : 0),
  );
  if (jump)
    for (let i = 0; i < 7; i++)
      shine(
        c,
        p.x + Math.sin((i * TAU) / 7) * 65,
        p.y - h * 0.55 + Math.cos((i * TAU) / 7) * 68,
        9 * jump,
      );
}
function gift(c, x, y, t) {
  const open = Math.min(1, Math.max(0, (t - 0.67) * 1.1)),
    lift = 1 - (1 - open) ** 3;
  const unroll = Math.min(1, t / 0.73);
  const size = 164,
    box = images.paquet;
  oval(c, x + 3, y - 11, 75, 18, "#45171488");
  c.save();
  c.translate(x - size / 2, y - size);
  c.scale(size / 1254, size / 1254);
  const seam = "M0 600L109 630L806 768L1175 447L1254 447";
  const part = (clip) => {
    c.save();
    c.clip(new Path2D(clip));
    c.drawImage(box, 0, 0, 1254, 1254);
    c.restore();
  };
  if (lift > 0) {
    const lip = new Path2D("M109 630L431 320L1134 481L807 767Z");
    c.fillStyle = "#ffcb54";
    c.fill(lip);
    c.save();
    c.globalAlpha = lift;
    glow(c, 607, 487, 1150, "#ffec92");
    c.restore();
  }
  part(seam + "L1254 1254L0 1254Z");
  c.save();
  c.translate(600 + lift * 122, 496 - lift * 836);
  c.rotate(lift * 0.27 + Math.sin(5 * Math.PI * unroll) * 0.046);
  c.translate(-600, -496);
  part("M0 606L109 636L806 774L1175 453L1254 453L1254 0L0 0Z");
  c.restore();
  c.restore();
  if (t > 0 && t < 1.3) {
    c.save();
    c.translate(x, y - 115);
    c.globalAlpha = Math.max(0, 1 - t * 0.76);
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, 0);
      const d = side * unroll;
      c.bezierCurveTo(
        95 * d,
        -93,
        -46 * d,
        38,
        148 * d,
        -19 + Math.sin(t * 7) * 35,
      );
      c.strokeStyle = "#ffcf59";
      c.lineWidth = 7;
      c.stroke();
      c.strokeStyle = "#fff2b0";
      c.lineWidth = 2;
      c.stroke();
    }
    c.restore();
  }
  if (lift) {
    c.save();
    c.globalAlpha = 0.74 * lift;
    glow(c, x, y - 94, 165, "#fff694");
    c.restore();
    for (let i = 0; i < 20; i++)
      shine(
        c,
        x + Math.sin(i * 61) * 98,
        y - 80 - ((t * 133 + i * 12) % 184),
        10 * lift,
      );
  }
}
export function marker(o) {
  return [o.markX ?? o.x, o.markY ?? o.y - o.h - 14];
}
function badge(c, o, t, focus) {
  const [x, y] = marker(o),
    f = focus ? 1.2 : 1;
  c.save();
  c.translate(x, y + 3 * Math.sin(t * 3 + o.x));
  c.scale(f, f);
  c.shadowColor = "#492b1c8c";
  c.shadowBlur = 6;
  c.shadowOffsetY = 3;
  c.beginPath();
  c.arc(0, 0, 16, 0, TAU);
  c.fillStyle = focus ? "#9d253b" : "#194c49";
  c.fill();
  c.shadowColor = "transparent";
  c.strokeStyle = "#ffde91";
  c.lineWidth = 2;
  c.stroke();
  if (o.animal) {
    for (const x of [-6, 0, 6]) oval(c, x, 0, 1.9, 1.9, "#ffedb9");
  } else if (o.id === "exit") {
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, -8);
    c.lineTo(0, 8);
    c.moveTo(-7, 1);
    c.lineTo(0, 8);
    c.lineTo(7, 1);
    c.stroke();
  } else shine(c, 0, 0, 11);
  c.restore();
}
function festive(c, x, y, xx, yy, t) {
  const n = 19;
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const m = i / n,
      px = x + m * (xx - x),
      py = y + (yy - y) * m + 49 * Math.sin(m * Math.PI);
    c.lineTo(px, py);
  }
  c.lineWidth = 2.6;
  c.strokeStyle = "#284440";
  c.stroke();
  for (let i = 0; i <= n; i++) {
    const m = i / n,
      px = x + m * (xx - x),
      py = y + (yy - y) * m + 49 * Math.sin(m * Math.PI);
    glow(c, px, py, 12 + 5 * Math.sin(i + t * 2));
    oval(c, px, py + 3, 4, 6, i % 3 ? "#fff8bc" : "#ff7848");
  }
}
// Film muet d’Orion, dans le cadre de l’écran du cinéma.
function winterShow(c, t, start) {
  const age = start ? t - start : 4;
  c.save();
  if (start) {
    const light = c.createLinearGradient(1152, 256, 710, 154);
    light.addColorStop(0, "#fff9a9b5");
    light.addColorStop(1, "#fff3b314");
    c.globalAlpha = Math.min(1, age * 4) * (0.86 + 0.12 * Math.sin(44 * t));
    c.fillStyle = light;
    c.beginPath();
    c.moveTo(1152, 260);
    c.lineTo(644, 80);
    c.lineTo(630, 232);
    c.lineTo(1152, 274);
    c.fill();
    glow(c, 1152, 265, 80);
    c.globalAlpha = 1;
  }
  c.clip(
    new Path2D(
      "M644 78 L913 80 Q917 113 929 151 L929 238 L631 233 L631 144 Q641 119 644 78 Z",
    ),
  );
  c.translate(631, 78);
  c.scale(1, 160 / 151);
  const bg = c.createLinearGradient(0, 0, 0, 144);
  bg.addColorStop(0, "#102244");
  bg.addColorStop(0.6, "#33728d");
  bg.addColorStop(1, "#f1bb88");
  c.globalAlpha = Math.min(1, age * 2);
  c.fillStyle = bg;
  c.fillRect(0, 0, 298, 151);
  for (let i = 0; i < 31; i++)
    shine(
      c,
      (i * 83 + 21) % 299,
      (i * 53 + 10) % 90,
      1.9 + 1.4 * Math.sin(t * 2 + i),
    );
  c.fillStyle = "#aad3de";
  c.beginPath();
  c.moveTo(0, 66);
  c.lineTo(56, 110);
  c.lineTo(102, 80);
  c.lineTo(175, 117);
  c.lineTo(243, 69);
  c.lineTo(298, 106);
  c.lineTo(298, 151);
  c.lineTo(0, 151);
  c.fill();
  oval(c, 101, 171, 231, 61, "#e3f6f7");
  for (const [x, y, h] of [
    [5, 129, 79],
    [31, 128, 50],
    [57, 122, 28],
    [96, 120, 21],
    [239, 132, 44],
    [272, 146, 69],
    [288, 148, 88],
  ]) {
    sprite(c, "o1", x, y, h);
  }
  if (age < 1.6) {
    const x = age * 184,
      y = age * 38;
    c.lineWidth = 1.6;
    c.strokeStyle = "#fff6bbcc";
    c.beginPath();
    c.moveTo(x - 31, y - 7);
    c.lineTo(x, y);
    c.stroke();
    shine(c, x, y, 10);
  }
  for (let i = 0; i < 68; i++)
    oval(
      c,
      (i * 77 + 7 * Math.sin(t + i)) % 302,
      (i * 61 + t * (9 + (i % 19))) % 154,
      1,
      1,
      "#ffffffce",
    );
  c.globalAlpha = Math.max(0, Math.min(1, (age - 0.6) * 2));
  c.translate(149, 64);
  const r = 30 + Math.sin(3 * t) * 2;
  glow(c, 0, 0, r * 2.35);
  c.rotate(Math.max(0, 1.65 - age) * 1.6);
  c.fillStyle = "#ffea8d";
  c.strokeStyle = "ivory";
  c.lineWidth = 1.5;
  c.beginPath();
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7 - Math.PI / 2,
      d = i % 2 ? r * 0.52 : r;
    c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  c.closePath();
  c.fill();
  c.stroke();
  shine(c, 0, 0, 17);
  c.restore();
  if (start && age > 1.8) {
    const k = Math.min(1, (age - 1.8) / 1.1);
    shine(c, 780, 145 + 225 * k, 15 + 42 * k);
  }
}
export function render(g, t) {
  const { ctx: c, w, h, save: p } = g;
  c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
  if (!p) {
    const s = Math.max(w / 1672, h / 941),
      dx = (w - s * 1672) / 2,
      dy = (h - s * 941) / 2;
    c.save();
    c.translate(dx, dy);
    c.scale(s, s);
    c.drawImage(images.village, 0, 0, 1672, 941);
    smoke(c, 264, 111, t);
    smoke(c, 456, 340, t + 0.5);
    for (const [k, [x, y]] of [
      [1521, 90],
      [107, 162],
      [1449, 360],
      [1561, 289],
      [134, 65],
      [1490, 455],
      [997, 604],
      [1101, 584],
      [186, 485],
      [308, 603],
      [1184, 77],
    ].entries()) {
      c.globalAlpha = 0.36 + 0.23 * Math.sin(t * 1.7 + k * 7);
      glow(c, x, y, k === 1 ? 101 : 33);
    }
    c.restore();
    snowfall(c, w, h, t);
    return;
  }
  const indoor = p.scene !== 0,
    { z, dx, dy } = g.camera;
  c.save();
  if (indoor) {
    c.fillStyle = "#291e1a";
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.43;
    c.drawImage(images[rooms[p.scene]], -w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
    c.globalAlpha = 1;
  }
  c.translate(dx, dy);
  c.scale(z, z);
  if (indoor) {
    c.drawImage(images[rooms[p.scene]], 0, 0, 1440, 810);
    if (p.scene === 2 && p.done.includes(5)) winterShow(c, t, g.screening);
    if (p.scene === 1 && p.done.includes(3)) {
      c.fillStyle = "#3e210fde";
      c.fillRect(1170, 397, 150, 22);
      glow(c, 1243, 405, 43);
    }
    if (p.scene === 4 && p.done.includes(9))
      for (let i = 0; i < 9; i++)
        glow(
          c,
          1272 + (i % 3) * 53,
          191 + Math.floor(i / 3) * 53,
          31 + 8 * Math.sin(t * 3 + i),
        );
    if (p.scene === 7) {
      c.save();
      c.beginPath();
      c.rect(870, 107, 280, 118);
      c.clip();
      c.translate(870, 107);
      snowfall(c, 1200, 650, t);
      c.restore();
      c.globalAlpha = 0.2 + Math.sin(12 * t) * 0.045;
      glow(c, 185, 334, 220, "#ff912a");
      c.globalAlpha = 1;
      gift(c, 1250, 466, g.opening ? t - g.opening : p.end ? 2 : 0);
    }
  } else {
    c.drawImage(g.land, 0, 0);
    for (let j = 0; j < 19; j++)
      shine(
        c,
        636 + 204 * Math.sin(j * 13),
        1733 + 68 * Math.cos(j * 16),
        Math.max(0, 7 * Math.sin(t * 2 + j)),
      );
    for (const [x, y, when] of g.steps) {
      if (t - when > 4) continue;
      c.globalAlpha = (4 + when - t) * 0.18;
      oval(c, x, y, 6, 3, "#6199a9");
    }
    c.globalAlpha = 1;
  }
  if (g.path.length) {
    const last = g.path.at(-1);
    c.strokeStyle = "#97503999";
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(last.x, last.y, 18, 8, 0, 0, TAU);
    c.stroke();
  }
  const visible = g.objects.filter(
    (o) =>
      o.x + o.h / 2 >= -dx / z - 80 &&
      o.x - o.h / 2 < (w - dx) / z + 80 &&
      o.y >= -dy / z &&
      o.y - o.h < (h - dy) / z,
  );
  const layers = [...visible, { base: p.y, player: true }].sort(
    (a, b) => a.base - b.base,
  );
  for (const o of layers) {
    if (o.player) {
      hero(c, g, t, indoor ? 1.42 : 1);
      continue;
    }
    if (!o.key) continue;
    const { x, y, h: hh } = o;
    if (o.animal) oval(c, x, y, hh * 0.31, hh * 0.09, "#2413164f");
    if (o.house)
      smoke(c, x + (o.flip ? -0.25 : 0.25) * hh, y - hh * 0.96, t + x);
    if (
      p.y < o.base &&
      p.y > y - hh - 10 &&
      Math.abs(x - p.x) < hh * 0.44 &&
      !o.animal
    )
      c.globalAlpha = 0.49;
    sprite(
      c,
      o.key,
      x,
      y,
      hh * (o.animal ? 1 + 0.022 * Math.sin(t * 2.9 + x) : 1),
      o.flip,
      o.animal ? 0.026 * Math.sin(t * 1.5 + x) : 0,
    );
    c.globalAlpha = 1;
    if (o.key === "o2") glow(c, x, y - hh * 0.77, 32 + 4 * Math.sin(x + t * 3));
    if (o.id === "tree") {
      if (p.done.includes(0))
        for (let i = 0; i < 4; i++) {
          const dx = [-42, 44, -56, 60][i],
            dy = [146, 173, 88, 108][i];
          oval(
            c,
            x + dx,
            y - dy,
            11,
            11,
            ["#58abc9", "#fffed3", "#dc2444", "#4d9d64"][i],
          );
          shine(c, x + dx - 2, y - dy - 4, 5);
        }
      if (p.done.includes(1))
        for (let i = 0; i < 22; i++)
          shine(
            c,
            x + Math.cos(i * 12.7) * 70,
            y - 65 - ((i * 17) % 169),
            5 + Math.sin(i + t * 2) * 4,
          );
    }
    if (o.house && o.id) {
      const [mx, my] = marker(o);
      if (g.door === o.id) {
        c.fillStyle = "#612c20";
        c.fillRect(mx - 28, my - 18, 55, 78);
        glow(c, mx, my + 10, 100);
      } else if (p.done.includes(1) || (o.id === "door7" && g.count === 7))
        shine(c, mx, my, 11 + Math.sin(t + x) * 5);
    }
  }
  if (!indoor && p.done.includes(1)) {
    festive(c, 1195, 977, 1400, 674, t);
    festive(c, 1690, 672, 1820, 963, t);
  }
  for (const o of visible)
    if (o.id && g.marked(o)) badge(c, o, t, o === g.focus || o === g.hover);
  c.restore();
  if (!indoor) snowfall(c, w, h, t);
  if (g.transition > t) {
    c.globalAlpha = Math.max(
      0,
      Math.sin(((g.transition - t) * Math.PI) / 0.72),
    );
    c.fillStyle = "#fff5db";
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 1;
  }
}

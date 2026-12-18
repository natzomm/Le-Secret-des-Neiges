import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { rocks, solveIce, wires, turn } from "../src/logic.js";
global.window = {};
await import("../config.js");
const { village, interior, width, height } = await import("../src/scenes.js");
const out = "test-results/";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.CHANNEL || undefined,
});
const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
p.setDefaultTimeout(19000);
p.on("pageerror", (e) => errors.push(String(e)));
p.on("console", (e) => {
  if (e.type() === "error") errors.push(e.text());
});
const pause = (n) => p.waitForTimeout(n);
const state = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("neiges.aventure.1")));
const act = (s) =>
  p
    .locator('[data-do="' + s + '"]:visible')
    .last()
    .click();
const shot = async (n) => {
  await pause(310);
  assert.deepEqual(
    await p.evaluate(() => [window.scrollX, window.scrollY]),
    [0, 0],
  );
  if (process.env.GAME_URL) return;
  await sharp(await p.screenshot())
    .resize(940)
    .toFile(out + n + ".png");
};
const wait = async (s) => p.locator(s).first().waitFor({ state: "visible" });
const close = async () => act("close");
const clickSlot = (i) => p.locator('[data-slot="' + i + '"]').click();
const swap = async (a, b) => {
  await clickSlot(a);
  await clickSlot(b);
};
const map = async (n) => {
  await act("map");
  await act("go:" + n);
};
const inside = async (n) => {
  await p.waitForFunction(
    (n) => JSON.parse(localStorage.getItem("neiges.aventure.1")).scene === n,
    n,
    { timeout: 22000 },
  );
  await pause(590);
};
const clamp = (v, l, h) => Math.max(l, Math.min(v, h));
async function world(id) {
  const s = await state();
  const o = (s.scene ? interior(s.scene) : village).find((o) => o.id === id);
  const x = o.markX ?? o.x,
    y = o.markY ?? o.y - o.h * 0.55;
  const z = s.scene ? 1 : s.zoom;
  const dx = s.scene ? 0 : clamp(720 - s.x * z, 1440 - width * z, 0),
    dy = s.scene ? 0 : clamp(405 - (s.y - 131) * z, 810 - height * z, 0);
  await pause(470);
  await p.mouse.click(((x * z + dx) * 8) / 9, ((y * z + dy) * 8) / 9);
}
async function puzzle(i) {
  await wait(".puzzle");
  const s = await state();
  assert.ok(s.seen.includes(i), "énigme " + i);
  console.log("Plateau", i + 1, await p.locator("h2").innerText());
  await shot("p" + i);
  const overflow = await p
    .locator(".panel")
    .evaluate((el) => el.scrollHeight - el.clientHeight);
  assert.ok(overflow <= 3, "débordement " + i + " " + overflow);
  await act("hint:" + i);
  await act("more");
  await act("more");
  await close();
  assert.equal((await state()).hints[i], 3);
}
async function win(i) {
  await wait(".success");
  assert.ok((await state()).done.includes(i));
  if ([1, 4, 13].includes(i)) await shot("success" + i);
  await close();
}
async function sort(i) {
  const b = (await state()).boards[i];
  for (let j = 0; j < b.length; j++)
    if (b[j] !== j) {
      const k = b.indexOf(j);
      await swap(j, k);
      [b[j], b[k]] = [b[k], b[j]];
    }
  if (i !== 4) await act("verify");
}
async function digits(str) {
  for (const [i, n] of [...str].entries())
    for (let j = 0; j < +n; j++) await act("up:" + i);
  await act("verify");
}
async function cinema() {
  await act("verify");
  assert.equal((await state()).boards[5].phase, 0);
  for (const id of [3, 0, 2, 4, 1]) await act("stub:" + id);
  await shot("stubs");
  await p.locator('[data-slot="0"]').dragTo(p.locator('[data-slot="2"]'));
  assert.deepEqual((await state()).boards[5].seats, [0, 4, 3, 1, 2]);
  await act("reset");
  await swap(0, 2);
  await swap(1, 3);
  await swap(2, 4);
  await swap(3, 4);
  await act("verify");
  await checkPhase(5, 1, "tickets");
  assert.deepEqual(
    await p
      .locator("[data-entry]")
      .evaluateAll((list) => list.map((el) => el.value)),
    ["", "", "", "", ""],
  );
  await act("verify");
  await p.locator("[data-entry]").first().fill("11");
  await act("reset");
  for (const [j, v] of ["14", "5", "9", "7", "5"].entries())
    await p.locator("[data-entry]").nth(j).fill(v);
  await resumeAt(5);
  await act("verify");
  await checkPhase(5, 2, "letters");
  await act("dialDown:0");
  assert.equal((await state()).boards[5].letters[0], "Z");
  await act("reset");
  await p.keyboard.type("abcde");
  await act("verify");
  assert.ok(!(await state()).done.includes(5));
  await act("reset");
  await p.keyboard.type("neigd");
  await act("dialUp:4");
  await act("verify");
  await pause(1100);
  await shot("projected");
}
async function checkPhase(i, phase, label) {
  const s = await state();
  assert.equal(s.boards[i].phase, phase);
  assert.equal(s.hints[i], 0);
  await shot(label);
  const overflow = await p
    .locator(".panel")
    .evaluate((el) => el.scrollHeight - el.clientHeight);
  assert.ok(overflow <= 3, "débordement " + label + " " + overflow);
  await act("hint:" + i);
  await act("more");
  await act("more");
  await close();
}
async function resumeAt(i) {
  const before = (await state()).boards[i];
  await p.reload();
  await act("continue");
  await world("p" + i);
  await wait(".puzzle");
  assert.deepEqual((await state()).boards[i], before);
}
async function bakery() {
  const place = async (item, pan) => {
    await act("food:" + item);
    await act("pan:" + pan);
  };
  await digits("423");
  assert.ok(!(await state()).done.includes(6));
  await act("reset");
  await p.locator('[data-food="0"]').dragTo(p.locator('[data-pan="1"]'));
  assert.deepEqual((await state()).boards[6].pans, [[], [0]]);
  await place(1, 0);
  await shot("unequal");
  await place(1, 0);
  await checkPhase(6, 1, "balance1");
  await act("clearPans");
  for (const v of [2, 0, 1]) await place(v, 0);
  await place(4, 1);
  await checkPhase(6, 2, "balance2");
  await resumeAt(6);
  await act("reset");
  await place(3, 0);
  await place(2, 1);
  await place(0, 1);
  await checkPhase(6, 3, "balance3");
  await act("verify");
  assert.ok(!(await state()).done.includes(6));
  await digits("423");
}
async function lake() {
  await p.keyboard.type("abcd");
  await act("verify");
  assert.equal((await state()).boards[11].phase, 0);
  await act("reset");
  for (const i of [11, 14, 20, 15]) await act("type:" + i);
  await act("verify");
  await checkPhase(11, 1, "prints");
  await act("sample:2");
  await act("verify");
  assert.equal((await state()).boards[11].phase, 1);
  await act("reset");
  await act("sample:3");
  await act("verify");
  await checkPhase(11, 2, "route");
  for (const i of [1, 3, 5, 7, 8, 10]) await act("walkTo:" + i);
  await act("verify");
  assert.ok(!(await state()).done.includes(11));
  await act("undoPath");
  assert.equal((await state()).boards[11].path.at(-1), 8);
  await p.locator(".puzzlebar [data-do=reset]").click();
  assert.deepEqual((await state()).boards[11].path, [0]);
  for (const i of [1, 3, 4]) await act("walkTo:" + i);
  await resumeAt(11);
  await shot("trail");
  for (const i of [5, 7, 8, 10]) await act("walkTo:" + i);
  await act("verify");
}
try {
  await p.goto(
    process.env.GAME_URL ||
      pathToFileURL(
        process.cwd() + "/" + (process.env.PROD ? "dist/" : "") + "index.html",
      ).href,
  );
  await wait(".mainmenu");
  await shot("menu");
  await act("settings");
  await p.locator("[data-volume=music]").press("ArrowRight");
  await act("audio");
  await act("audio");
  await close();
  await act("credits");
  await close();
  await act("new");
  await act("pick:4");
  await close();
  assert.equal((await state()).hero, 4);
  assert.equal(
    await p.evaluate(
      () => JSON.parse(localStorage.getItem("neiges.audio.1")).music,
    ),
    0.39,
  );
  for (const key of ["w", "a", "s", "d", "z", "q", "ArrowRight", "ArrowDown"]) {
    const before = await state();
    await p.keyboard.down(key);
    await pause(191);
    await p.keyboard.up(key);
    await pause(230);
    const after = await state();
    assert.ok(before.x !== after.x || before.y !== after.y, "marche " + key);
  }
  await shot("pingouin");
  await p.keyboard.press("Escape");
  await act("home");
  await act("new");
  await act("close");
  await act("new");
  await act("replace");
  await act("pick:0");
  await close();
  await shot("place");
  for (let i = 0; i < 4; i++) {
    await world("find" + i);
    await wait(".dialog");
    await close();
  }
  assert.deepEqual((await state()).found, [0, 1, 2, 3]);
  await p.keyboard.press("i");
  await shot("bag");
  await act("inspect:1");
  await close();
  await close();
  await p.keyboard.press("c");
  await shot("journal");
  await close();
  await map(0);
  await puzzle(0);
  await p.locator('[data-ball="0"]').dragTo(p.locator('[data-target="0"]'));
  for (let i = 1; i < 4; i++) {
    await p.locator('[data-ball="' + i + '"]').click();
    await p.locator('[data-target="' + i + '"]').click();
  }
  await win(0);
  await p.keyboard.press("e");
  await puzzle(1);
  await act("verify");
  await sort(1);
  await win(1);
  await map(7);
  await wait(".dialog");
  assert.match(await p.locator("h2").innerText(), /fermé/);
  await close();
  for (let i = 1; i <= 4; i++) {
    await map(i);
    await inside(i);
    await shot("room" + i);
    await world("p" + 2 * i);
    await puzzle(2 * i);
    if (i === 1) {
      await act("date:14");
      await act("verify");
      await p.reload();
      await act("continue");
      assert.equal((await state()).boards[2], 14);
      assert.equal((await state()).hero, 0);
      await world("p2");
      await wait(".puzzle");
      await act("date:1");
      await act("verify");
    }
    if (i === 2) await sort(4);
    if (i === 3) await bakery();
    if (i === 4) {
      await act("wire:0");
      await act("reset");
      const b = (await state()).boards[8];
      for (let j = 0; j < 25; j++)
        while (b[j] !== wires()[j]) {
          await act("wire:" + j);
          b[j] = turn(b[j]);
        }
    }
    await win(2 * i);
    if (i === 3)
      for (let k = 0; k < 3; k++) {
        await world("note" + k);
        await wait(".dialog");
        await close();
      }
    await world("p" + (2 * i + 1));
    await puzzle(2 * i + 1);
    if (i === 1 || i === 3) await sort(2 * i + 1);
    if (i === 2) await cinema();
    if (i === 4) {
      await act("light:2");
      await act("reset");
      for (const j of [0, 2, 3, 4, 7, 8]) await act("light:" + j);
    }
    await win(2 * i + 1);
    await world("exit");
    await inside(0);
  }
  await map(5);
  await puzzle(10);
  await act("slide:0");
  await pause(330);
  await act("reset");
  for (const d of solveIce(rocks).get(40)) {
    await act("slide:" + d);
    await pause(322);
  }
  await win(10);
  await shot("lake");
  await world("p11");
  await puzzle(11);
  await lake();
  await win(11);
  await map(7);
  await wait(".dialog");
  assert.match(await p.locator("h2").innerText(), /fermé/);
  await close();
  assert.equal((await state()).scene, 0);
  await map(6);
  await wait(".dialog");
  await close();
  await puzzle(12);
  await sort(12);
  await win(12);
  await shot("forest");
  await world("p13");
  await puzzle(13);
  for (let i = 0; i < 3; i++) await act("caesar:1");
  await act("verify");
  await win(13);
  assert.equal((await state()).done.length, 14);
  assert.deepEqual(
    (await state()).done.filter((i) => i % 2),
    [1, 3, 5, 7, 9, 11, 13],
  );
  await map(7);
  await puzzle(14);
  await act("journal");
  await shot("notes");
  await close();
  await act("verify");
  await digits("1107");
  await inside(7);
  await shot("final");
  await world("gift");
  await pause(2050);
  await shot("opening");
  await wait(".ending");
  await pause(1800);
  if (window.NOEL.photo) {
    await wait(".ending .photo.ready");
    const visible = await p.locator(".photo").evaluate((photo) => {
      const r = photo.getBoundingClientRect();
      return (
        photo.naturalWidth > 0 &&
        getComputedStyle(photo).objectFit === "contain" &&
        r.top >= 0 &&
        r.left >= 0 &&
        r.bottom <= innerHeight &&
        r.right <= innerWidth
      );
    });
    assert.ok(visible, "Photo de fin chargée et entièrement visible");
  }
  await shot("reveal");
  assert.equal((await state()).done.length, 15);
  assert.equal((await state()).end, true);
  await act("replay");
  await wait(".ending");
  await act("journal");
  await close();
  await act("home");
  await p.reload();
  await act("continue");
  await wait(".ending");
  assert.deepEqual(errors, []);
  console.log("15 énigmes, 7 fragments, fin et reprise vérifiés.");
} catch (e) {
  await shot("failure");
  console.log(
    "État",
    await state(),
    errors,
    await p.locator("body").innerText(),
  );
  throw e;
} finally {
  await browser.close();
}

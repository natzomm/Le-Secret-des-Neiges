import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
global.window = {};
await import("../config.js");
const { newGame } = await import("../src/state.js");
const browser = await chromium.launch({
  channel: process.env.CHANNEL || undefined,
});
const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const out = "test-results/";
await mkdir(out, { recursive: true });
const fail = [];
p.on("pageerror", (e) => fail.push(String(e)));
const act = (s) =>
  p
    .locator('[data-do="' + s + '"]:visible')
    .last()
    .click();
const shot = async (n) => {
  await p.waitForTimeout(500);
  await sharp(await p.screenshot())
    .resize(1152)
    .toFile(out + n + ".png");
};
const url = pathToFileURL(
  process.cwd() + "/" + (process.env.PROD ? "dist/" : "") + "index.html",
).href;
async function save(patch) {
  const s = Object.assign(newGame(0), patch);
  await p.evaluate(
    (s) => localStorage.setItem("neiges.aventure.1", JSON.stringify(s)),
    s,
  );
  await p.reload();
  await act("continue");
}
async function home() {
  await p.keyboard.press("Escape");
  await act("home");
}
try {
  await p.goto(url);
  await p.locator(".mainmenu").waitFor();
  await shot("large-menu");
  await save({ x: 1536, y: 1150 });
  await p.keyboard.down("w");
  await p.waitForTimeout(1230);
  await p.keyboard.up("w");
  await p.waitForTimeout(340);
  const y = await p.evaluate(
    () => JSON.parse(localStorage.getItem("neiges.aventure.1")).y,
  );
  assert.ok(y >= 1055 && y < 1110, "collision du sapin " + y);
  await shot("front");
  await home();
  await save({ x: 1540, y: 909 });
  await shot("behind");
  await home();
  await save({ x: 1336, y: 1106, done: [0, 1] });
  await shot("garland");
  await home();
  const end = {
    scene: 7,
    x: 1130,
    y: 540,
    done: Array.from({ length: 15 }, (_, i) => i),
    end: true,
  };
  await p.evaluate(
    (s) => localStorage.setItem("neiges.aventure.1", JSON.stringify(s)),
    Object.assign(newGame(4), end),
  );
  await p.reload();
  await p.evaluate(() => {
    window.NOEL.photo = "assets/village.webp";
    window.NOEL.message = "Une très longue lettre de test. ".repeat(24);
  });
  await act("continue");
  await p.locator(".photo").waitFor();
  await p.waitForTimeout(1800);
  await shot("photo");
  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [1600, 1000],
    [1280, 720],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(120);
    const layout = await p
      .locator(".ending")
      .evaluate((el) => ({
        overflow: el.scrollHeight - el.clientHeight,
        bottom: el.getBoundingClientRect().bottom,
      }));
    assert.ok(
      layout.overflow <= 1 && layout.bottom <= height,
      "lettre " + JSON.stringify(layout),
    );
  }
  await act("journal");
  await shot("small-notes");
  await p.locator(".entries").evaluate((el) => (el.scrollTop = 500));
  assert.deepEqual(await p.evaluate(() => [scrollX, scrollY]), [0, 0]);
  await act("close");
  await act("home");
  assert.deepEqual(fail, []);
  console.log(
    "Collision, profondeur, mise en page et photo configurable vérifiées.",
  );
} finally {
  await browser.close();
}

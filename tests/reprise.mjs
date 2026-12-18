import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
global.window = {};
await import("../config.js");
const { newGame } = await import("../src/state.js");
const { village, interior } = await import("../src/scenes.js");
const root = process.cwd() + "/" + (process.env.PROD ? "dist/" : "");
const browser = await chromium.launch({
  channel: process.env.CHANNEL || undefined,
});
const tab = await browser.newPage({ viewport: { width: 1366, height: 768 } });
await mkdir("test-results", { recursive: true });
const errors = [];
tab.on("pageerror", (e) => errors.push(String(e)));
tab.setDefaultTimeout(7500);
const storage = () =>
  tab.evaluate(() => JSON.parse(localStorage.getItem("neiges.aventure.1")));
const click = (key) =>
  tab
    .locator('[data-do="' + key + '"]:visible')
    .last()
    .click();
const testCase = async (id, scene, done, transform) => {
  const o = (scene ? interior(scene) : village).find((o) => o.id === id);
  const s = {
    ...newGame(4),
    scene,
    done,
    x: o.ax,
    y: o.ay,
    seen: done.slice(),
  };
  transform(s);
  await tab.goto("about:blank");
  await tab.goto(pathToFileURL(root + "index.html").href);
  await tab.locator(".mainmenu").waitFor();
  await tab.evaluate(
    (save) => localStorage.setItem("neiges.aventure.1", JSON.stringify(save)),
    s,
  );
  await tab.reload();
  await click("continue");
  await tab.waitForFunction(() =>
    document.querySelector("#context").textContent.includes("E"),
  );
  await tab.keyboard.press("e");
  await tab.locator(".panel").waitFor();
  const now = await storage();
  assert.deepEqual(now.done, done);
  assert.equal(now.hero, 4);
  assert.equal(now.scene, scene);
};
const legacy = (s) => {
  s.boards[5] = [0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1];
  s.boards[6] = { pans: [[0], [1]], digits: [1, 0, 0] };
  s.boards[11] = [2, 0, 1];
};
try {
  // Une ancienne partie retourne sur chacun des objets déjà terminés.
  for (const [id, scene, done] of [
    ["p5", 2, [4, 5]],
    ["p6", 3, [6, 7]],
    ["p11", 0, [10, 11]],
  ]) {
    await testCase(id, scene, done, legacy);
    await tab.locator(".dialog").waitFor();
    await click("close");
    await tab.keyboard.press("e");
    await tab.locator(".dialog").waitFor();
    assert.deepEqual((await storage()).done, done);
    assert.equal(await tab.locator(".counter b").textContent(), "1 / 7");
  }
  // Le code déjà inscrit dans une sauvegarde ne doit pas ouvrir une porte verrouillée.
  await testCase("door7", 0, [1, 3, 5, 7, 9, 13], (s) => {
    legacy(s);
    s.boards[14] = [1, 1, 0, 7];
  });
  assert.match(await tab.locator(".dialog h2").textContent(), /fermé/);
  assert.equal(await tab.locator(".lock").count(), 0);
  await testCase("p11", 0, [10], legacy);
  await tab.locator(".case11.phase0").waitFor();
  assert.doesNotMatch(await tab.locator(".puzzle").innerText(), /loup/i);
  await click("journal");
  assert.doesNotMatch(
    await tab.locator(".entries").innerText(),
    /griffes|loup/i,
  );
  await click("close");
  await tab.keyboard.type("loup");
  await click("verify");
  await tab.locator(".case11.phase1").waitFor();
  await testCase("p6", 3, [], legacy);
  assert.deepEqual((await storage()).boards[6].digits, [1, 0, 0]);
  await click("journal");
  assert.doesNotMatch(
    await tab.locator(".entries").innerText(),
    /biscuit pèse|équilibre deux biscuits|423/i,
  );
  await tab.setViewportSize({ width: 1920, height: 1080 });
  await testCase("p5", 2, [4], (s) => {
    const b = s.boards[5];
    b.phase = 1;
    b.seats = [0, 1, 2, 3, 4];
  });
  await tab.waitForTimeout(600);
  await tab.screenshot({ path: "test-results/note-orion.png" });
  assert.equal(await tab.locator(".projection-note strong").count(), 2);
  assert.doesNotMatch(
    await tab.locator(".puzzle").innerText(),
    /NEIGE|miroir|lentille/i,
  );
  assert.ok(
    await tab
      .locator(".puzzle")
      .evaluate((el) => el.clientHeight >= el.scrollHeight - 1),
  );
  assert.ok(
    await tab
      .locator("[data-entry]")
      .evaluateAll((fields) => fields.every((field) => !field.value)),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Reprises v1, fragments non dupliqués, verrou du chalet et écrans sans réponse vérifiés.",
  );
} finally {
  await browser.close();
}

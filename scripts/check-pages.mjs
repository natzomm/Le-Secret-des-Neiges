import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// Un site de projet est servi dans un sous-dossier, avec des chemins sensibles à la casse.
const live = process.argv[2];
const base = new URL(live || "https://example.invalid/Le-Secret-des-Neiges/");
assert.ok(base.pathname.endsWith("/"), "Le chemin du site doit finir par /");
const root = new URL("../dist/", import.meta.url);
const paths = (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) =>
    relative(
      fileURLToPath(root),
      join(entry.parentPath, entry.name),
    ).replaceAll("\\", "/"),
  )
  .filter((file) => file !== "assets/finale/LISEZ-MOI.txt");

global.window = {};
await import("../dist/config.js");
const html = await readFile(new URL("index.html", root), "utf8");
const css = await readFile(new URL("style.css", root), "utf8");
const refs = [
  ...Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), (m) => m[1]),
  ...Array.from(css.matchAll(/url\(["']?([^)"']+)/g), (m) => m[1]),
  window.NOEL.photo,
].filter(Boolean);
for (const ref of refs) {
  const url = new URL(ref, base);
  assert.ok(url.href.startsWith(base.href), "Chemin hors projet : " + ref);
  assert.ok(
    paths.includes(decodeURIComponent(url.href.slice(base.href.length))),
    "Fichier absent : " + ref,
  );
}
console.log("Chemins vérifiés sous", base.pathname);

// Avec une URL, comparer aussi les octets effectivement servis, y compris les images dynamiques.
if (live) {
  for (let i = 0; i < paths.length; i += 6) {
    await Promise.all(
      paths.slice(i, i + 6).map(async (file) => {
        const url = new URL(file === "index.html" ? "." : file, base);
        const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
        assert.equal(res.status, 200, url.href);
        const local = await readFile(new URL(file, root));
        assert.ok(
          local.equals(Buffer.from(await res.arrayBuffer())),
          "Contenu différent : " + file,
        );
      }),
    );
  }
  console.log(
    paths.length,
    "fichiers du site identiques au build de production.",
  );
}

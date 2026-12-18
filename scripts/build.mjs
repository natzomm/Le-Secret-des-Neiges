import { build } from "esbuild";
import { cp, mkdir, copyFile } from "node:fs/promises";
const prod = process.argv.includes("--prod");
const dest = prod ? "dist/" : "";
if (prod) await mkdir(dest, { recursive: true });
for (const [family, weights] of Object.entries({
  "berkshire-swash": [400],
  nunito: [600, 800],
  fraunces: [700],
})) {
  const root = "node_modules/@fontsource/" + family + "/";
  await copyFile(root + "LICENSE", "assets/fonts/" + family + "-LICENSE.txt");
  for (const w of weights)
    await copyFile(
      root + "files/" + family + "-latin-" + w + "-normal.woff2",
      "assets/fonts/" + family + "-" + w + ".woff2",
    );
}
await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  format: "iife",
  target: "es2020",
  outfile: dest + "jeu.js",
  minify: prod,
  legalComments: "none",
});
if (prod)
  for (const name of ["assets", "config.js", "index.html", "style.css"])
    await cp(name, dest + name, { recursive: true });

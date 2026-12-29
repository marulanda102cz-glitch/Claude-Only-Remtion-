#!/usr/bin/env node
/**
 * Renderiza cuadros sueltos y los junta en una sola imagen para revisarlos.
 * Uso: node hoja.mjs <Composición> <salida.png> <columnas> <frame> <frame> ...
 * Con BUNDLE=<carpeta de `npx remotion bundle`> no vuelve a empaquetar en cada cuadro.
 */
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const [comp, out, cols, ...frames] = process.argv.slice(2);
if (!frames.length) {
  console.error(
    "Uso: node hoja.mjs <Composición> <salida.png> <columnas> <frame> ...",
  );
  process.exit(2);
}
const dir = mkdtempSync(join(tmpdir(), "hoja-"));
let bundle = process.env.BUNDLE;
if (!bundle) {
  bundle = join(dir, "bundle");
  execFileSync("npx", ["remotion", "bundle", "--out-dir", bundle], {
    stdio: "ignore",
  });
}
// En la nube el Chrome de Remotion no lee el certificado del proxy y fallan las fuentes de Google.
const cloud = "/opt/pw-browsers/chromium";
const browser = existsSync(cloud)
  ? [
      `--browser-executable=${cloud}`,
      "--chrome-mode=chrome-for-testing",
      "--gl=swangle",
    ]
  : ["--gl=angle"];
const run = promisify(execFile);
const queue = frames.map((f, i) => [f, i]);
await Promise.all(
  [0, 1, 2].map(async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const file = join(dir, `${String(job[1]).padStart(3, "0")}.png`);
      await run("npx", [
        "remotion",
        "still",
        bundle,
        comp,
        file,
        `--frame=${job[0]}`,
        "--scale=0.5",
        "--log=error",
        "--timeout=120000",
        ...browser,
      ]);
    }
  }),
);
const rows = Math.ceil(frames.length / Number(cols));
execFileSync("ffmpeg", [
  "-loglevel",
  "error",
  "-y",
  "-i",
  join(dir, "%03d.png"),
  "-vf",
  `scale=400:-1,tile=${cols}x${rows}:padding=6:color=gray`,
  "-frames:v",
  "1",
  out,
]);
console.log(`Listo: ${out}`);

#!/usr/bin/env node
/**
 * Exporta el video por tramos en paralelo y los une. El vidrio usa un solo núcleo por
 * navegador cuando no hay GPU, así que un render normal tarda unas cuatro veces más.
 * Uso: node exportar.mjs <Composición> <frames> <salida.mp4> [audio.mp3]
 * Si se corta, vuelve a correrlo con el mismo TRAMOS=<carpeta>: retoma donde iba. Cambia de
 * carpeta si cambiaste el video.
 */
import { execFile, execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

const [comp, totalTxt, out, audio] = process.argv.slice(2);
const total = Number(totalTxt);
if (!out || !total) {
  console.error(
    "Uso: node exportar.mjs <Composición> <frames> <salida.mp4> [audio.mp3]",
  );
  process.exit(2);
}
const dir = resolve(
  process.env.TRAMOS ?? mkdtempSync(join(tmpdir(), "vidrio-")),
);
mkdirSync(dir, { recursive: true });
console.log(`Tramos en ${dir}`);
const bundle = join(dir, "bundle");
if (!existsSync(bundle))
  execFileSync("npx", ["remotion", "bundle", "--out-dir", bundle], {
    stdio: "ignore",
  });

const cloud = "/opt/pw-browsers/chromium";
const browser = existsSync(cloud)
  ? [
      `--browser-executable=${cloud}`,
      "--chrome-mode=chrome-for-testing",
      "--gl=swangle",
    ]
  : ["--gl=angle"];
const run = promisify(execFile);
const LARGO = 46;
const cola = [];
for (let a = 0; a < total; a += LARGO)
  cola.push([a, Math.min(total, a + LARGO) - 1]);
const nombre = (a) => join(dir, `${String(a).padStart(5, "0")}.mp4`);
const archivos = cola.map(([a]) => nombre(a));
await Promise.all(
  Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
    for (let tramo = cola.shift(); tramo; tramo = cola.shift()) {
      const [a, b] = tramo;
      if (existsSync(nombre(a))) continue;
      const tmp = join(dir, `tmp-${a}.mp4`);
      await run("npx", [
        "remotion",
        "render",
        bundle,
        comp,
        tmp,
        `--frames=${a}-${b}`,
        "--muted",
        "--concurrency=1",
        "--timeout=120000",
        "--crf=17",
        "--jpeg-quality=95",
        "--log=error",
        ...browser,
      ]);
      renameSync(tmp, nombre(a));
      console.log(`Listo ${a}-${b}`);
    }
  }),
);
const lista = join(dir, "lista.txt");
writeFileSync(lista, archivos.map((f) => `file '${f}'`).join("\n"));
// Rango y color estándar: sin esto algunos celulares muestran los colores lavados.
execFileSync(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    lista,
    ...(audio
      ? [
          "-i",
          audio,
          "-map",
          "0:v",
          "-map",
          "1:a",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
        ]
      : []),
    "-vf",
    "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
    "-colorspace",
    "bt709",
    "-color_primaries",
    "bt709",
    "-color_trc",
    "bt709",
    "-color_range",
    "tv",
    "-c:v",
    "libx264",
    "-crf",
    "17",
    "-movflags",
    "+faststart",
    "-shortest",
    out,
  ],
  { stdio: "inherit" },
);
console.log(`Listo: ${out}`);

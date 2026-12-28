#!/usr/bin/env node
/**
 * Arma la pista de voz: corta frases de una o varias tomas y pone cada una en su segundo.
 * Uso, desde la raíz del proyecto: node montar-voz.mjs voz.json   (formato: assets/voz.ejemplo.json)
 * Necesita ffmpeg instalado: el que trae Remotion no incluye estos filtros.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

const { duracion, salida, tomas, cortes } = JSON.parse(readFileSync(process.argv[2] ?? "voz.json", "utf8"));
const names = Object.keys(tomas);
let last = 0;
for (const c of [...cortes].sort((x, y) => x.en - y.en)) {
  if (!names.includes(c.toma)) throw new Error(`No existe la toma "${c.toma}"`);
  if (c.en < last - 0.001) throw new Error(`"${c.texto}" empieza en ${c.en} pero la anterior termina en ${last.toFixed(2)}`);
  last = c.en + c.a - c.de;
}
if (last > duracion) throw new Error(`La voz termina en ${last.toFixed(2)} s y el video dura ${duracion} s`);

const parts = cortes.map(({ toma, de, a, en, ganancia = 0 }, i) => {
  const out = (a - de - 0.05).toFixed(3);
  return `[${names.indexOf(toma)}:a]atrim=${de}:${a},asetpts=PTS-STARTPTS,volume=${ganancia}dB,afade=t=in:d=0.02,afade=t=out:st=${out}:d=0.05,adelay=${Math.round(en * 1000)}:all=1[p${i}]`;
});
const all = cortes.map((_, i) => `[p${i}]`).join("");
const graph = `${parts.join(";")};${all}amix=inputs=${cortes.length}:normalize=0,apad,atrim=0:${duracion},loudnorm=I=-15:TP=-1.5:LRA=9[out]`;
mkdirSync(dirname(salida), { recursive: true });
execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...names.flatMap((n) => ["-i", tomas[n]]), "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "192k", salida], { stdio: "inherit" });
console.log(`Listo: ${salida}`);

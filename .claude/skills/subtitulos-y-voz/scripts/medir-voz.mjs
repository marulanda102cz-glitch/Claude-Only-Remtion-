#!/usr/bin/env node
/** Lista las frases de un audio (entre pausas) con su volumen. Uso: node medir-voz.mjs voz.mp3 [pausa=0.2] [umbral=-38] */
import { spawnSync } from "node:child_process";

const [file, gap = "0.2", floor = "-38"] = process.argv.slice(2);
if (!file) {
  console.error("Uso: node medir-voz.mjs <audio> [pausa mínima en s] [umbral en dB]");
  process.exit(2);
}
const ff = (args) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args, "-f", "null", "-"], { encoding: "utf8" }).stderr;
const log = ff(["-i", file, "-af", `silencedetect=n=${floor}dB:d=${gap}`]);
const time = log.match(/Duration: (\d+):(\d+):([\d.]+)/);
if (!time) {
  console.error(log);
  process.exit(1);
}
const total = +time[1] * 3600 + +time[2] * 60 + +time[3];
const starts = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, +m[1]));
const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
let from = 0;
const phrases = [];
starts.forEach((s, i) => {
  if (s - from > 0.05) phrases.push([from, s]);
  from = ends[i] ?? total;
});
if (total - from > 0.05) phrases.push([from, total]);
console.log(`${file}: ${total.toFixed(2)} s`);
for (const [a, b] of phrases) {
  const mean = ff(["-ss", String(a), "-to", String(b), "-i", file, "-af", "volumedetect"]).match(/mean_volume: ([-\d.]+)/)?.[1];
  console.log(`${a.toFixed(2)} → ${b.toFixed(2)}  (${(b - a).toFixed(2)} s)  ${mean} dB`);
}

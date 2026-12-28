#!/usr/bin/env node
/**
 * Dice en qué frame del video suena cada palabra, para cortar los subtítulos.
 * Uso: node palabras-a-frames.mjs voz.json <toma> palabras.json [fps=30]
 * palabras.json: [{ "text", "start", "end" }], como lo devuelve ElevenLabs en `words`.
 */
import { readFileSync } from "node:fs";

const [config, take, file, fps = "30"] = process.argv.slice(2);
const { cortes } = JSON.parse(readFileSync(config, "utf8"));
const raw = JSON.parse(readFileSync(file, "utf8"));
let tag = false;
for (const { text, start } of raw.words ?? raw) {
  // Salta las indicaciones de actuación, como [short pause].
  if (text.startsWith("[")) tag = true;
  const skip = tag;
  if (text.endsWith("]")) tag = false;
  if (skip) continue;
  const cut = cortes.find((c) => c.toma === take && start >= c.de - 0.05 && start < c.a);
  if (cut) console.log(`${String(Math.round((start - cut.de + cut.en) * Number(fps))).padStart(5)}  ${text}`);
}

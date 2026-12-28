/**
 * Arma public/cuba/voz.mp3 y sintetiza public/cuba/musica.mp3 con los tiempos de src/data/guion.ts.
 * Uso: node scripts/cuba-audio.mjs   (necesita ffmpeg; no usa claves ni créditos)
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DURACION, ESCENAS, FPS, INICIO } from "../src/data/guion.ts";

const dir = mkdtempSync(join(tmpdir(), "cuba-"));
const total = DURACION / FPS;
const config = join(dir, "voz.json");
writeFileSync(
  config,
  JSON.stringify({
    duracion: total,
    salida: "public/cuba/voz.mp3",
    tomas: { original: "assets/cuba/voz-original.mp3" },
    cortes: ESCENAS.map((e, i) => ({
      toma: "original",
      de: e.voz.de,
      a: e.voz.a,
      en: INICIO[i] / FPS + e.voz.entra,
      texto: `Escena ${e.id}`,
    })),
  }),
);
execFileSync("node", [".claude/skills/subtitulos-y-voz/scripts/montar-voz.mjs", config], { stdio: "inherit" });

// Música: acorde grave y sostenido (re menor con novena) y un pulso suave. Sin golpes ni sirenas.
const SR = 44100;
const N = Math.round(total * SR);
const TAU = Math.PI * 2;
const sevenA = INICIO[6] / FPS;
const sevenB = INICIO[7] / FPS;
const clamp = (x) => Math.min(1, Math.max(0, x));
const notas = [73.42, 110, 146.83, 174.61, 220, 329.63];
const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const t = i / SR;
  // En silencio total durante la escena 7.
  const env = clamp(t / 1.2) * clamp((total - t) / 2.5) * (t < sevenB ? clamp((sevenA - t) / 0.4) : clamp((t - sevenB) / 0.8));
  let l = 0;
  let r = 0;
  notas.forEach((f, k) => {
    const mueve = 0.6 + 0.4 * Math.sin(TAU * t * (0.05 + k * 0.013) + k);
    const g = (mueve * 0.5) / (1 + k * 0.45);
    for (const [h, a] of [[1, 1], [2, 0.3], [3, 0.12]]) {
      l += g * a * Math.sin(TAU * f * h * 0.9985 * t + k);
      r += g * a * Math.sin(TAU * f * h * 1.0015 * t + k * 1.7);
    }
  });
  const b = t % 1;
  const pulso = 0.5 * Math.sin(TAU * 146.83 * t) * clamp(b / 0.03) * Math.exp(-b * 6);
  pcm.writeInt16LE(Math.round(Math.tanh((l + pulso) * 0.25) * env * 26000), i * 4);
  pcm.writeInt16LE(Math.round(Math.tanh((r + pulso) * 0.25) * env * 26000), i * 4 + 2);
}
const raw = join(dir, "m.raw");
writeFileSync(raw, pcm);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "s16le", "-ar", String(SR), "-ac", "2", "-i", raw, "-b:a", "192k", "public/cuba/musica.mp3"], { stdio: "inherit" });
console.log("Listo: public/cuba/musica.mp3");

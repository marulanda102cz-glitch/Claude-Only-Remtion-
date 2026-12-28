/** Arma public/voz.mp3 con los cortes de VOICE_CUTS (src/msj-promo/timing.ts). */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DURATION, FPS, VOICE_CUTS } from "../src/msj-promo/timing.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const total = DURATION / FPS;
const parts = VOICE_CUTS.map(({ src: [a, b], at, take, gain = 0 }, i) => {
  const d = b - a;
  const ms = Math.round(at * 1000);
  return `[${take === "mjs" ? 1 : 0}:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,volume=${gain}dB,afade=t=in:d=0.02,afade=t=out:st=${(d - 0.05).toFixed(3)}:d=0.05,adelay=${ms}:all=1[p${i}]`;
});
const mix = VOICE_CUTS.map((_, i) => `[p${i}]`).join("");
const graph = `${parts.join(";")};${mix}amix=inputs=${VOICE_CUTS.length}:normalize=0,apad,atrim=0:${total},loudnorm=I=-15:TP=-1.5:LRA=9[out]`;
execFileSync(
  // El ffmpeg que trae Remotion no incluye estos filtros: hace falta uno instalado.
  "ffmpeg",
  ["-y", "-loglevel", "error", "-i", join(root, "assets/msj/voz-original.mp3"), "-i", join(root, "assets/msj/voz-mjs.mp3"), "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "192k", join(root, "public/voz.mp3")],
  { stdio: "inherit", cwd: root },
);
console.log("Listo: public/voz.mp3");

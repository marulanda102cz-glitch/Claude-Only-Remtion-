/** Efectos del promo de socios, sintetizados y suaves para no tapar la voz. */
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import {
  CAL,
  CAUSAS,
  COBRO,
  DURATION,
  FINAL,
  LEVANTA,
  LISTA,
  MORPH,
} from "../src/socios/tiempos.ts";

const SR = 44100;
const N = Math.round((DURATION / 30) * SR);
const out = new Float32Array(N);
const TAU = Math.PI * 2;
let seed = 11;
const ruido = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 31 - 1;
const toca = (frame, dur, fn, gain) => {
  const s0 = Math.round((frame / 30) * SR);
  for (let i = 0; i < dur * SR; i++)
    if (s0 + i >= 0 && s0 + i < N)
      out[s0 + i] += fn(i / SR) * gain * Math.min(1, (dur * SR - i) / 400);
};
const aire = ([a, b], gain = 0.3) => {
  const dur = (b - a) / 30 + 0.1;
  let lo = 0;
  let bp = 0;
  toca(
    a,
    dur,
    (s) => {
      const env = Math.sin((s / dur) * Math.PI) ** 2;
      const f = 2 * Math.sin((Math.PI * (260 + 1500 * env)) / SR);
      lo += f * bp;
      bp += f * (ruido() - lo - 0.9 * bp);
      return bp * env;
    },
    gain,
  );
};
const golpe = (at, gain = 0.5) => {
  let p = 0;
  toca(
    at,
    0.35,
    (s) => {
      p += (46 + 100 * Math.exp(-s * 34)) / SR;
      return Math.sin(TAU * p) * Math.exp(-s * 12);
    },
    gain,
  );
};
const tono = (at, f, gain = 0.12, cae = 16) =>
  toca(
    at,
    0.4,
    (s) =>
      (Math.sin(TAU * f * s) + 0.25 * Math.sin(TAU * f * 2 * s)) *
      Math.min(1, s * 500) *
      Math.exp(-s * cae),
    gain,
  );

Object.values(MORPH).forEach((w) => {
  aire(w);
  golpe(w[1] - 1, 0.32);
});
// El disco toca el piso en cada repetición.
for (let f = LEVANTA.fin - LEVANTA.ciclo / 2; f > 0; f -= LEVANTA.ciclo)
  golpe(f, 0.6);
[0, 1, 2, 3].forEach((i) => tono(CAL.in + 2 + i * 4, 620 + i * 60, 0.08));
[0, 1].forEach((i) => tono(CAL.semana2 + i * 4, 520, 0.1));
golpe(CAL.semana3, 0.4);
COBRO.toques.forEach((t) => {
  tono(t, 988, 0.1);
  tono(t + 3, 1319, 0.1);
});
[0, 6].forEach((d) => tono(COBRO.falla + d, 175, 0.26, 9));
golpe(COBRO.falla, 0.5);
[0, 1, 2, 3, 4].forEach((i) => tono(LISTA.paga + i * 2, 740 + i * 40, 0.05));
for (let i = 0; i < 7; i++)
  tono(LISTA.cuenta[0] + i * 3, 440 + i * 30, 0.05, 40);
golpe(LISTA.resalta, 0.5);
CAUSAS.vacia.forEach((t) => {
  aire([t, t + 9], 0.16);
  tono(t + 6, 330, 0.09);
});
CAUSAS.llena.forEach((t, i) => {
  golpe(t + 6, 0.35);
  tono(t + 7, [523, 659, 784][i], 0.12, 10);
});
golpe(FINAL.sienta[0] + 11, 0.4);
[523, 659, 784].forEach((f, i) => tono(MORPH.bancoALogo[1] + i * 3, f, 0.1, 6));
golpe(FINAL.lema, 0.3);
tono(FINAL.sigue, 1047, 0.08, 8);

const buf = Buffer.alloc(44 + N * 2);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + N * 2, 4);
buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 2, 28);
buf.writeUInt16LE(2, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(N * 2, 40);
for (let n = 0; n < N; n++)
  buf.writeInt16LE(Math.round(Math.tanh(out[n]) * 0.6 * 32767), 44 + n * 2);
const tmp = "public/socios/efectos.wav";
writeFileSync(tmp, buf);
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-loglevel",
    "error",
    "-i",
    tmp,
    "-c:a",
    "libmp3lame",
    "-b:a",
    "160k",
    "public/socios/efectos.mp3",
  ],
  { stdio: "inherit" },
);
rmSync(tmp);
console.log("Listo: public/socios/efectos.mp3");

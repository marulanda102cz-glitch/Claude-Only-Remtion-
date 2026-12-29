/** Sonido del clip Liquid Glass, sintetizado: aire al salir, gota al frenar y base suave. */
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { DURATION, SALTOS } from "../src/liquid-glass/tiempos.ts";

const SR = 44100;
const N = Math.round(DURATION * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
const TAU = Math.PI * 2;
let seed = 7;
const ruido = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 31) - 1;
const toca = (at, dur, fn, gain, pan = 0) => {
  const s0 = Math.round(at * SR);
  for (let i = 0; i < dur * SR; i++) {
    if (s0 + i < 0 || s0 + i >= N) continue;
    const v = fn(i / SR) * gain * Math.min(1, (dur * SR - i) / 400);
    L[s0 + i] += v * (1 - Math.max(0, pan));
    R[s0 + i] += v * (1 + Math.min(0, pan));
  }
};
const aire = (at, gain, pan) => {
  let lo = 0, bp = 0;
  toca(at - 0.12, 0.62, (s) => {
    const env = Math.sin(Math.min(1, s / 0.62) ** 0.6 * Math.PI) ** 2;
    const f = 2 * Math.sin((Math.PI * (350 + 3200 * env)) / SR);
    lo += f * bp;
    bp += f * (ruido() - lo - 0.9 * bp);
    return bp * env;
  }, gain, pan);
};
/** Gota: tono que sube y tiembla al ritmo del rebote del vidrio. */
const gota = (at, gain, base = 300, pan = 0) => {
  let p = 0;
  toca(at, 0.5, (s) => {
    p += (base * (1 + 0.9 * (1 - Math.exp(-s * 26))) * (1 + 0.16 * Math.sin(TAU * 7.3 * s) * Math.exp(-s * 5))) / SR;
    return (Math.sin(TAU * p) + 0.2 * Math.sin(TAU * 2 * p)) * Math.min(1, s * 250) * Math.exp(-s * 11);
  }, gain, pan);
};
const cristal = (at, gain) =>
  [1318, 1976, 2637].forEach((f, i) =>
    toca(at + i * 0.045, 0.9, (s) => Math.sin(TAU * f * s) * Math.min(1, s * 400) * Math.exp(-s * 7), gain, i - 1 ? 0.3 : -0.3));

// Base: acordes suaves que cambian con cada escena y un pulso grave.
const cortes = [0, ...SALTOS.map((s) => s + 0.2), DURATION];
[[41, 60, 64, 69], [38, 57, 60, 65], [43, 59, 62, 67], [36, 60, 64, 67]].forEach((ch, i) => {
  const dur = cortes[i + 1] - cortes[i] + 0.25;
  ch.forEach((m, k) => {
    const f = 440 * 2 ** ((m - 69) / 12);
    toca(cortes[i], dur, (s) => (Math.sin(TAU * f * s) + 0.35 * Math.sin(TAU * f * 2.003 * s)) * Math.min(1, s / 0.2) * Math.min(1, (dur - s) / 0.5), k ? 0.035 : 0.09, (k - 1.5) * 0.3);
  });
});
const pulso = (at, gain) => {
  let p = 0;
  toca(at, 0.3, (s) => { p += (44 + 90 * Math.exp(-s * 32)) / SR; return Math.sin(TAU * p) * Math.exp(-s * 11); }, gain);
};
aire(0, 0.5, 0);
gota(0.22, 0.26);
pulso(0.2, 0.5);
SALTOS.forEach((s, i) => {
  aire(s + 0.06, 0.6, [-0.3, 0, 0.3][i]);
  pulso(s + 0.24, 0.65);
  gota(s + 0.26, 0.3, [300, 260, 340][i]);
});
gota(SALTOS[1] + 0.34, 0.2, 380, 0.4);
gota(SALTOS[1] + 0.42, 0.18, 460, -0.4);
cristal(SALTOS[2] + 0.42, 0.08);

const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let n = 0; n < N; n++) {
  const fin = Math.min(1, (N - n) / (0.5 * SR)) * 0.85;
  buf.writeInt16LE(Math.round(Math.tanh(L[n] * 1.3) * fin * 32767), 44 + n * 4);
  buf.writeInt16LE(Math.round(Math.tanh(R[n] * 1.3) * fin * 32767), 46 + n * 4);
}
const tmp = "public/liquid-glass/audio.wav";
writeFileSync(tmp, buf);
execFileSync("npx", ["remotion", "ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-c:a", "libmp3lame", "-b:a", "256k", "public/liquid-glass/audio.mp3"], { stdio: "inherit" });
rmSync(tmp);

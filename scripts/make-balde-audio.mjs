/**
 * Sintetiza la música de fondo y los sonidos de "El balde" a partir de src/balde/timing.ts.
 * Sin samples ni claves. Uso: node scripts/make-balde-audio.mjs
 */
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DURATION, T } from "../src/balde/timing.ts";

const SR = 44100;
const N = Math.round((DURATION / 30) * SR);
const TAU = Math.PI * 2;
const out = join(
  dirname(fileURLToPath(import.meta.url)),
  "../public/balde/ambiente.mp3",
);
const mixBus = [new Float32Array(N), new Float32Array(N)];
const at = (frame) => frame / 30;
const clamp = (x) => Math.max(0, Math.min(1, x));
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

let seed = 11;
const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const noise = () => rand() * 2 - 1;

const filter = () => {
  let a = 0;
  let b = 0;
  return (x, freq, q = 0.8) => {
    const g = Math.tan((Math.PI * freq) / SR);
    const k = 1 / q;
    const v1 = (a + g * (x - b)) / (1 + g * (g + k));
    const v2 = b + g * v1;
    a = 2 * v1 - a;
    b = 2 * v2 - b;
    return { lp: v2, bp: v1 };
  };
};

const play = (start, dur, gain, fn, pan = 0) => {
  const from = Math.round(start * SR);
  const len = Math.round(dur * SR);
  for (let i = 0; i < len; i++) {
    const n = from + i;
    if (n < 0 || n >= N) continue;
    const v = fn(i / SR) * gain * Math.min(1, (len - i) / 300);
    mixBus[0][n] += v * (1 - Math.max(0, pan));
    mixBus[1][n] += v * (1 + Math.min(0, pan));
  }
};

/** Agua corriendo: ruido filtrado que burbujea. `env` recibe el segundo del video. */
const water = (start, end, freq, gain, env, pan) => {
  const f = filter();
  const g = filter();
  play(
    start,
    end - start,
    gain,
    (s) => {
      const wobble =
        1 + 0.35 * Math.sin(TAU * 5.3 * s) * Math.sin(TAU * 3.1 * s + 1);
      return (
        (f(noise(), freq * wobble, 1.6).bp +
          g(noise(), freq * 0.38 * wobble, 2.2).bp * 0.9) *
        env(start + s)
      );
    },
    pan,
  );
};

/** Burbuja: tono corto que sube. */
const blub = (t, freq, gain, pan = 0) => {
  let p = 0;
  play(
    t,
    0.11,
    gain,
    (s) => {
      p += (freq * (1 + s * 7)) / SR;
      return Math.sin(TAU * p) * Math.min(1, s * 300) * Math.exp(-s * 32);
    },
    pan,
  );
};

const thud = (t, gain, low = 52) => {
  let p = 0;
  const f = filter();
  play(t, 0.35, gain, (s) => {
    p += (low + 120 * Math.exp(-s * 45)) / SR;
    return (
      Math.sin(TAU * p) * Math.exp(-s * 13) +
      f(noise(), 1500, 1).bp * Math.exp(-s * 70) * 0.7
    );
  });
};

const whoosh = (t, gain) => {
  const f = filter();
  play(
    t - 0.22,
    0.5,
    gain,
    (s) =>
      f(noise(), 500 + 2600 * Math.sin((Math.PI * s) / 0.5), 1).bp *
      Math.sin((Math.PI * s) / 0.5) ** 2,
  );
};

// ── Agua ──
const stop = at(T.dry[0]);
// La fuga suena más cerca en el gancho y se apaga cuando todo se detiene.
water(
  0,
  at(T.dry[1]),
  1500,
  0.2,
  (t) => (t < 3 ? 1 : 0.5) * clamp((at(T.dry[1]) - t) / (at(T.dry[1]) - stop)),
  0.25,
);
for (const [a, b] of T.pours) {
  water(
    at(a),
    at(b) + 0.12,
    850,
    0.34,
    (t) => clamp((t - at(a)) / 0.1) * clamp((at(b) + 0.12 - t) / 0.15),
    -0.25,
  );
  for (let t = at(a) + 0.12; t < at(b); t += 0.075 + rand() * 0.07)
    blub(t, 260 + rand() * 260, 0.13, -0.2);
}
for (let f = T.dry[1] + 16; f < T.plug[0]; f += 19) blub(at(f), 720, 0.12, 0.3);

// ── Acciones ──
whoosh(at(95), 0.3);
thud(at(T.jugDown[0] + 13), 0.35, 90);
for (let f = T.walk[0] + 8; f < T.walk[1]; f += 11) thud(at(f), 0.1, 80);
whoosh(at(T.zoomIn[0] + 14), 0.22);
thud(at(T.redHole), 0.55, 44);
whoosh(at(T.lensIn[0] + 12), 0.24);
thud(at(T.plug[1]), 0.75, 58);
blub(at(T.plug[1]), 380, 0.3);
// El nivel sube: burbujas cada vez más agudas, como al llenar un vaso.
const [r0, r1] = T.rise.map(at);
water(r0, r1, 900, 0.2, (t) => Math.sin((Math.PI * (t - r0)) / (r1 - r0)));
for (let t = r0; t < r1; t += 0.06)
  blub(t, 240 + 620 * ((t - r0) / (r1 - r0)), 0.13);
whoosh(at(T.flood[0] + 13), 0.5);
[0, 4, 8].forEach((d, i) => thud(at(T.logo + d + 2), 0.36, 62 + i * 8));

// ── Música: suave, se corta cuando todo se detiene y vuelve al tapar el hueco ──
const BEAT = 0.5;
const pluck = (t, midi, gain, pan = 0) => {
  const f = filter();
  let p = 0;
  play(
    t,
    0.7,
    gain,
    (s) => {
      p += hz(midi) / SR;
      const x = (p % 1 < 0.5 ? 0.5 : -0.5) + Math.sin(TAU * p);
      return (
        f(x, 350 + 1500 * Math.exp(-s * 12), 1).lp *
        Math.min(1, s * 300) *
        Math.exp(-s * 6)
      );
    },
    pan,
  );
};
const bass = (t, midi, gain) => {
  let p = 0;
  play(t, 0.42, gain, (s) => {
    p += hz(midi) / SR;
    return (
      (Math.sin(TAU * p) + 0.25 * Math.sin(2 * TAU * p)) *
      Math.min(1, s * 200) *
      Math.exp(-s * 5)
    );
  });
};
const bar = (t0, root, notes, level, until) => {
  [0, 1.5, 2, 3.5].forEach(
    (b) => t0 + b * BEAT < until && bass(t0 + b * BEAT, root, 0.2 * level),
  );
  [0, 2, 1, 3, 2, 1, 3, 2].forEach((k, i) => {
    const t = t0 + (i * BEAT) / 2;
    if (t < until) pluck(t, notes[k], 0.075 * level, i % 2 ? 0.4 : -0.4);
  });
};
const Am = [45, [69, 72, 76, 79]];
const F = [41, [69, 72, 77, 81]];
const C = [48, [67, 72, 76, 79]];
const G = [43, [67, 71, 74, 79]];
[Am, F, Am, F, Am, F].forEach(([root, notes], i) =>
  bar(i * 2, root, notes, i ? 1 : 0.8, stop),
);
const back = at(T.plug[1]);
[C, G].forEach(([root, notes], i) => bar(back + i * 2, root, notes, 1.25, 19));
// Notas largas durante la tensión
for (const [m, pan] of [
  [45, 0],
  [57, 0.3],
  [64, -0.3],
]) {
  let p = 0;
  const from = at(T.redHole);
  play(
    from,
    back - from,
    0.055,
    (s) => {
      p += hz(m) / SR;
      return (
        (Math.sin(TAU * p) + 0.3 * Math.sin(3 * TAU * p)) *
        clamp(s / 0.4) *
        clamp((back - from - s) / 0.1)
      );
    },
    pan,
  );
}
[60, 67, 72, 76].forEach((m, i) => pluck(at(T.logo + 14) + i * 0.02, m, 0.13));

const pcm = Buffer.alloc(44 + N * 4);
pcm.write("RIFF", 0);
pcm.writeUInt32LE(36 + N * 4, 4);
pcm.write("WAVEfmt ", 8);
pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20);
pcm.writeUInt16LE(2, 22);
pcm.writeUInt32LE(SR, 24);
pcm.writeUInt32LE(SR * 4, 28);
pcm.writeUInt16LE(4, 32);
pcm.writeUInt16LE(16, 34);
pcm.write("data", 36);
pcm.writeUInt32LE(N * 4, 40);
for (let n = 0; n < N; n++) {
  const end = clamp((N - n) / (0.5 * SR));
  mixBus.forEach((ch, c) =>
    pcm.writeInt16LE(
      Math.round(Math.tanh(ch[n]) * end * 30000),
      44 + n * 4 + c * 2,
    ),
  );
}
const tmp = `${out}.wav`;
writeFileSync(tmp, pcm);
execFileSync(
  "npx",
  [
    "remotion",
    "ffmpeg",
    "-y",
    "-loglevel",
    "error",
    "-i",
    tmp,
    "-c:a",
    "libmp3lame",
    "-b:a",
    "192k",
    out,
  ],
  { stdio: "inherit" },
);
rmSync(tmp);
console.log("Listo: public/balde/ambiente.mp3");

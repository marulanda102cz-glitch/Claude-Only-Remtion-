/** Sintetiza la música y los efectos de un video de MJS. Sin samples ni licencias. Uso: node scripts/make-mjs-audio.mjs mjs-marca | mjs-gimnasios */
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = process.argv[2] ?? "mjs-marca";
const { CUES, DURATION, MUSIC } = await import(`../src/${video}/tiempos.ts`);

const SR = 44100;
const N = Math.round((DURATION / 30) * SR);
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../public", video);
const TAU = Math.PI * 2;
let seed = 11;
const noise = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 31 - 1;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const add = (bus, at, dur, fn) => {
  const s0 = Math.round(at * SR);
  const len = Math.round(dur * SR);
  for (let i = 0; i < len; i++)
    if (s0 + i >= 0 && s0 + i < N)
      bus[s0 + i] += fn(i / SR) * Math.min(1, (len - i) / 300);
};
/** Paso bajo de un polo, con corte variable. */
const low = () => {
  let y = 0;
  return (x, f) => (y += (1 - Math.exp((-TAU * f) / SR)) * (x - y));
};

const music = new Float32Array(N);
const tonal = new Float32Array(N);
const BEAT = 0.5;
const kicks = [];
const kick = (t, g = 0.8) => {
  kicks.push(t);
  let ph = 0;
  add(
    music,
    t,
    0.32,
    (s) => (
      (ph += (48 + 120 * Math.exp(-s * 36)) / SR),
      Math.sin(TAU * ph) * Math.exp(-s * 9) * g
    ),
  );
};
const hat = (t, g) => {
  const f = low();
  add(music, t, 0.06, (s) => {
    const n = noise();
    return (n - f(n, 7000)) * Math.exp(-s * 80) * g;
  });
};
const clap = (t) => {
  const f = low();
  const h = low();
  add(music, t, 0.2, (s) => {
    const n = f(noise(), 3200);
    return (n - h(n, 900)) * Math.exp(-s * 24) * 0.7;
  });
};
const bass = (t, m) => {
  const f = low();
  let p = 0;
  add(
    tonal,
    t,
    0.24,
    (s) => (
      (p += hz(m) / SR),
      f(
        ((p % 1) * 2 - 1) * 0.5 + Math.sin(TAU * p),
        260 + 700 * Math.exp(-s * 16),
      ) *
        Math.min(1, s * 300) *
        Math.exp(-s * 4) *
        0.42
    ),
  );
};
const pluck = (t, m, g = 0.13) => {
  let p = 0;
  add(
    tonal,
    t,
    0.7,
    (s) => (
      (p += hz(m) / SR),
      (Math.sin(TAU * p) + 0.35 * Math.sin(TAU * 2 * p) * Math.exp(-s * 12)) *
        Math.min(1, s * 400) *
        Math.exp(-s * 7) *
        g
    ),
  );
};
const pad = (t, notes, dur) =>
  notes.forEach((m) => {
    let p = 0;
    add(
      tonal,
      t,
      dur,
      (s) => (
        (p += hz(m) / SR),
        Math.sin(TAU * p + 0.6 * Math.sin(TAU * p)) *
          Math.min(1, s / 0.3, (dur - s) / 0.3) *
          0.045
      ),
    );
  });

// Am F C G. Se queda sin batería en la pregunta y en "Primero entendemos"; el golpe final cae con el logo.
const CH = [
  [45, 57, 60, 64],
  [41, 57, 60, 65],
  [48, 55, 60, 64],
  [43, 55, 59, 62],
];
const END = MUSIC.end;
const drums = (t) => t < END && !MUSIC.breaks.some(([a, b]) => t >= a && t < b);
for (let b = 0; b < END / BEAT; b++) {
  const t = b * BEAT;
  const [root, ...n] = CH[Math.floor(b / 4) % 4];
  if (b % 4 === 0) pad(t, n, 2.2);
  if (drums(t)) {
    kick(t);
    hat(t + BEAT / 2, 0.3);
    if (t >= MUSIC.breaks[0][1]) {
      hat(t + BEAT / 4, 0.1);
      hat(t + (BEAT * 3) / 4, 0.12);
      if (b % 2) clap(t);
    }
    bass(t + BEAT / 2, root);
    if (b % 4 === 3) bass(t + (BEAT * 3) / 4, root + 12);
  }
  for (let i = 0; i < 2; i++)
    pluck(
      t + (i * BEAT) / 2,
      n[(b * 2 + i) % 3] + (b % 4 > 1 ? 24 : 12),
      drums(t) ? 0.12 : 0.08,
    );
}
kick(END, 1);
clap(END);
bass(END, 36);
pad(END, [48, 55, 60, 64, 67], 5.2);
[60, 64, 67, 72, 76].forEach((m, i) => pluck(END + i * 0.06, m, 0.16));
[2, 2.5, 3, 3.5].forEach((t, i) => pluck(END + t, [72, 76, 79, 84][i], 0.12));

const duck = new Float32Array(N).fill(1);
for (const k of kicks)
  for (let i = 0, s = Math.round(k * SR); i < 0.24 * SR && s + i < N; i++)
    duck[s + i] = Math.min(duck[s + i], 0.35 + 0.65 * (i / (0.24 * SR)));
// Eco corto para dar aire.
const d = Math.round(0.375 * SR);
for (let i = d; i < N; i++) tonal[i] += tonal[i - d] * 0.25;
for (let i = 0; i < N; i++)
  music[i] =
    Math.tanh(music[i] * 0.8 + tonal[i] * duck[i]) *
    Math.min(1, (N - i) / (0.8 * SR));

const sfx = new Float32Array(N);
const SOUND = {
  pop: (t, g) => {
    let p = 0;
    add(
      sfx,
      t,
      0.1,
      (s) => (
        (p += (380 + 520 * (1 - Math.exp(-s * 55))) / SR),
        Math.sin(TAU * p) * Math.min(1, s * 600) * Math.exp(-s * 42) * 0.5 * g
      ),
    );
  },
  tick: (t, g) => {
    const f = low();
    add(sfx, t, 0.03, (s) => f(noise(), 4200) * Math.exp(-s * 190) * 0.7 * g);
  },
  thud: (t, g) => {
    let p = 0;
    add(
      sfx,
      t,
      0.3,
      (s) => (
        (p += (55 + 90 * Math.exp(-s * 30)) / SR),
        Math.sin(TAU * p) * Math.exp(-s * 13) * 0.8 * g
      ),
    );
  },
  whoosh: (t, g) => {
    const f = low();
    const h = low();
    add(sfx, t - 0.28, 0.6, (s) => {
      const e = Math.sin((Math.PI * s) / 0.6) ** 2;
      const n = f(noise(), 500 + 3200 * e);
      return (n - h(n, 300)) * e * 0.6 * g;
    });
  },
};
for (const [f, kind, g] of CUES) SOUND[kind](f / 30, g);

for (const [name, bus] of [
  ["musica", music],
  ["efectos", sfx],
]) {
  const buf = Buffer.alloc(N * 2);
  for (let i = 0; i < N; i++)
    buf.writeInt16LE(
      Math.round(Math.max(-1, Math.min(1, bus[i] * 0.9)) * 32767),
      i * 2,
    );
  const raw = join(OUT, `${name}.raw`);
  writeFileSync(raw, buf);
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "s16le",
    "-ar",
    String(SR),
    "-ac",
    "1",
    "-i",
    raw,
    "-b:a",
    "192k",
    join(OUT, `${name}.mp3`),
  ]);
  rmSync(raw);
}
console.log(`Listo: public/${video}/musica.mp3 y efectos.mp3`);

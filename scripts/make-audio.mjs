/**
 * Synthesizes the soundtrack and the UI sounds from the cues in src/promo/config.ts.
 * No samples and no API keys. Run with `npm run audio` after changing copy or timing.
 */
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BEAT, CUES, DURATION } from "../src/promo/config.ts";

const SR = 44100;
const N = Math.round(DURATION * SR);
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../public/audio");
const TAU = Math.PI * 2;

let seed = 7;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const noise = () => rand() * 2 - 1;
const stereo = () => [new Float32Array(N), new Float32Array(N)];
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** State-variable filter: returns { lp, bp, hp } per sample; the cutoff may move. */
const svf = () => {
  let a = 0;
  let b = 0;
  return (x, freq, q = 0.8) => {
    const g = Math.tan((Math.PI * Math.min(freq, SR * 0.45)) / SR);
    const k = 1 / q;
    const v1 = (a + g * (x - b)) / (1 + g * (g + k));
    const v2 = b + g * v1;
    a = 2 * v1 - a;
    b = 2 * v2 - b;
    return { lp: v2, bp: v1, hp: x - k * v1 - v2 };
  };
};

/** Renders fn(secondsSinceStart) into a stereo bus. */
const play = (bus, start, dur, fn, gain = 1, pan = 0) => {
  const s0 = Math.round(start * SR);
  const l = gain * Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
  const r = gain * Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
  const len = Math.round(dur * SR);
  for (let i = 0; i < len; i++) {
    const n = s0 + i;
    if (n < 0 || n >= N) continue;
    const fadeOut = Math.min(1, (len - i) / 200);
    const v = fn(i / SR) * fadeOut;
    bus[0][n] += v * l;
    bus[1][n] += v * r;
  }
};

const saw = (phase) => 2 * (phase - Math.floor(phase + 0.5));

/** Small Schroeder reverb. */
const reverb = (input, wet) => {
  const out = stereo();
  for (let c = 0; c < 2; c++) {
    const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => ({
      buf: new Float32Array(d + c * 23),
      i: 0,
      lp: 0,
    }));
    const passes = [225, 556, 441].map((d) => ({
      buf: new Float32Array(d + c * 23),
      i: 0,
    }));
    for (let n = 0; n < N; n++) {
      let sum = 0;
      for (const k of combs) {
        const y = k.buf[k.i];
        k.lp = y * 0.7 + k.lp * 0.3;
        k.buf[k.i] = input[c][n] + k.lp * 0.83;
        k.i = (k.i + 1) % k.buf.length;
        sum += y;
      }
      sum /= combs.length;
      for (const p of passes) {
        const y = p.buf[p.i];
        const v = sum + y * 0.5;
        p.buf[p.i] = v;
        p.i = (p.i + 1) % p.buf.length;
        sum = y - v * 0.5;
      }
      out[c][n] = sum * wet;
    }
  }
  return out;
};

const pingPong = (input, time, feedback, wet) => {
  const d = Math.round(time * SR);
  const out = stereo();
  for (let n = d; n < N; n++) {
    out[0][n] =
      (input[0][n - d] + input[1][n - d]) * 0.5 + out[1][n - d] * feedback;
    out[1][n] = out[0][n - d];
  }
  for (const ch of out) for (let n = 0; n < N; n++) ch[n] *= wet;
  return out;
};

// ───────────────────────── Music ─────────────────────────
const BAR = BEAT * 4;
const CHORDS = {
  F: { root: 41, notes: [57, 60, 64, 67] },
  G: { root: 43, notes: [59, 62, 64, 67] },
  A: { root: 45, notes: [55, 60, 64, 71] },
  C: { root: 36, notes: [55, 59, 64, 67] },
};
// 15 bars = 30s, resolving on C for the last one.
const PROG = "F G A C F G A F G A F G F G C".split(" ").map((k) => CHORDS[k]);

// Which parts play in each bar. Bars 0-1 hook, 2-3 app, 4-6 studio, 7-8 week,
// 9-11 night (breakdown, the beat returns when the reply is sent), 12-14 end card.
const has = (from, to) => (bar) => bar >= from && bar <= to;
const parts = {
  kick: (b) => has(1, 8)(b) || has(11, 13)(b),
  hat: (b) => has(2, 8)(b) || has(11, 13)(b),
  clap: (b) => has(4, 8)(b) || has(11, 13)(b),
  bass: (b) => has(2, 8)(b) || has(11, 13)(b),
  stab: (b) => has(2, 8)(b) || has(11, 13)(b),
  arp: (b) => has(0, 1)(b) || has(6, 13)(b),
  pad: (b) => has(9, 11)(b) || b === 14,
};

const drums = stereo();
const tonal = stereo();
const wetSend = stereo();
const arpBus = stereo();
const kicks = [];

const kick = (t, gain = 0.95) => {
  kicks.push(t);
  let ph = 0;
  play(
    drums,
    t,
    0.34,
    (s) => {
      ph += (46 + 130 * Math.exp(-s * 38)) / SR;
      return (
        Math.sin(TAU * ph) * Math.exp(-s * 9) +
        noise() * 0.18 * Math.exp(-s * 420)
      );
    },
    gain,
  );
};
const hat = (t, gain, open) => {
  const f = svf();
  play(
    drums,
    t,
    open ? 0.2 : 0.06,
    (s) => f(noise(), 8200, 0.9).hp * Math.exp(-s * (open ? 20 : 75)),
    gain,
    0.18,
  );
};
const clap = (t, gain = 0.5) => {
  const f = svf();
  const fn = (s) => {
    const burst = [0, 0.011, 0.023].reduce(
      (a, o) =>
        a + (s >= o ? Math.exp(-(s - o) * (o === 0.023 ? 22 : 160)) : 0),
      0,
    );
    return f(noise(), 1750, 1.3).bp * burst;
  };
  play(drums, t, 0.25, fn, gain, -0.05);
};
const bassNote = (t, midi, dur) => {
  const f = svf();
  let p = 0;
  play(
    tonal,
    t,
    dur,
    (s) => {
      p += hz(midi) / SR;
      const x = saw(p) * 0.55 + Math.sin(TAU * p) * 0.7;
      return (
        f(x, 180 + 900 * Math.exp(-s * 14), 1.1).lp *
        Math.min(1, s * 300) *
        Math.exp(-s * 2.2)
      );
    },
    0.5,
  );
};
const stab = (t, notes, gain = 0.13) => {
  notes.forEach((m, i) => {
    for (const det of [-0.07, 0.07]) {
      const f = svf();
      let p = rand();
      const fn = (s) => {
        p += hz(m + det) / SR;
        return (
          f(saw(p), 500 + 4200 * Math.exp(-s * 13), 0.9).lp *
          Math.min(1, s * 400) *
          Math.exp(-s * 8.5)
        );
      };
      play(wetSend, t, 0.4, fn, gain, det * 7 * (i % 2 ? 1 : -1));
    }
  });
};
const pluck = (t, midi, gain, bright, pan) => {
  const f = svf();
  let p = 0;
  play(
    arpBus,
    t,
    0.35,
    (s) => {
      p += hz(midi) / SR;
      const x = (p % 1 < 0.5 ? 0.5 : -0.5) + Math.sin(TAU * p) * 0.5;
      return (
        f(x, 300 + bright * Math.exp(-s * 16), 1.2).lp *
        Math.min(1, s * 500) *
        Math.exp(-s * 11)
      );
    },
    gain,
    pan,
  );
};
const pad = (t, notes, dur, gain) => {
  notes.forEach((m, i) => {
    for (const det of [-0.09, 0.08]) {
      const f = svf();
      let p = rand();
      const fn = (s) => {
        p += hz(m + det) / SR;
        const env = Math.min(1, s / 0.25) * Math.min(1, (dur - s) / 0.4);
        return f(saw(p), 700 + 500 * Math.sin(s * 1.3), 0.7).lp * env;
      };
      play(wetSend, t, dur, fn, gain, (i % 2 ? 1 : -1) * 0.5);
    }
  });
};

PROG.forEach((ch, bar) => {
  const t0 = bar * BAR;
  if (parts.kick(bar))
    for (let b = 0; b < 4; b++) kick(t0 + b * BEAT, bar === 1 ? 0.6 : 0.95);
  if (parts.hat(bar)) {
    for (let i = 0; i < 16; i++)
      hat(t0 + (i * BEAT) / 4, i % 4 === 2 ? 0.3 : 0.1, i % 4 === 2);
  }
  if (parts.clap(bar)) for (const b of [1, 3]) clap(t0 + b * BEAT);
  if (parts.bass(bar)) {
    for (const [pos, oct] of [
      [0.5, 0],
      [1.5, 0],
      [2.25, 12],
      [2.5, 0],
      [3.5, 0],
      [3.75, 12],
    ]) {
      bassNote(t0 + pos * BEAT, ch.root + oct, 0.24);
    }
  }
  if (parts.stab(bar))
    for (const pos of [0, 0.75, 1.5, 2.5, 3.25])
      stab(t0 + pos * BEAT, ch.notes);
  if (parts.arp(bar)) {
    const seq = [0, 2, 1, 3, 2, 0, 3, 1];
    const intro = bar < 2;
    const quiet = bar >= 9 && bar <= 10;
    for (let i = 0; i < 16; i++) {
      if (intro && bar === 0 && i % 2) continue;
      const bright = intro ? 900 + (bar * 16 + i) * 110 : quiet ? 1400 : 3000;
      const up = i % 8 >= 4 ? 12 : 0;
      pluck(
        t0 + (i * BEAT) / 4,
        ch.notes[seq[i % 8]] + 12 + up,
        intro ? 0.3 : 0.17,
        bright,
        i % 2 ? 0.45 : -0.45,
      );
    }
  }
  if (parts.pad(bar))
    pad(t0, [ch.root + 12, ...ch.notes], bar === 14 ? 2 : BAR + 0.1, 0.06);
});
// Final hit on bar 15, then let it ring.
kick(28);
clap(28, 0.4);
bassNote(28, 36, 1.4);
stab(28, [...CHORDS.C.notes, 72, 76], 0.2);

// Sidechain: everything tonal dips under the kick.
const duck = new Float32Array(N).fill(1);
for (const k of kicks) {
  for (let i = 0, s0 = Math.round(k * SR); i < 0.3 * SR && s0 + i < N; i++) {
    duck[s0 + i] = Math.min(
      duck[s0 + i],
      0.3 + 0.7 * Math.min(1, i / (0.26 * SR)) ** 1.4,
    );
  }
}
const arpEcho = pingPong(arpBus, BEAT * 0.75, 0.38, 0.4);
const verbIn = stereo();
for (let c = 0; c < 2; c++) {
  for (let n = 0; n < N; n++)
    verbIn[c][n] = wetSend[c][n] + (arpBus[c][n] + arpEcho[c][n]) * 0.8;
}
const verb = reverb(verbIn, 0.38);
const music = stereo();
for (let c = 0; c < 2; c++) {
  for (let n = 0; n < N; n++) {
    const wetSum =
      tonal[c][n] + wetSend[c][n] + arpBus[c][n] + arpEcho[c][n] + verb[c][n];
    const end = Math.min(1, (N - n) / (0.9 * SR));
    music[c][n] =
      Math.tanh((drums[c][n] * 0.8 + wetSum * duck[n]) * 0.95) * end;
  }
}

// ───────────────────────── UI sounds ─────────────────────────
const sfx = stereo();
const SOUNDS = {
  key: (t, g) => {
    const f = svf();
    const tone = 1900 + rand() * 1300;
    play(
      sfx,
      t,
      0.03,
      (s) => f(noise(), tone, 2.2).bp * Math.exp(-s * 230),
      0.42 * g,
      rand() * 0.4 - 0.2,
    );
  },
  click: (t, g) => {
    for (const [o, tone, v] of [
      [0, 1500, 1],
      [0.07, 2300, 0.6],
    ]) {
      const f = svf();
      play(
        sfx,
        t + o,
        0.05,
        (s) =>
          (f(noise(), tone, 2).bp + Math.sin(TAU * tone * 0.5 * s) * 0.4) *
          Math.exp(-s * 150),
        0.75 * v * g,
      );
    }
  },
  pop: (t, g) => {
    let p = 0;
    play(
      sfx,
      t,
      0.09,
      (s) => {
        p += (420 + 520 * (1 - Math.exp(-s * 60))) / SR;
        return Math.sin(TAU * p) * Math.min(1, s * 600) * Math.exp(-s * 48);
      },
      0.34 * g,
      rand() * 0.6 - 0.3,
    );
  },
  swap: (t, g) => {
    const f = svf();
    play(
      sfx,
      t - 0.07,
      0.24,
      (s) =>
        f(noise(), 900 + 5200 * (s / 0.24), 1.1).bp *
        Math.sin((Math.PI * s) / 0.24) ** 2,
      0.42 * g,
    );
  },
  // Peaks exactly on the cut.
  whoosh: (t, g) => {
    for (const pan of [-0.5, 0.5]) {
      const f = svf();
      play(
        sfx,
        t - 0.32,
        0.75,
        (s) => {
          const env = s < 0.32 ? (s / 0.32) ** 2.4 : Math.exp(-(s - 0.32) * 9);
          const freq =
            s < 0.32
              ? 350 + 3600 * (s / 0.32) ** 2
              : 3950 * Math.exp(-(s - 0.32) * 5) + 200;
          return f(noise(), freq, 0.9).bp * env;
        },
        0.42 * g,
        pan,
      );
    }
  },
  riser: (t, g) => {
    const f = svf();
    let p = 0;
    play(
      sfx,
      t - 0.9,
      0.9,
      (s) => {
        const u = s / 0.9;
        p += (180 + 620 * u * u) / SR;
        return (
          (f(noise(), 500 + 6500 * u * u, 1.2).bp * 0.8 +
            Math.sin(TAU * p) * 0.14) *
          u ** 2.6
        );
      },
      0.5 * g,
    );
  },
  impact: (t, g) => {
    const f = svf();
    let p = 0;
    play(
      sfx,
      t,
      0.7,
      (s) => {
        p += (38 + 60 * Math.exp(-s * 16)) / SR;
        return (
          Math.sin(TAU * p) * Math.exp(-s * 6) * 0.8 +
          f(noise(), 2400 * Math.exp(-s * 9) + 120, 0.7).lp *
            Math.exp(-s * 11) *
            0.5
        );
      },
      0.5 * g,
    );
  },
  chime: (t, g) => {
    [79, 84].forEach((m, i) => {
      play(
        sfx,
        t + i * 0.085,
        0.6,
        (s) =>
          (Math.sin(TAU * hz(m) * s) + 0.25 * Math.sin(TAU * hz(m) * 2 * s)) *
          Math.min(1, s * 400) *
          Math.exp(-s * 8),
        0.2 * g,
        i ? 0.2 : -0.2,
      );
    });
  },
};
for (const c of CUES) SOUNDS[c.type](c.at, c.gain ?? 1);
for (const ch of sfx) for (let n = 0; n < N; n++) ch[n] = Math.tanh(ch[n]);

// ───────────────────────── Export ─────────────────────────
const wav = (path, [l, r]) => {
  const buf = Buffer.alloc(44 + N * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + N * 4, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(N * 4, 40);
  for (let n = 0; n < N; n++) {
    buf.writeInt16LE(
      Math.round(Math.max(-1, Math.min(1, l[n] * 0.89)) * 32767),
      44 + n * 4,
    );
    buf.writeInt16LE(
      Math.round(Math.max(-1, Math.min(1, r[n] * 0.89)) * 32767),
      46 + n * 4,
    );
  }
  writeFileSync(path, buf);
};

mkdirSync(OUT, { recursive: true });
for (const [name, bus] of [
  ["music", music],
  ["sfx", sfx],
]) {
  const tmp = join(OUT, `${name}.wav`);
  wav(tmp, bus);
  // Remotion ships its own ffmpeg, so nothing else needs installing.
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
      "320k",
      join(OUT, `${name}.mp3`),
    ],
    { stdio: "inherit" },
  );
  rmSync(tmp);
}
console.log(
  `Wrote music.mp3 and sfx.mp3 (${CUES.length} cues) to public/audio`,
);

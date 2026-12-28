import React from "react";
import { interpolateColors, random, useCurrentFrame } from "remotion";
import { bump, mix, popIn, ramp } from "./kit/anim";
import { BG, FG } from "./kit/config";
import { FONT_BIG } from "./kit/fonts";
import { NEGRO, ROJO_HUECO, T } from "./timing";
import { BUCKET, HOLE, LEVEL_LOW, halfAt, leak, level, pouring } from "./world";

const WALL = 18;
/** Aire entre la pared y el agua, para que el balde se lea como balde. */
const GAP = 22;
const GRAVITY = 1.05;

const wallPoint = (side: 1 | -1, y: number) =>
  `${BUCKET.x + side * halfAt(y)} ${y}`;

const Water: React.FC = () => {
  const frame = useCurrentFrame();
  const y = level(frame);
  const amp = 2.5 + pouring(frame) * 5 + bump(frame, T.rise[0], 50, 7);
  const half = halfAt(y) - GAP;
  const base = halfAt(-GAP) - GAP;
  const surface = Array.from({ length: 25 }, (_, i) => {
    const u = i / 24;
    const wave =
      Math.sin(u * 9 + frame * 0.22) * amp +
      Math.sin(u * 17 - frame * 0.31) * amp * 0.4;
    return `${BUCKET.x - half + u * half * 2} ${y + wave}`;
  }).join(" L ");
  return (
    <path
      d={`M ${surface} L ${BUCKET.x + base} ${-GAP - 14} Q ${BUCKET.x + base - 2} ${-GAP} ${BUCKET.x + base - 16} ${-GAP} L ${BUCKET.x - base + 16} ${-GAP} Q ${BUCKET.x - base + 2} ${-GAP} ${BUCKET.x - base} ${-GAP - 14} Z`}
      fill={FG}
    />
  );
};

/** Punto del chorro de la fuga `t` frames después de salir por el hueco. */
const FALL = Math.sqrt((-HOLE.y * 2) / GRAVITY);
const leakAt = (t: number, force: number) => ({
  x: HOLE.x - 18 + t * mix(2, 11.5, force),
  y: HOLE.y + 0.5 * GRAVITY * t * t,
});

const Leak: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= T.plug[1]) return null;
  const force = leak(frame);
  if (force < 0.12) {
    // Goteo: que quede claro que el hueco sigue ahí.
    const t = (frame - T.dry[1]) % 19;
    const p = leakAt(t, 0);
    return t < FALL && frame < T.plug[0] ? (
      <path
        d={`M ${p.x + 24} ${p.y - 16} C ${p.x + 38} ${p.y + 4} ${p.x + 36} ${p.y + 14} ${p.x + 24} ${p.y + 14} C ${p.x + 12} ${p.y + 14} ${p.x + 10} ${p.y + 4} ${p.x + 24} ${p.y - 16} Z`}
        fill={FG}
      />
    ) : null;
  }
  const steps = 16;
  const mid = Array.from({ length: steps + 1 }, (_, i) =>
    leakAt((i / steps) * FALL, force),
  );
  const edge = (side: 1 | -1) =>
    mid.map((p, i) => {
      const u = i / steps;
      const w =
        (mix(19, 13, u) + Math.sin(i * 1.1 - frame * 0.9) * 2.6 * u) *
        mix(0.3, 1, force);
      // Perpendicular al chorro: arriba va acostado, abajo cae casi derecho.
      const a = Math.atan2(GRAVITY * u * FALL, mix(2, 11.5, force));
      return `${p.x + side * Math.sin(a) * w} ${p.y - side * Math.cos(a) * w}`;
    });
  const land = mid[steps];
  return (
    <g>
      <path
        d={`M ${edge(1).join(" L ")} L ${edge(-1).reverse().join(" L ")} Z`}
        fill={FG}
      />
      {[-5, 5].map((off, k) => (
        <path
          key={off}
          d={`M ${mid.map((p, i) => `${p.x + (off * i) / steps} ${p.y - off * (1 - i / steps)}`).join(" L ")}`}
          fill="none"
          stroke={BG}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeDasharray="26 58"
          strokeDashoffset={-frame * 13 + k * 40}
          opacity={force > 0.5 ? 1 : 0}
        />
      ))}
      {Array.from({ length: 9 }, (_, i) => {
        const life = 13;
        const age = (frame + i * 1.45) % life;
        const n = Math.floor((frame + i * 1.45) / life);
        const vx = (random(`x${i}-${n}`) - 0.35) * 11;
        const vy = 6 + random(`y${i}-${n}`) * 6;
        const y = land.y - vy * age + 0.5 * GRAVITY * age * age;
        return y < 4 ? (
          <circle
            key={i}
            cx={land.x + vx * age}
            cy={y}
            r={(3.5 + random(`r${i}-${n}`) * 5) * force}
            fill={FG}
          />
        ) : null;
      })}
    </g>
  );
};

const Puddle: React.FC = () => {
  const frame = useCurrentFrame();
  const size = leak(frame) * (1 + Math.sin(frame * 0.35) * 0.025);
  const cx = mix(HOLE.x + 30, leakAt(FALL, 1).x + 16, leak(frame));
  const gone = ramp(frame, [T.plug[1], T.plug[1] + 24]);
  return (
    <ellipse
      cx={cx}
      cy={6}
      rx={mix(46, 150, size) * (1 - gone)}
      ry={mix(7, 15, size) * (1 - gone)}
      fill={FG}
    />
  );
};

/** Los clientes: una ficha de persona que sale con el agua y se va caminando. */
const People: React.FC = () => {
  const frame = useCurrentFrame();
  const [from, to] = T.people;
  return (
    <g>
      {Array.from({ length: Math.ceil((to - from) / 13) }, (_, i) => {
        const t = frame - from - i * 13;
        if (t < 0 || t > 46) return null;
        const p = leakAt(Math.min(t, FALL), 1);
        const run = Math.max(0, t - FALL);
        const x = p.x + run * 9.5;
        const y = p.y - Math.abs(Math.sin(run * 0.42)) * 16;
        const s = Math.min(1, 0.45 + t * 0.06);
        return (
          <g
            key={i}
            transform={`translate(${x} ${y}) rotate(${run > 0 ? 7 : t * 2}) scale(${s})`}
          >
            <path
              d="M -25 0 C -25 -42 -14 -50 0 -50 C 14 -50 25 -42 25 0 Z M 17 -68 A 17 17 0 1 1 -17 -68 A 17 17 0 1 1 17 -68 Z"
              fill={FG}
              stroke={BG}
              strokeWidth={12}
              strokeLinejoin="round"
              paintOrder="stroke"
            />
          </g>
        );
      })}
    </g>
  );
};

/** Marca fija del nivel: el agua no la pasa hasta que se tapa el hueco. */
const LevelMark: React.FC = () => {
  const frame = useCurrentFrame();
  const p = popIn(frame, 236, 10) * (1 - ramp(frame, [506, 514]));
  if (p <= 0) return null;
  const y = LEVEL_LOW - 10;
  const reach = (halfAt(y) + 62) * p;
  return (
    <g strokeLinecap="round" fill="none">
      <path
        d={`M ${BUCKET.x - reach} ${y} H ${BUCKET.x + reach}`}
        stroke={BG}
        strokeWidth={16}
      />
      <path
        d={`M ${BUCKET.x - reach} ${y} H ${BUCKET.x + reach}`}
        stroke={FG}
        strokeWidth={7}
        strokeDasharray="20 17"
      />
    </g>
  );
};

const Hole: React.FC = () => {
  const frame = useCurrentFrame();
  const plugged = frame >= T.plug[1];
  const red = ramp(frame, [T.redHole, T.redHole + 5]);
  const s = 1 + bump(frame, T.redHole, 14, 0.35) + bump(frame, 438, 14, 0.3);
  if (plugged) return null;
  return (
    <g transform={`translate(${HOLE.x} ${HOLE.y})`}>
      <path
        transform={`scale(${s})`}
        d="M -15 -27 L -2 -20 L 9 -30 L 17 -15 L 12 -3 L 21 9 L 12 19 L 9 31 L -4 22 L -15 28 L -13 10 L -21 1 L -12 -10 Z"
        fill={
          red > 0 ? interpolateColors(red, [0, 1], [NEGRO, ROJO_HUECO]) : BG
        }
      />
      {[T.redHole, T.redHole + 24, 438].map((at) => {
        const p = ramp(frame, [at, at + 22]);
        return p > 0 && p < 1 ? (
          <circle
            key={at}
            r={mix(30, 104, p)}
            fill="none"
            stroke={ROJO_HUECO}
            strokeWidth={mix(13, 2, p)}
            opacity={1 - p}
          />
        ) : null;
      })}
    </g>
  );
};

/** Parche que tapa el hueco. El personaje lo lleva en la mano hasta que encaja. */
export const Plug: React.FC = () => (
  <rect
    x={-15}
    y={-42}
    width={30}
    height={84}
    rx={11}
    transform="rotate(8)"
    fill={FG}
    stroke={BG}
    strokeWidth={9}
    paintOrder="stroke"
  />
);

/** Nombre provisional: aquí va el logo definitivo cuando Snow lo elija. */
const Name: React.FC = () => {
  const frame = useCurrentFrame();
  const size = 180;
  // Avance de cada letra en Anton, en unidades de 2048.
  const letters = [
    { c: "M", x: 0 },
    { c: "J", x: 1528 },
    { c: "S", x: 2483 },
  ];
  const width = (3428 / 2048) * size;
  return (
    <g fontFamily={FONT_BIG} fontSize={size} fill={BG}>
      {letters.map(({ c, x }, i) => {
        const p = popIn(frame, T.logo + i * 4, 12);
        return p > 0 ? (
          <g
            key={c}
            transform={`translate(${BUCKET.x - width / 2 + (x / 2048) * size} -84) scale(${mix(0.9, 1, p)} ${p})`}
          >
            <text>{c}</text>
          </g>
        ) : null;
      })}
    </g>
  );
};

export const Bucket: React.FC = () => {
  const frame = useCurrentFrame();
  const hit = bump(frame, T.plug[1] - 1, 12, 0.035);
  const rim = BUCKET.top + 16;
  return (
    <>
      <Puddle />
      <g
        transform={`translate(${BUCKET.x} 0) scale(${1 - hit} ${1 + hit}) translate(${-BUCKET.x} 0)`}
      >
        {/* Opaco: lo que pasa por detrás no se ve. */}
        <path
          d={`M ${wallPoint(-1, -BUCKET.h)} L ${wallPoint(-1, 0)} H ${BUCKET.x + BUCKET.bottom} L ${wallPoint(1, -BUCKET.h)} Z`}
          fill={BG}
          stroke={BG}
          strokeWidth={WALL + 22}
          strokeLinejoin="round"
        />
        <Water />
        <path
          d={`M ${wallPoint(-1, -BUCKET.h)} L ${wallPoint(-1, -9)} H ${BUCKET.x + halfAt(-9)} L ${wallPoint(1, -BUCKET.h)}`}
          fill="none"
          stroke={FG}
          strokeWidth={WALL}
          strokeLinejoin="round"
        />
        {/* Asa caída por delante */}
        {[BG, FG].map((c, i) => (
          <path
            key={c}
            d={`M ${BUCKET.x - rim + 24} ${-BUCKET.h + 16} C ${BUCKET.x - 170} ${-BUCKET.h + 178} ${BUCKET.x + 170} ${-BUCKET.h + 178} ${BUCKET.x + rim - 24} ${-BUCKET.h + 16}`}
            fill="none"
            stroke={c}
            strokeWidth={i ? 11 : 27}
            strokeLinecap="round"
          />
        ))}
        <rect
          x={BUCKET.x - rim}
          y={-BUCKET.h - 15}
          width={rim * 2}
          height={32}
          rx={14}
          fill={FG}
          stroke={BG}
          strokeWidth={10}
          paintOrder="stroke"
        />
        <Name />
        <Hole />
      </g>
      <Leak />
      <People />
      {frame >= T.plug[1] ? (
        <g
          transform={`translate(${HOLE.x + 6} ${HOLE.y}) scale(${1 + bump(frame, T.plug[1], 12, 0.18)})`}
        >
          <Plug />
        </g>
      ) : null}
      <LevelMark />
    </>
  );
};

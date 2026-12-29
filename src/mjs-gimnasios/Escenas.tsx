import { measureText } from "@remotion/layout-utils";
import React from "react";
import { useCurrentFrame } from "remotion";
import { pin } from "../mjs-marca/formas";
import {
  EASE_IN,
  EASE_OUT,
  breathAt,
  bump,
  mix,
  popIn,
  ramp,
} from "../mjs-marca/kit/anim";
import { BG, FG } from "../mjs-marca/kit/config";
import { FONT_BIG } from "../mjs-marca/kit/fonts";
import { FLOOR, LENS, PAGE, PATH, PIN, morph } from "./estados";
import { M, T } from "./tiempos";

const BUST = "M -62 84 C -62 22 -34 4 0 4 C 34 4 62 22 62 84 Z";
/**
 * Cliente. `level` es cuánto queda de él: 1 lleno (viene), 0 solo contorno (se fue).
 * `id` tiene que ser único en el cuadro.
 */
const Person: React.FC<{ id: string; level: number }> = ({ id, level }) => (
  <>
    <g
      fill={level >= 1 ? FG : BG}
      stroke={FG}
      strokeWidth={7}
      strokeLinejoin="round"
    >
      <circle cy={-42} r={34} />
      <path d={BUST} />
    </g>
    {level > 0 && level < 1 ? (
      <>
        <clipPath id={id}>
          <rect x={-70} y={mix(90, -80, level)} width={140} height={180} />
        </clipPath>
        <g clipPath={`url(#${id})`} fill={FG}>
          <circle cy={-42} r={34} />
          <path d={BUST} />
        </g>
      </>
    ) : null}
  </>
);

/** Barra con discos, vista de frente. */
const Barbell: React.FC<{ w: number; color?: string }> = ({
  w,
  color = FG,
}) => (
  <g fill={color}>
    <rect x={-w / 2} y={-5} width={w} height={10} rx={5} />
    {[-1, 1].map((k) => (
      <g key={k}>
        <rect x={k * w * 0.36 - 8} y={-30} width={16} height={60} rx={5} />
        <rect x={k * w * 0.45 - 6} y={-20} width={12} height={40} rx={4} />
      </g>
    ))}
  </g>
);

/** [x, y, entra, levanta pesas]. Los de `entra` 0 ya están en la portada. */
const MEMBERS: [number, number, number, boolean][] = [
  [165, 860, 0, true],
  [915, 860, 0, true],
  [165, 1130, 12, true],
  [915, 1130, 19, true],
  [165, 1400, 26, true],
  [915, 1400, 33, true],
  [390, 1420, 40, false],
  [690, 1420, 47, false],
];

/** Enero lleno, marzo vacío. */
export const Enero: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = ramp(frame, T.hook) * (1 - ramp(frame, T.hookOut, EASE_IN));
  return (
    <g>
      {MEMBERS.map(([x, y, at, lifts], i) => {
        const p = at === 0 ? 1 : popIn(frame, at, 10);
        const out = ramp(
          frame,
          [T.peopleOut[0] + i, T.peopleOut[0] + 12 + i],
          EASE_IN,
        );
        if (p <= 0 || out >= 1) return null;
        const gone = ramp(frame, [T.leave + i * 4, T.leave + 14 + i * 4]);
        // Sube y baja la barra; al irse, la suelta.
        const rep = Math.sin((frame / 13) * Math.PI + i * 1.9) * 0.5 + 0.5;
        return (
          <g
            key={i}
            transform={`translate(${x} ${y + breathAt(frame, i) * 4 + out * 1100}) scale(${p})`}
          >
            {lifts && gone < 1 ? (
              <g
                transform={`translate(0 ${mix(-92, -126, rep)}) scale(${1 - gone})`}
              >
                <Barbell w={210} />
              </g>
            ) : null}
            <Person id={`socio-${i}`} level={1 - gone} />
          </g>
        );
      })}
      {draw > 0 ? (
        <path
          d="M 392 912 A 150 150 0 1 1 630 1030 C 570 1075 540 1105 540 1190"
          fill="none"
          stroke={FG}
          strokeWidth={96}
          pathLength={1}
          strokeDasharray={`${draw} 2`}
        />
      ) : null}
    </g>
  );
};

/** Hueco y agarres de un disco de pesas, sobre un círculo de radio r. */
const Plate: React.FC<{ r: number; open: number }> = ({ r, open }) => (
  <g fill="none" stroke={BG}>
    <circle r={r * 0.13 * open} fill={BG} stroke="none" />
    {[0, 120, 240].map((a) => {
      const k = r * 0.58;
      const [x, y] = [Math.sin(0.55) * k, -Math.cos(0.55) * k];
      return (
        <path
          key={a}
          transform={`rotate(${a})`}
          d={`M ${-x} ${y} A ${k} ${k} 0 0 1 ${x} ${y}`}
          strokeWidth={r * 0.17 * open}
          strokeLinecap="round"
        />
      );
    })}
  </g>
);

const along = (pts: [number, number][], p: number) => {
  const len = pts
    .slice(1)
    .map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  let d = p * len.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < len.length - 1 && d > len[i]) d -= len[i++];
  const t = Math.min(1, d / len[i]);
  return [mix(pts[i][0], pts[i + 1][0], t), mix(pts[i][1], pts[i + 1][1], t)];
};

/** Quienes van camino al gimnasio. */
const SPEED = 9;
const WALKER = 0.62;
const START = -70;
const DOOR = 868;
const [GAP_A, GAP_B] = PATH.gap;
/** Frame en que sale cada uno. Cuando el camino queda completo, salen más seguidos. */
const BORN = [
  ...Array.from({ length: 13 }, (_, i) => 178 + i * 18),
  ...Array.from({ length: 6 }, (_, i) => 420 + i * 10),
];
const Walker: React.FC<{ born: number; i: number }> = ({ born, i }) => {
  const frame = useCurrentFrame();
  const x = START + (frame - born) * SPEED;
  if (frame < born || x > DOOR) return null;
  const atGap = born + (GAP_A + 10 - START) / SPEED;
  // Sin el tramo, casi todos se caen; uno de cada cuatro alcanza a saltar.
  const falls = atGap < M.bridge[1] - 2 && i % 4 !== 1;
  const jumps = atGap < M.bridge[1] - 2 && !falls;
  const t = Math.max(0, frame - atGap);
  const hop = jumps
    ? Math.sin(ramp(x, [GAP_A - 30, GAP_B + 30], (k) => k) * Math.PI) * 110
    : 0;
  const drop = falls ? 0.9 * t * t : 0;
  if (drop > 900) return null;
  const px = falls && t > 0 ? GAP_A + 10 + t * SPEED * 0.55 : x;
  const step =
    Math.abs(Math.sin((x / 58) * Math.PI)) * 9 * (t > 0 && falls ? 0 : 1);
  const door = 1 - ramp(x, [DOOR - 50, DOOR]);
  return (
    <g
      transform={`translate(${px} ${PATH.y - 2 - hop - step + drop}) rotate(${falls ? t * 5 : 0}) scale(${WALKER * door}) translate(0 -87)`}
    >
      <Person id={`va-${i}`} level={falls && t > 2 ? 0 : 1} />
    </g>
  );
};

/** El gimnasio: su fachada se va llenando desde el piso. */
const Gym: React.FC<{ id: string }> = ({ id }) => {
  const frame = useCurrentFrame();
  const level = mix(0.12, 1, ramp(frame, T.fill));
  const top = PATH.y - 260;
  return (
    <g transform={`translate(${DOOR + 12} 0)`}>
      <clipPath id={id}>
        <rect x={-130} y={PATH.y - 260 * level} width={260} height={270} />
      </clipPath>
      <rect
        x={-115}
        y={top}
        width={230}
        height={260}
        fill={BG}
        stroke={FG}
        strokeWidth={8}
      />
      <rect
        x={-115}
        y={top}
        width={230}
        height={260}
        fill={FG}
        clipPath={`url(#${id})`}
      />
      <path
        d={`M -46 ${PATH.y} V ${PATH.y - 126} H 46 V ${PATH.y} Z`}
        fill={BG}
        stroke={FG}
        strokeWidth={8}
      />
      <rect
        x={-140}
        y={top - 84}
        width={280}
        height={96}
        rx={12}
        fill={FG}
        stroke={BG}
        strokeWidth={8}
      />
      <g transform={`translate(0 ${top - 36})`}>
        <Barbell w={190} color={BG} />
      </g>
    </g>
  );
};

const Road: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <rect x={-90} y={PATH.y} width={GAP_A + 90} height={PATH.h} fill={FG} />
    <rect
      x={GAP_B}
      y={PATH.y}
      width={PATH.end - GAP_B + 40}
      height={PATH.h}
      fill={FG}
    />
    <Gym id={id} />
    {BORN.map((born, i) => (
      <Walker key={born} born={born} i={i} />
    ))}
  </g>
);
export const Camino: React.FC = () => <Road id="gym" />;

/** Lo que se ve por el vidrio: lo mismo, más grande. En coordenadas de la escena. */
export const Vidrio: React.FC = () => {
  const frame = useCurrentFrame();
  const open =
    ramp(frame, [M.lens[1] - 8, M.lens[1] + 2]) *
    (1 - ramp(frame, [M.bridge[0] - 6, M.bridge[0] + 2]));
  if (open <= 0) return null;
  const o = morph.objectAt(frame);
  const x = o.x - morph.stageX("camino");
  return (
    <g>
      <clipPath id="vidrio">
        <circle cx={x} cy={o.y} r={LENS.glass * open} />
      </clipPath>
      <g clipPath="url(#vidrio)">
        <rect x={x - 200} y={o.y - 200} width={400} height={400} fill={BG} />
        <g
          transform={`translate(${x} ${o.y}) scale(1.5) translate(${-x} ${-o.y})`}
        >
          <Road id="gym-lupa" />
        </g>
      </g>
    </g>
  );
};

/** Calles en perspectiva plana. La punta del pin cae en el cruce. */
const TIP = { x: PIN.x, y: PIN.y + PIN.tip };
const ROADS: [number, number, number, number][] = [
  [40, TIP.y, 1040, TIP.y],
  [40, 1060, 1040, 1060],
  [40, 1450, 1040, 1450],
  [TIP.x, 860, TIP.x, 1540],
  [250, 860, 170, 1540],
  [830, 860, 910, 1540],
];
/** Los gimnasios de al lado, cada uno en un cruce, y la ruta de ahí al tuyo. */
const RIVALS: [number, number][][] = [
  [
    [226, 1060],
    [203, TIP.y],
    [TIP.x, TIP.y],
  ],
  [
    [854, 1060],
    [877, TIP.y],
    [TIP.x, TIP.y],
  ],
  [
    [181, 1450],
    [TIP.x, 1450],
    [TIP.x, TIP.y],
  ],
  [
    [899, 1450],
    [TIP.x, 1450],
    [TIP.x, TIP.y],
  ],
];
const RIVAL = { r: 56, tip: 100 };
const rivalPath = pin(RIVAL.r, RIVAL.tip);

export const Marca: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = ramp(frame, [T.rivals, T.rivals + 12]);
  return (
    <g>
      {ROADS.map(([x1, y1, x2, y2], i) => (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={FG}
          strokeWidth={7}
          strokeLinecap="round"
        />
      ))}
      {[T.brand, T.brand + 14, T.you].map((at) => {
        const p = ramp(frame, [at, at + 32], EASE_OUT);
        return p > 0 && p < 1 ? (
          <circle
            key={at}
            cx={TIP.x}
            cy={TIP.y}
            r={p * 270}
            fill="none"
            stroke={FG}
            strokeWidth={14 * (1 - p)}
          />
        ) : null;
      })}
      {RIVALS.map(([[x, y]], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) scale(${1 - fade * 0.4}) translate(0 ${-RIVAL.tip})`}
        >
          <path d={rivalPath} fill={BG} stroke={BG} strokeWidth={24} />
          <path
            d={rivalPath}
            fill={BG}
            stroke={FG}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          <circle r={20} fill={BG} stroke={FG} strokeWidth={7} />
        </g>
      ))}
      {[0, 1].flatMap((lap) =>
        RIVALS.map((route, i) => {
          const at = T.choose + i * 4 + lap * 13;
          const p = ramp(frame, [at, at + 32]);
          const [x, y] = along(route, p);
          const size = 1 - ramp(p, [0.93, 1]);
          const wait = lap === 0 ? -34 : 34;
          return size > 0 ? (
            <circle
              key={`${lap}-${i}`}
              cx={x + wait * (1 - ramp(p, [0, 0.12]))}
              cy={y}
              r={25 * size}
              fill={FG}
              stroke={BG}
              strokeWidth={8}
            />
          ) : null;
        }),
      )}
    </g>
  );
};

/** Los clientes llegan y se quedan encima del logo. */
const SEATS = [276, 437, 643, 780];
const SEATED = 0.62;
export const Cierre: React.FC<{ top: number }> = ({ top }) => {
  const frame = useCurrentFrame();
  const out = ramp(frame, T.floorOut);
  return (
    <g>
      {out < 1 ? (
        <rect
          x={-130 + 1100 * out}
          y={FLOOR}
          width={1100 * (1 - out)}
          height={8}
          fill={FG}
        />
      ) : null}
      {SEATS.map((x, i) => {
        const at = T.arrive[i];
        if (frame < at) return null;
        const p = ramp(frame, [at, at + 9], EASE_IN);
        const t = frame - at - 9;
        const jump = t > 0 && t < 10 ? Math.sin((t / 10) * Math.PI) * 26 : 0;
        const squash = t >= 0 && t < 4 ? 0.14 * Math.sin((t / 4) * Math.PI) : 0;
        const idle = t > 12 ? breathAt(frame, i) * 0.02 : 0;
        return (
          <g
            key={x}
            transform={`translate(${x} ${mix(-80, top - 8, p) - jump}) scale(${1 + squash} ${1 - squash + idle})`}
          >
            <g transform={`scale(${SEATED}) translate(0 -87)`}>
              <Person id={`final-${i}`} level={1} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Hoja del calendario: mes y días. `filled` es la parte de días con gente. */
const Page: React.FC<{ month: string; filled: (i: number) => number }> = ({
  month,
  filled,
}) => {
  const { width } = measureText({
    text: month,
    fontFamily: FONT_BIG,
    fontSize: 100,
    validateFontIsLoaded: true,
  });
  return (
    <g>
      <text
        y={-90}
        textAnchor="middle"
        fontFamily={FONT_BIG}
        fontSize={Math.min(98, (330 / width) * 100)}
        fill={BG}
      >
        {month}
      </text>
      <rect x={-178} y={-58} width={356} height={9} fill={BG} />
      {Array.from({ length: 20 }, (_, i) => {
        const x = -148 + (i % 5) * 74;
        const y = -6 + Math.floor(i / 5) * 60;
        const f = filled(i);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect
              x={-24}
              y={-20}
              width={48}
              height={40}
              rx={8}
              fill="none"
              stroke={BG}
              strokeWidth={5}
            />
            {f > 0 ? (
              <rect
                x={-24 * f}
                y={-20 * f}
                width={48 * f}
                height={40 * f}
                rx={8}
                fill={BG}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** Detalles dibujados sobre el objeto, en sus propias coordenadas. */
export const Detalles: React.FC = () => {
  const frame = useCurrentFrame();
  const page = 1 - ramp(frame, [M.question[0] - 7, M.question[0]], EASE_IN);
  const flip = ramp(frame, T.flip, EASE_IN);
  const glass =
    ramp(frame, M.lens) * (1 - ramp(frame, [M.bridge[0], M.bridge[0] + 9]));
  const closing = 1 - ramp(frame, [M.roll[0] - 5, M.roll[0] + 2], EASE_IN);
  const hole = popIn(frame, M.pin[1] - 6, 10) * closing;
  const gym = popIn(frame, T.brand, 10) * closing;
  const wheel =
    ramp(frame, [M.roll[0] + 10, M.roll[1] - 2]) *
    (1 - ramp(frame, [M.logo[0] - 7, M.logo[0] - 1]));
  const rings = [-110, 110].map((x) => (
    <rect
      key={x}
      x={x - 13}
      y={-PAGE.h / 2 - 34}
      width={26}
      height={62}
      rx={13}
      fill={FG}
      stroke={BG}
      strokeWidth={9}
    />
  ));
  return (
    <g>
      {page > 0 ? (
        <g transform={`scale(${page})`}>
          <Page
            month="MARZO"
            filled={(i) =>
              i < 4
                ? 1 - ramp(frame, [T.leave + i * 8, T.leave + 10 + i * 8])
                : 0
            }
          />
          {flip > 0 ? rings : null}
          {flip < 1 ? (
            // La hoja de enero se arranca y sale volando.
            <g
              transform={`translate(${flip * 420} ${flip * 1300}) rotate(${flip * 50})`}
            >
              <rect
                x={-PAGE.w / 2}
                y={-PAGE.h / 2}
                width={PAGE.w}
                height={PAGE.h}
                rx={30}
                fill={FG}
                stroke={flip > 0 ? BG : "none"}
                strokeWidth={10}
              />
              <Page
                month="ENERO"
                filled={(i) => ramp(frame, [i * 3 - 14, i * 3 - 6])}
              />
            </g>
          ) : null}
          {flip > 0 ? null : rings}
        </g>
      ) : null}
      {frame > M.lens[1] - 8 && glass > 0 ? (
        <circle r={LENS.glass * glass} fill={BG} />
      ) : null}
      {hole > 0 ? <circle r={PIN.hole * hole} fill={BG} /> : null}
      {gym > 0 ? (
        <g
          transform={`scale(${gym * (1 + bump(frame, T.you, 14, 0.2))}) rotate(-20)`}
        >
          <Barbell w={176} />
        </g>
      ) : null}
      {wheel > 0 ? <Plate r={190} open={wheel} /> : null}
    </g>
  );
};

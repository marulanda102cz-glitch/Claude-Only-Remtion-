import React from "react";
import { useCurrentFrame } from "remotion";
import { CENTER, CORE_R, FLOOR, HUB, LENS, PIN, morph } from "./estados";
import { gearPath, horn, lens, pin } from "./formas";
import {
  EASE_IN,
  EASE_OUT,
  breathAt,
  bump,
  mix,
  popIn,
  ramp,
  solid,
} from "./kit/anim";
import { BG, FG } from "./kit/config";
import { roundedRect, stampShape } from "./kit/shapes";
import { M, T } from "./tiempos";

/** Pasa de lleno a solo contorno: "ahí se pierde". */
const Hollow: React.FC<{ d: string; hollow: number; size: number }> = ({
  d,
  hollow,
  size,
}) => (
  <>
    <path d={d} fill={FG} stroke={FG} strokeWidth={7} strokeLinejoin="round" />
    <path d={d} fill={BG} transform={`scale(${hollow * (1 - 4 / size)})`} />
  </>
);

const MINI = [
  { d: roundedRect(104, 126, 12), size: 52 },
  { d: horn(120, 40, 120, 9), size: 56 },
  { d: stampShape(64, 14, 10), size: 60 },
];
const CLUTTER = [
  [186, 800, 0, -12],
  [894, 780, 1, -16],
  [160, 1060, 2, 0],
  [918, 1050, 0, 10],
  [214, 1330, 1, 12],
  [868, 1320, 2, 6],
  [390, 1450, 0, 8],
  [700, 1460, 1, -10],
] as const;

/** Todo lo que haces a la vez, y la pregunta que lo vacía. */
export const Todo: React.FC = () => {
  const frame = useCurrentFrame();
  const hollow = ramp(frame, T.hollow);
  const draw = ramp(frame, T.hook) * (1 - ramp(frame, T.hookOut, EASE_IN));
  const away = solid(frame, T.split) * (1 - ramp(frame, T.join, EASE_IN));
  const turn = ramp(frame, [T.split[0], T.join[1]]) * 180;
  return (
    <g>
      {CLUTTER.map(([x, y, kind, tilt], i) => {
        const p = popIn(frame, T.clutter + i * 4, 10);
        const out = ramp(
          frame,
          [T.clutterOut[0] + i, T.clutterOut[0] + 12 + i],
          EASE_IN,
        );
        if (p <= 0 || out >= 1) return null;
        const { d, size } = MINI[kind];
        return (
          <g
            key={i}
            transform={`translate(${x} ${y + breathAt(frame * 1.6, i * 1.7) * 9 + out * 1200}) rotate(${tilt + out * 40}) scale(${p})`}
          >
            <Hollow d={d} hollow={hollow} size={size} />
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
      {away > 0
        ? [-1, 1].map((side) => (
            <g
              key={side}
              transform={`translate(${CENTER.x} ${CENTER.y}) rotate(${turn})`}
            >
              <circle cx={side * away * 262} r={CORE_R} fill={FG} />
            </g>
          ))
        : null}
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
/** Por dónde llega cada cliente: recorre una calle, gira y termina en el pin. */
const ROUTES: [number, number][][] = [
  [
    [60, TIP.y],
    [TIP.x, TIP.y],
  ],
  [
    [1020, TIP.y],
    [TIP.x, TIP.y],
  ],
  [
    [960, 1450],
    [TIP.x, 1450],
    [TIP.x, TIP.y],
  ],
  [
    [120, 1450],
    [TIP.x, 1450],
    [TIP.x, TIP.y],
  ],
  [
    [190, 1370],
    [203, TIP.y],
    [TIP.x, TIP.y],
  ],
  [
    [890, 1370],
    [877, TIP.y],
    [TIP.x, TIP.y],
  ],
];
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

export const Mapa: React.FC = () => {
  const frame = useCurrentFrame();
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
      {[0, 1, 2].map((i) => {
        const p = ramp(
          frame,
          [M.pin[1] - 2 + i * 14, M.pin[1] + 30 + i * 14],
          EASE_OUT,
        );
        return p > 0 && p < 1 ? (
          <circle
            key={i}
            cx={TIP.x}
            cy={TIP.y}
            r={p * 270}
            fill="none"
            stroke={FG}
            strokeWidth={14 * (1 - p)}
          />
        ) : null;
      })}
      {ROUTES.map((route, i) => {
        const p = ramp(frame, [
          T.customers + i * 4 - 12,
          T.customers + 22 + i * 4,
        ]);
        const [x, y] = along(route, p);
        const size =
          popIn(frame, M.pin[0] + i * 3, 8) * (1 - ramp(p, [0.92, 1]));
        return size > 0 ? (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={27 * size}
            fill={FG}
            stroke={BG}
            strokeWidth={8}
          />
        ) : null;
      })}
    </g>
  );
};

const PEOPLE = [0, 1, 2].flatMap((row) =>
  [0, 1, 2, 3].map((col) => ({ x: 180 + col * 240, y: 860 + row * 245 })),
);
const PERSON = "M -62 84 C -62 22 -34 4 0 4 C 34 4 62 22 62 84 Z";
const Person: React.FC<{ full: number }> = ({ full }) => (
  <>
    <circle cy={-42} r={34} fill={BG} stroke={FG} strokeWidth={7} />
    <path
      d={PERSON}
      fill={BG}
      stroke={FG}
      strokeWidth={7}
      strokeLinejoin="round"
    />
    {full > 0 ? (
      <>
        <circle cy={-42} r={34 * full} fill={FG} />
        <path
          d={PERSON}
          fill={FG}
          transform={`translate(0 ${44 * (1 - full)}) scale(${full})`}
        />
      </>
    ) : null}
  </>
);
const lensAt = (frame: number) => {
  const o = morph.objectAt(frame);
  return { x: o.x - morph.stageX("clientes"), y: o.y };
};
/** Cada persona se llena cuando la lupa le pasa por encima; al final, todas. */
const SEEN = PEOPLE.map(({ x, y }) => {
  for (let f = M.lens[1] - 3; f <= M.lens3[1]; f++) {
    const l = lensAt(f);
    if (Math.hypot(l.x - x, l.y - y) < LENS.glass) return f;
  }
  return M.lens3[1] + 2 + Math.round(x / 120);
});
const Crowd: React.FC<{ all?: boolean }> = ({ all }) => {
  const frame = useCurrentFrame();
  return PEOPLE.map(({ x, y }, i) => (
    <g key={i} transform={`translate(${x} ${y + breathAt(frame, i) * 4})`}>
      <Person full={all ? 1 : popIn(frame, SEEN[i], 10)} />
    </g>
  ));
};
export const Clientes: React.FC = () => <Crowd />;
/** Lo que se ve por el vidrio: lo mismo, más grande y lleno. En coordenadas de la escena. */
export const Vidrio: React.FC = () => {
  const frame = useCurrentFrame();
  const open =
    ramp(frame, [M.lens[1] - 8, M.lens[1] + 2]) *
    (1 - ramp(frame, [M.gear[0] - 6, M.gear[0] + 3]));
  if (open <= 0) return null;
  const { x, y } = lensAt(frame);
  return (
    <g>
      <clipPath id="vidrio">
        <circle cx={x} cy={y} r={LENS.glass * open} />
      </clipPath>
      <g clipPath="url(#vidrio)">
        <g transform={`translate(${x} ${y}) scale(1.7) translate(${-x} ${-y})`}>
          <Crowd all />
        </g>
      </g>
    </g>
  );
};

/** Giro acumulado del engranaje central, en grados. */
const SPEED = 2.6;
export const spinAt = (frame: number) => {
  const until = (T.brake[0] + T.brake[1]) / 2;
  const a = Math.min(frame, T.brake[0]) - T.spinStart;
  if (a <= 0) return 0;
  // Frena suave: la velocidad baja de forma lineal dentro de la ventana.
  const k = Math.min(
    1,
    Math.max(0, (frame - T.brake[0]) / (T.brake[1] - T.brake[0])),
  );
  const brake = (T.brake[1] - T.brake[0]) * (k - (k * k) / 2);
  const total = (until - T.spinStart) * SPEED;
  // Al volver a moverse llega justo a un múltiplo de 30: un diente queda arriba.
  const target = Math.ceil((total + 40) / 30) * 30;
  return (
    (a + brake) * SPEED +
    ramp(frame, [T.spinFast, M.roll[0] + 4]) * (target - total)
  );
};

const SMALL = { teeth: 10, outer: 178, inner: 136 };
const smallPath = gearPath(SMALL.teeth, SMALL.outer, SMALL.inner);
const REACH = 189 + 157.5;
/** Ángulo del engranaje pequeño para que sus dientes entren en los huecos del central. */
const meshed = (angle: number, spin: number) => {
  const phase = (angle + 90 - spin) / 30;
  return angle + 180 + 90 - 36 * (0.5 - phase);
};
export const Sistema: React.FC = () => {
  const frame = useCurrentFrame();
  const spin = spinAt(frame);
  const floor = ramp(frame, T.floorIn);
  return (
    <g>
      {[
        { angle: -146, icon: pin(34, 62), hole: 13, dy: -10, rot: 0, at: 500 },
        {
          angle: -34,
          icon: lens(38, 38, 9),
          hole: 26,
          dy: -10,
          rot: -40,
          at: 556,
        },
      ].map(({ angle, icon, hole, dy, rot, at }) => {
        const a = (angle * Math.PI) / 180;
        return (
          <g
            key={angle}
            transform={`translate(${HUB.x + Math.cos(a) * REACH} ${HUB.y + Math.sin(a) * REACH})`}
          >
            <path
              d={smallPath}
              fill={FG}
              transform={`rotate(${meshed(angle, spin)})`}
            />
            <circle r={86} fill={BG} />
            <g
              transform={`translate(0 ${dy}) rotate(${rot}) scale(${1 + bump(frame, at)})`}
            >
              <path d={icon} fill={FG} />
              <circle r={hole} fill={BG} />
            </g>
          </g>
        );
      })}
      {floor > 0 ? (
        <rect x={60} y={FLOOR} width={1300 * floor} height={8} fill={FG} />
      ) : null}
    </g>
  );
};

/** Clientes que llegan y se quedan encima del logo. */
const SEATS = [{ x: 276 }, { x: 437 }, { x: 643 }, { x: 780 }];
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
      {SEATS.map(({ x }, i) => {
        const at = T.arrive[i];
        if (frame < at) return null;
        const p = ramp(frame, [at, at + 9], EASE_IN);
        const t = frame - at - 9;
        const jump = t > 0 && t < 10 ? Math.sin((t / 10) * Math.PI) * 26 : 0;
        const squash = t >= 0 && t < 4 ? 0.14 * Math.sin((t / 4) * Math.PI) : 0;
        const r = 36;
        const idle = t > 12 ? breathAt(frame, i) * 0.03 : 0;
        return (
          <g
            key={i}
            transform={`translate(${x} ${mix(-80, top - 6, p) - jump}) scale(${1 + squash} ${1 - squash + idle})`}
          >
            <circle cy={-r} r={r} fill={FG} />
          </g>
        );
      })}
    </g>
  );
};

/** Detalles dibujados sobre el objeto, en sus propias coordenadas. */
export const Detalles: React.FC = () => {
  const frame = useCurrentFrame();
  const post = 1 - ramp(frame, [M.mega[0] - 6, M.mega[0]], EASE_IN);
  const mega =
    popIn(frame, M.mega[1] - 3, 8) *
    (1 - ramp(frame, [M.stamp[0] - 5, M.stamp[0]], EASE_IN));
  const stamp =
    popIn(frame, M.stamp[1] - 4, 9) *
    (1 - ramp(frame, [M.question[0] - 6, M.question[0]], EASE_IN));
  const hole = popIn(frame, M.pin[1] - 6, 10);
  const glass = ramp(frame, M.lens);
  const hub = ramp(frame, M.gear);
  const split = ramp(frame, [M.disc[0], M.disc[1] - 1]);
  const holeR =
    mix(mix(PIN.hole * hole, LENS.glass, glass), 62, hub) * (1 - split);
  return (
    <g>
      {post > 0 ? (
        <g>
          <clipPath id="foto">
            <rect x={-158} y={-198} width={316} height={290 * post} rx={14} />
          </clipPath>
          <g clipPath="url(#foto)">
            <rect x={-158} y={-198} width={316} height={284} fill={BG} />
            <circle
              cx={mix(70, 92, ramp(frame, [0, 22]))}
              cy={-120}
              r={34}
              fill={FG}
            />
            <path
              d={`M -200 110 L ${-60 - frame} -70 L 30 30 L ${100 - frame * 0.6} -30 L 240 110 Z`}
              fill={FG}
            />
          </g>
          <path
            transform={`translate(-118 150) scale(${post * (1 + bump(frame, 4, 14, 0.5))})`}
            d="M 0 30 C -44 0 -38 -34 -14 -32 C -5 -31 0 -24 0 -18 C 0 -24 5 -31 14 -32 C 38 -34 44 0 0 30 Z"
            fill={BG}
          />
          <rect
            x={-60}
            y={138}
            width={200 * post * ramp(frame, [-8, 12])}
            height={20}
            rx={10}
            fill={BG}
          />
        </g>
      ) : null}
      {mega > 0 ? (
        <g>
          <rect x={-96} y={-90} width={16} height={180 * mega} fill={BG} />
          <path
            d="M -70 86 L -20 104 L -6 190 L -56 190 Z"
            fill={FG}
            transform={`scale(${mega})`}
          />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M ${205 + i * 44} ${-46 - i * 30} Q ${240 + i * 50} 0 ${205 + i * 44} ${46 + i * 30}`}
              fill="none"
              stroke={FG}
              strokeWidth={17}
              strokeLinecap="round"
              opacity={mega > 0.5 && (frame + 9 - i * 3) % 12 > 2 ? 1 : 0}
            />
          ))}
        </g>
      ) : null}
      {stamp > 0 ? (
        <g
          transform={`scale(${stamp})`}
          stroke={BG}
          strokeWidth={26}
          fill="none"
        >
          <line x1={-66} y1={84} x2={66} y2={-84} strokeLinecap="round" />
          <circle cx={-70} cy={-56} r={38} />
          <circle cx={70} cy={56} r={38} />
        </g>
      ) : null}
      {frame > M.pin[1] - 8 && holeR > 0 ? (
        <circle r={holeR} fill={BG} />
      ) : null}
    </g>
  );
};

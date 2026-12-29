import { measureText } from "@remotion/layout-utils";
import React from "react";
import { useCurrentFrame } from "remotion";
import { gearPath, lens, pin } from "../mjs-marca/formas";
import {
  EASE_IN,
  EASE_OUT,
  breathAt,
  bump,
  mix,
  popIn,
  ramp,
  solid,
} from "../mjs-marca/kit/anim";
import { BG, FG } from "../mjs-marca/kit/config";
import { FONT_BIG } from "../mjs-marca/kit/fonts";
import {
  CENTER,
  CORE_R,
  FLOOR,
  HUB,
  LENS,
  PAGE,
  PIN,
  STOPS,
  morph,
} from "./estados";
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
const Barbell: React.FC<{ w: number }> = ({ w }) => (
  <g fill={FG}>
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
  const away = solid(frame, T.split) * (1 - ramp(frame, T.join, EASE_IN));
  const turn = ramp(frame, [T.split[0], T.join[1]]) * 180;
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
      {away > 0
        ? [-1, 1].map((side) => (
            <g
              key={side}
              transform={`translate(${CENTER.x} ${CENTER.y}) rotate(${turn}) translate(${side * away * 270} 0)`}
            >
              <circle r={CORE_R} fill={FG} />
              <Plate r={CORE_R} open={1} />
            </g>
          ))
        : null}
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
/** Cuánto queda de los que están por irse. */
const LOW = 0.36;
const leaving = PEOPLE.map(({ x, y }) =>
  STOPS.findIndex((s) => s.x === x && s.y === y),
);
const Crowd: React.FC<{ id: string }> = ({ id }) => {
  const frame = useCurrentFrame();
  return PEOPLE.map(({ x, y }, i) => {
    const k = leaving[i];
    const level =
      k < 0
        ? 1
        : 1 -
          (1 - LOW) * ramp(frame, [T.drain[0] + k * 14, T.drain[1] + k * 12]);
    return (
      <g key={i} transform={`translate(${x} ${y + breathAt(frame, i) * 4})`}>
        <Person id={`${id}-${i}`} level={level} />
      </g>
    );
  });
};
export const Clientes: React.FC = () => <Crowd id="fila" />;
/** Lo que se ve por el vidrio: lo mismo, más grande. En coordenadas de la escena. */
export const Vidrio: React.FC = () => {
  const frame = useCurrentFrame();
  const open =
    ramp(frame, [M.lens[1] - 8, M.lens[1] + 2]) *
    (1 - ramp(frame, [M.gear[0] - 6, M.gear[0] + 3]));
  if (open <= 0) return null;
  const o = morph.objectAt(frame);
  const x = o.x - morph.stageX("clientes");
  return (
    <g>
      <clipPath id="vidrio">
        <circle cx={x} cy={o.y} r={LENS.glass * open} />
      </clipPath>
      <g clipPath="url(#vidrio)">
        <rect x={x - 200} y={o.y - 200} width={400} height={400} fill={BG} />
        <g
          transform={`translate(${x} ${o.y}) scale(1.7) translate(${-x} ${-o.y})`}
        >
          <Crowd id="lupa" />
        </g>
      </g>
    </g>
  );
};

/** El sistema les escribe a los que se estaban yendo, y vuelven a llenarse. */
const SMALL_PERSON = 0.8;
const CHATS = [265, 815, 120, 960];
const Mensajes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      {CHATS.map((x, i) => {
        const at = T.message + i * 8;
        const p = ramp(frame, [at, at + 13], EASE_OUT);
        const back = ramp(frame, [at + 13, at + 27]);
        const jump = ramp(
          frame,
          [T.jump + i * 3, T.jump + 16 + i * 3],
          EASE_IN,
        );
        const hide = ramp(frame, [T.jump - 14, T.jump - 6], EASE_IN);
        if (jump >= 1) return null;
        const y = FLOOR - 4 - 87.5 * SMALL_PERSON;
        return (
          <g key={x}>
            <g
              transform={`translate(${x} ${y - jump * 1500}) scale(${SMALL_PERSON * (1 + bump(frame, at + 20, 12, 0.12))})`}
            >
              <Person id={`chat-${i}`} level={mix(LOW, 1, back)} />
            </g>
            {p > 0 && hide < 1 ? (
              <g
                transform={`translate(${mix(HUB.x, x, p)} ${mix(HUB.y, y - 122, p) - Math.sin(p * Math.PI) * 30}) scale(${p * (1 - hide)})`}
              >
                <path
                  d="M -44 -30 H 44 A 14 14 0 0 1 58 -16 V 12 A 14 14 0 0 1 44 26 H 12 L 0 37 L -12 26 H -44 A 14 14 0 0 1 -58 12 V -16 A 14 14 0 0 1 -44 -30 Z"
                  fill={FG}
                  stroke={BG}
                  strokeWidth={10}
                  style={{ paintOrder: "stroke" }}
                />
                {[-24, 0, 24].map((dx) => (
                  <circle key={dx} cx={dx} cy={-2} r={7} fill={BG} />
                ))}
              </g>
            ) : null}
          </g>
        );
      })}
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
        { angle: -146, icon: pin(34, 62), hole: 13, dy: -10, rot: 0, at: 540 },
        {
          angle: -34,
          icon: lens(38, 38, 9),
          hole: 26,
          dy: -10,
          rot: -40,
          at: 592,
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
      <Mensajes />
    </g>
  );
};

/** Los clientes que saltaron llegan y se quedan encima del logo. */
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
  const plate =
    popIn(frame, M.core[1] - 4, 9) *
    (1 - ramp(frame, [M.pin[0] - 5, M.pin[0]], EASE_IN));
  const hole = popIn(frame, M.pin[1] - 6, 10);
  const gym =
    popIn(frame, M.pin[1], 10) *
    (1 - ramp(frame, [M.lens[0] - 6, M.lens[0]], EASE_IN));
  const glass = ramp(frame, M.lens);
  const hub = ramp(frame, M.gear);
  const wheel =
    ramp(frame, [M.roll[0] + 6, M.roll[0] + 20]) *
    (1 - ramp(frame, [M.logo[0] - 8, M.logo[0] - 1]));
  const holeR =
    mix(mix(PIN.hole * hole, LENS.glass, glass), 62, hub) *
    (1 - ramp(frame, [M.roll[0], M.roll[0] + 12]));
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
      {plate > 0 ? <Plate r={CORE_R} open={plate} /> : null}
      {frame > M.pin[1] - 8 && holeR > 0 ? (
        <circle r={holeR} fill={BG} />
      ) : null}
      {gym > 0 ? (
        <g
          transform={`scale(${gym * (1 + bump(frame, 356, 14, 0.14))}) rotate(-20)`}
        >
          <Barbell w={176} />
        </g>
      ) : null}
      {wheel > 0 ? <Plate r={190} open={wheel} /> : null}
    </g>
  );
};

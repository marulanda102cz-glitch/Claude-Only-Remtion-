import React, { createContext, useContext, useId } from "react";
import { BG, FG } from "./config";

/**
 * Las piezas heredan relleno y trazo del grupo que las contiene. En modo "solid"
 * cada pieza lleva un filo del color de fondo que la separa de la de atrás, como papel
 * recortado; en modo "mask" solo importa la unión de todas, para sacar el contorno.
 */
type Mode = "solid" | "mask";
const ModeContext = createContext<Mode>("solid");

/** Cierra los huecos mínimos entre piezas para que el contorno salga limpio. */
const CLOSE = 11;

/** Filo del color de fondo entre piezas, en unidades del personaje. */
const EDGE = 11;

/** Varias formas que se leen como una sola pieza. */
export const Piece: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const mode = useContext(ModeContext);
  if (mode === "mask") return <>{children}</>;
  return (
    <>
      <g fill={BG} stroke={BG} strokeWidth={EDGE} strokeLinejoin="round">
        {children}
      </g>
      <g fill={FG}>{children}</g>
    </>
  );
};

/** Trazos del color de fondo interiores (delantal, tiras). No existen en el contorno. */
export const Ink: React.FC<{ d: string; w?: number }> = ({ d, w = 7 }) =>
  useContext(ModeContext) === "mask" ? null : (
    <path
      d={d}
      fill="none"
      stroke={BG}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );

/** Cápsula vertical desde 0,0 hasta 0,len. */
export const capsule = (len: number, r0: number, r1: number) =>
  `M ${-r0} 0 A ${r0} ${r0} 0 0 1 ${r0} 0 L ${r1} ${len} A ${r1} ${r1} 0 0 1 ${-r1} ${len} Z`;

export type Point = { x: number; y: number };

const deg = (rad: number) => (rad * 180) / Math.PI;

/** Ángulos de hombro y codo (o cadera y rodilla) para que la punta llegue al objetivo. */
const solve = (target: Point, l1: number, l2: number, bend: 1 | -1) => {
  const d = Math.min(Math.hypot(target.x, target.y), (l1 + l2) * 0.9995);
  const base = Math.atan2(-target.x, target.y);
  const inner = Math.acos(
    Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))),
  );
  const a1 = base + bend * inner;
  const ex = -Math.sin(a1) * l1;
  const ey = Math.cos(a1) * l1;
  const tx = -Math.sin(base) * d;
  const ty = Math.cos(base) * d;
  return { a1: deg(a1), a2: deg(Math.atan2(-(tx - ex), ty - ey) - a1) };
};

/** Brazo o pierna de dos segmentos que giran desde sus articulaciones. */
export const Limb: React.FC<{
  at: Point;
  to: Point;
  l1: number;
  l2: number;
  r: [number, number, number];
  bend: 1 | -1;
  /** Mano, pie o lo que lleve en la punta. Se dibuja sin rotación heredada. */
  end?: React.ReactNode;
}> = ({ at, to, l1, l2, r, bend, end }) => {
  const { a1, a2 } = solve({ x: to.x - at.x, y: to.y - at.y }, l1, l2, bend);
  return (
    <Piece>
      <g transform={`translate(${at.x} ${at.y}) rotate(${a1})`}>
        <path d={capsule(l1, r[0], r[1])} />
        <g transform={`translate(0 ${l1}) rotate(${a2})`}>
          <path d={capsule(l2, r[1], r[2])} />
          <g transform={`translate(0 ${l2}) rotate(${-a1 - a2})`}>{end}</g>
        </g>
      </g>
    </Piece>
  );
};

export type Cut = {
  axis: "x" | "y";
  /**
   * Coordenada local del corte. En "y", lo lleno queda debajo (se escurre hacia
   * los pies). En "x", queda a la izquierda (se pierde al cruzar una puerta).
   */
  at: number;
};

const BIG = 3000;

/** Silueta que puede vaciarse a solo contorno a partir de un corte. */
export const Silhouette: React.FC<{
  cut?: Cut;
  outline?: number;
  children: React.ReactNode;
}> = ({ cut, outline = 9, children }) => {
  const id = useId().replace(/:/g, "");
  if (!cut)
    return (
      <ModeContext.Provider value="solid">{children}</ModeContext.Provider>
    );
  const white =
    cut.axis === "y"
      ? { x: -BIG, y: cut.at, width: BIG * 2, height: BIG }
      : { x: cut.at - BIG, y: -BIG, width: BIG, height: BIG * 2 };
  const empty =
    cut.axis === "y"
      ? { x: -BIG, y: cut.at - BIG, width: BIG * 2, height: BIG }
      : { x: cut.at, y: -BIG, width: BIG, height: BIG * 2 };
  return (
    <>
      <defs>
        <clipPath id={`${id}w`}>
          <rect {...white} />
        </clipPath>
        <mask
          id={`${id}m`}
          maskUnits="userSpaceOnUse"
          x={-BIG}
          y={-BIG}
          width={BIG * 2}
          height={BIG * 2}
        >
          <ModeContext.Provider value="mask">
            <g
              fill="#fff"
              stroke="#fff"
              strokeWidth={(outline + CLOSE) * 2}
              strokeLinejoin="round"
            >
              {children}
            </g>
            <g
              fill="#000"
              stroke="#000"
              strokeWidth={CLOSE * 2}
              strokeLinejoin="round"
            >
              {children}
            </g>
          </ModeContext.Provider>
        </mask>
      </defs>
      <g clipPath={`url(#${id}w)`}>
        <ModeContext.Provider value="solid">{children}</ModeContext.Provider>
      </g>
      <clipPath id={`${id}e`}>
        <rect {...empty} />
      </clipPath>
      {/* Vacío por dentro, con un borde que lo separa de lo claro de atrás */}
      <g clipPath={`url(#${id}e)`}>
        <ModeContext.Provider value="mask">
          <g
            fill={BG}
            stroke={BG}
            strokeWidth={(outline + CLOSE + EDGE) * 2}
            strokeLinejoin="round"
          >
            {children}
          </g>
        </ModeContext.Provider>
      </g>
      <rect {...empty} fill={FG} mask={`url(#${id}m)`} />
    </>
  );
};

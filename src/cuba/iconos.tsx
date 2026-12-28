import React from "react";
import { useCurrentFrame } from "remotion";
import { COLOR } from "../data/guion";
import { SANS } from "./fuente";
import { pulse, solid } from "./kit/anim";

/** Todos los íconos miden unos 100 px y van centrados en 0,0. */
export const Icono: React.FC<{ x: number; y: number; desde: number; escala?: number; children: React.ReactNode }> = ({ x, y, desde, escala = 1, children }) => {
  const f = useCurrentFrame();
  const p = solid(f, [desde, desde + 10]);
  if (p <= 0) return null;
  const s = escala * (0.4 + 0.6 * p) * (1 + pulse(f, desde + 10, 34, 0.04));
  return (
    <g transform={`translate(${x} ${y}) rotate(${(1 - p) * -25}) scale(${s})`} opacity={Math.min(1, p * 1.5)}>
      {children}
    </g>
  );
};

const linea = { fill: "none", stroke: COLOR.texto, strokeWidth: 9, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const Luna: React.FC = () => <path d="M18 -46A48 48 0 1 0 46 22A38 38 0 0 1 18 -46Z" fill={COLOR.texto} />;

export const Ojo: React.FC = () => (
  <g>
    <path d="M-62 0C-34 -42 34 -42 62 0C34 42 -34 42 -62 0Z" {...linea} />
    <circle r={19} fill={COLOR.acento} />
  </g>
);

/** Parlante con ondas que se mueven. */
export const Sonido: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <path d="M-50 -18H-26L6 -44V44L-26 18H-50Z" fill={COLOR.texto} />
      {[0, 1].map((i) => (
        <path key={i} d={i ? "M36 -40A56 56 0 0 1 36 40" : "M22 -20A28 28 0 0 1 22 20"} {...linea} opacity={0.35 + 0.65 * Math.max(0, Math.sin(f / 3.5 - i))} />
      ))}
    </g>
  );
};

/** Persona solo en contorno: no se sabe. */
export const Persona: React.FC = () => (
  <g {...linea} strokeWidth={7} strokeDasharray="14 13">
    <circle cy={-52} r={30} />
    <path d="M-58 78V40C-58 -2 58 -2 58 40V78Z" />
  </g>
);

export const Alerta: React.FC = () => (
  <g>
    <path d="M0 -50L56 46H-56Z" fill={COLOR.acento} stroke={COLOR.acento} strokeWidth={12} strokeLinejoin="round" />
    <rect x={-6} y={-24} width={12} height={38} fill={COLOR.texto} />
    <circle cy={31} r={8} fill={COLOR.texto} />
  </g>
);

export const Globo: React.FC<{ color?: string }> = ({ color = COLOR.texto }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <path d="M-62 -44H62V28H-18L-42 54V28H-62Z" fill={color} stroke={color} strokeWidth={10} strokeLinejoin="round" />
      {[-30, 0, 30].map((x, i) => (
        <circle key={x} cx={x} cy={-8 - Math.max(0, Math.sin(f / 4 - i)) * 8} r={8} fill={COLOR.fondo} />
      ))}
    </g>
  );
};

/** Dos globos que se hablan. */
export const Dialogo: React.FC = () => (
  <g>
    <g transform="translate(-26 -22) scale(0.8)">
      <Globo />
    </g>
    <g transform="translate(34 34) scale(-0.7 0.7)">
      <path d="M-62 -44H62V28H-18L-42 54V28H-62Z" fill={COLOR.linea} stroke={COLOR.fondo} strokeWidth={8} strokeLinejoin="round" />
    </g>
  </g>
);

/** Bomba vista de lado, con la punta hacia abajo. */
export const Bomba: React.FC<{ color?: string }> = ({ color = COLOR.texto }) => (
  <g fill={color}>
    <path d="M0 62C-26 40 -26 -4 -14 -28H14C26 -4 26 40 0 62Z" />
    <path d="M-12 -34H12L34 -62H-34Z" />
  </g>
);

export const Impacto: React.FC<{ color?: string }> = ({ color = COLOR.acento }) => (
  <path d="M0 -52L13 -20L46 -34L26 -4L54 18L20 18L14 52L-6 24L-38 42L-26 10L-56 -6L-22 -14L-30 -46Z" fill={color} />
);

export const Calendario: React.FC<{ mes: string; color: string }> = ({ mes, color }) => (
  <g>
    <rect x={-120} y={-68} width={240} height={140} fill={COLOR.texto} />
    <rect x={-120} y={-68} width={240} height={36} fill={color} />
    {[-60, 60].map((x) => (
      <rect key={x} x={x - 6} y={-84} width={12} height={34} fill={COLOR.texto} stroke={COLOR.fondo} strokeWidth={3} />
    ))}
    <text x={0} y={46} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={68} fill={COLOR.fondo}>
      {mes}
    </text>
  </g>
);

/** Signo igual que se tacha y pasa a "distinto". */
export const Distinto: React.FC<{ tacha: number }> = ({ tacha }) => {
  const p = solid(useCurrentFrame(), [tacha, tacha + 8]);
  return (
    <g>
      <circle r={78} fill={COLOR.fondo} stroke={COLOR.texto} strokeWidth={5} />
      <path d="M-34 -16H34M-34 16H34" {...linea} strokeWidth={12} />
      <path d={`M-26 44L${-26 + 52 * p} ${44 - 88 * p}`} {...linea} stroke={COLOR.acento} strokeWidth={12} opacity={p > 0 ? 1 : 0} />
    </g>
  );
};

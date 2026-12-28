import React from "react";
import { useCurrentFrame } from "remotion";
import { ANCHO, COLOR } from "../data/guion";
import { SANS } from "./fuente";
import { EASE_OUT, mix, ramp, solid } from "./kit/anim";
import { CUBA, FRONTERAS, TIERRA } from "./mapas";

/** Centro de la zona de imagen: arriba quedan los botones y abajo los subtítulos. */
export const CX = ANCHO / 2;
export const CY = 745;

export type Camara = { x: number; y: number; z: number };
export const viaje = (a: Camara, b: Camara, p: number): Camara => ({
  x: mix(a.x, b.x, p),
  y: mix(a.y, b.y, p),
  z: a.z * (b.z / a.z) ** p,
});
/** Dónde cae en pantalla un punto del mapa. */
export const enPantalla = ([x, y]: readonly [number, number], c: Camara): [number, number] => [CX + (x - c.x) * c.z, CY + (y - c.y) * c.z];

export const Mapa: React.FC<{ camara: Camara }> = ({ camara: c }) => (
  <g transform={`translate(${CX} ${CY}) scale(${c.z}) translate(${-c.x} ${-c.y})`}>
    <path d={TIERRA} fill={COLOR.tierra} />
    <path d={FRONTERAS} fill="none" stroke={COLOR.linea} strokeWidth={1.5} vectorEffect="non-scaling-stroke" opacity={0.6} />
    <path d={CUBA} fill={COLOR.cuba} stroke={COLOR.linea} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
  </g>
);

export const Texto: React.FC<{
  x?: number;
  y: number;
  size: number;
  children: React.ReactNode;
  ancla?: "start" | "middle" | "end";
  peso?: number;
  color?: string;
  opacity?: number;
}> = ({ x = CX, y, size, children, ancla = "middle", peso = 800, color = COLOR.texto, opacity = 1 }) => (
  <text
    x={x}
    y={y}
    fontFamily={SANS}
    fontSize={size}
    fontWeight={peso}
    fill={color}
    textAnchor={ancla}
    opacity={opacity}
    letterSpacing={size > 90 ? -size * 0.02 : 0}
  >
    {children}
  </text>
);

/** Punto fijo sobre el mapa, con un halo tranquilo. */
export const Punto: React.FC<{ en: [number, number]; color?: string; r?: number }> = ({ en: [x, y], color = COLOR.acento, r = 16 }) => {
  const f = useCurrentFrame();
  const halo = (f % 45) / 45;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + halo * r * 2} fill="none" stroke={color} strokeWidth={3} opacity={1 - halo} />
      <circle r={r} fill={color} stroke={COLOR.fondo} strokeWidth={4} />
    </g>
  );
};

/** Etiqueta de atribución: cae desde arriba y deja claro quién lo dice. */
export const Etiqueta: React.FC<{ children: string; desde?: number; y?: number }> = ({ children, desde = 0, y = 270 }) => {
  const p = solid(useCurrentFrame(), [desde - 4, desde + 12]);
  const w = children.length * 30 + 72;
  return (
    <g transform={`translate(${CX} ${y - (1 - p) * 420})`}>
      <rect x={-w / 2} width={w} height={86} fill={COLOR.acento} />
      <Texto x={0} y={62} size={54}>
        {children}
      </Texto>
    </g>
  );
};

/** La bahía va un poco más abajo para que se vea el mar. */
const BAJA = 90;
export const enPuerto = ([x, y]: readonly [number, number], zoom: number): [number, number] => [CX + (x - 40) * zoom, CY + BAJA + y * zoom];
/** Bahía de La Habana simplificada: canal de entrada y tres ensenadas. */
export const Puerto: React.FC<{ zoom: number }> = ({ zoom }) => (
  <g transform={`translate(${CX - 40 * zoom} ${CY + BAJA}) scale(${zoom})`}>
    <rect x={-1500} y={-1500} width={3000} height={3000} fill={COLOR.tierra} />
    <path
      d="M-1500 -1500H1500V-380C900 -345 300 -300 120 -285C60 -280 20 -270 -30 -262L20 -190C60 -130 110 -90 160 -80C260 -110 380 -90 400 -20C410 40 330 50 280 60C340 110 380 220 320 300C270 360 190 330 160 260C130 200 110 190 70 190C20 230 -20 330 -110 320C-200 300 -190 200 -120 150C-70 110 -70 40 -60 0C-60 -60 -70 -120 -110 -190L-150 -250C-300 -235 -600 -200 -1500 -40Z"
      fill={COLOR.fondo}
      stroke={COLOR.linea}
      strokeWidth={4}
    />
  </g>
);

const MEDIO_AVION = "M0 -165L10 -140L20 -86L36 -62L40 -34L140 44V70L48 64L52 88L96 122V142L34 130L26 146H0Z";
/** Silueta genérica de caza vista desde arriba; apunta hacia arriba. */
export const Avion: React.FC = () => (
  <g fill={COLOR.texto}>
    <rect x={-2} y={-150} width={4} height={294} />
    <path d={MEDIO_AVION} />
    <path d={MEDIO_AVION} transform="scale(-1 1)" />
  </g>
);

/** El astillero viene en tres piezas para que cada una entre por su lado. */
export const Nave: React.FC = () => <path d="M-300 0V-120L-215 -165L-130 -120V0Z" fill={COLOR.texto} />;
export const Grua: React.FC = () => (
  <g fill={COLOR.texto}>
    <path d="M-90 0H-68L-30 -250H-52ZM30 0H8L-30 -250H-8Z" />
    <rect x={-120} y={-272} width={300} height={24} />
    <rect x={-120} y={-250} width={36} height={34} />
    <rect x={148} y={-250} width={5} height={70} />
  </g>
);
export const Barco: React.FC = () => (
  <g fill={COLOR.texto}>
    <path d="M60 -92H310L280 0H92Z" />
    <path d="M190 -100V-150H262V-100Z" />
  </g>
);

export const Dron: React.FC<{ color?: string }> = ({ color = COLOR.texto }) => (
  <g fill={color}>
    <path d="M0 -110L20 -70L150 60V84L34 70V92H-34V70L-150 84V60L-20 -70Z" />
    <rect x={-44} y={100} width={88} height={8} />
  </g>
);

/** Entra por un lado de la pantalla y se queda. */
export const Entra: React.FC<{ desde: number; lado: "izquierda" | "derecha" | "arriba" | "abajo"; dur?: number; children: React.ReactNode }> = ({
  desde,
  lado,
  dur = 11,
  children,
}) => {
  const q = 1 - ramp(useCurrentFrame(), [desde, desde + dur], EASE_OUT);
  const [dx, dy] = { izquierda: [-1, 0], derecha: [1, 0], arriba: [0, -1], abajo: [0, 1] }[lado];
  return q >= 1 ? null : <g transform={`translate(${dx * q * 1100} ${dy * q * 1300})`}>{children}</g>;
};

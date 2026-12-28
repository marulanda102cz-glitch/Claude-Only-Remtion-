import { useCurrentFrame } from "remotion";
import { ALTO, ANCHO, COLOR, TEXTO, frameDe } from "../../data/guion";
import { EASE_OUT, ramp, sacude, solid } from "../kit/anim";
import { SANS } from "../fuente";
import { CX } from "../piezas";

/** Línea por donde se abre la portada, entre las dos palabras del título. */
const CORTE = 820;

/** Título de entrada: las palabras llegan de los lados, golpean y la portada se abre hacia el mapa. */
export const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const golpe = frameDe(1, 0.8);
  // En el frame 0 el título ya se lee completo: es la portada del video.
  const llega = 1 - ramp(f, [-7, 9], EASE_OUT);
  const lleno = solid(f, [golpe, golpe + 8]);
  const abre = ramp(f, [40, 54], (t) => t * t * t);
  if (abre >= 1) return null;
  const comun = { x: 0, textAnchor: "middle", fontFamily: SANS, fontWeight: 900, letterSpacing: -4 } as const;
  const contenido = (
    <g transform={sacude(f, golpe, 14, 16)}>
      <rect x={-60} y={-60} width={ANCHO + 120} height={ALTO + 120} fill={COLOR.acento} />
      <g transform={`translate(${CX - llega * 200} 780) scale(${1 + f * 0.0012})`}>
        <text {...comun} fontSize={136} fill={COLOR.texto}>
          {TEXTO.titulo[0]}
        </text>
      </g>
      <g transform={`translate(${CX + llega * 200} 1090) scale(${(1 + f * 0.0012) * (1 + (f >= golpe ? 0.22 * (1 - lleno) : 0))})`}>
        <text {...comun} fontSize={330} fill={f >= golpe ? COLOR.texto : COLOR.acento} stroke={COLOR.texto} strokeWidth={6}>
          {TEXTO.titulo[1]}
        </text>
      </g>
    </g>
  );
  return (
    <svg width={ANCHO} height={ALTO} viewBox={`0 0 ${ANCHO} ${ALTO}`} style={{ position: "absolute" }}>
      <clipPath id="mitad-arriba">
        <rect width={ANCHO} height={CORTE} />
      </clipPath>
      <clipPath id="mitad-abajo">
        <rect y={CORTE} width={ANCHO} height={ALTO - CORTE} />
      </clipPath>
      <g transform={`translate(0 ${-abre * CORTE})`}>
        <g clipPath="url(#mitad-arriba)">{contenido}</g>
      </g>
      <g transform={`translate(0 ${abre * (ALTO - CORTE)})`}>
        <g clipPath="url(#mitad-abajo)">{contenido}</g>
      </g>
    </svg>
  );
};

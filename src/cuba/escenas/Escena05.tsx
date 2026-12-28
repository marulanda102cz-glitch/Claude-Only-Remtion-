import { useCurrentFrame } from "remotion";
import { COLOR, TEXTO, frameDe } from "../../data/guion";
import { Icono, Impacto, Ojo } from "../iconos";
import { EASE_OUT, ramp, sacude, solid } from "../kit/anim";
import { SILUETA_CUBA, SILUETA_EEUU } from "../mapas";
import { CX, Dron, Texto } from "../piezas";

const CHOQUE = 14;

/** Globo de texto. Los dos miden lo mismo; solo cambia hacia dónde apunta la cola. */
const Dice: React.FC<{ x: number; desde: number; quien: string; dice: string[]; dir: 1 | -1; children: React.ReactNode }> = ({
  x,
  desde,
  quien,
  dice,
  dir,
  children,
}) => {
  const p = solid(useCurrentFrame(), [desde, desde + 11]);
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} 770) scale(${p})`}>
      <path
        d={`M-205 -480H205V-60H${dir * 30 + 30}L${dir * -10} 10L${dir * 30 - 30} -60H-205Z`}
        fill={COLOR.texto}
        stroke={COLOR.texto}
        strokeWidth={14}
        strokeLinejoin="round"
      />
      <Texto x={0} y={-412} size={40} peso={600} color={COLOR.fondo}>
        {quien}
      </Texto>
      <g transform="translate(0 -315)">{children}</g>
      {dice.map((t, i) => (
        <Texto key={t} x={0} y={-180 + i * 68} size={60} color={COLOR.fondo}>
          {t}
        </Texto>
      ))}
    </g>
  );
};

/** Los dos países chocan de frente: mismo ancho, mismo color y mismo tipo de globo. */
export const Escena05: React.FC = () => {
  const f = useCurrentFrame();
  const llega = 1 - ramp(f, [-2, CHOQUE], (t) => t * t);
  // Después del choque se separan un poco y quedan empujándose.
  const aparta = 22 * ramp(f, [CHOQUE, CHOQUE + 8], EASE_OUT) + (f > CHOQUE ? Math.sin((f - CHOQUE) / 5) * 5 : 0);
  const pais = (signo: 1 | -1, silueta: string, nombre: string) => (
    <g transform={`translate(${CX + signo * (205 + aparta + llega * 700)} 950)`}>
      <path d={silueta} fill={COLOR.cuba} stroke={COLOR.texto} strokeWidth={4} strokeLinejoin="round" />
      <Texto x={0} y={215} size={56}>
        {nombre}
      </Texto>
    </g>
  );
  return (
    <g transform={sacude(f, CHOQUE, 14, 14)}>
      {pais(-1, SILUETA_EEUU, "EE. UU.")}
      {pais(1, SILUETA_CUBA, "Cuba")}
      {f >= CHOQUE ? (
        <g transform={`translate(${CX} 950) rotate(${f * 1.5}) scale(${0.62 + 1.5 * (1 - ramp(f, [CHOQUE, CHOQUE + 12], EASE_OUT)) + Math.sin(f / 4) * 0.05})`}>
          <Impacto />
        </g>
      ) : null}
      {f < frameDe(5, 14.9) ? (
        <Icono x={CX} y={520} desde={3} escala={2}>
          <Ojo />
        </Icono>
      ) : null}
      <Dice x={CX - 222} desde={frameDe(5, 15.1)} quien={TEXTO.versionWashington} dice={TEXTO.ataque} dir={1}>
        <g transform="scale(0.55)">
          <Dron color={COLOR.fondo} />
        </g>
      </Dice>
      <Dice x={CX + 222} desde={frameDe(5, 16.8)} quien={TEXTO.versionCuba} dice={TEXTO.agresion} dir={-1}>
        <Impacto color={COLOR.fondo} />
      </Dice>
    </g>
  );
};

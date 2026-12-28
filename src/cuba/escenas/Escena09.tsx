import { useCurrentFrame } from "remotion";
import { COLOR, ESCENAS, TEXTO, frameDe } from "../../data/guion";
import { Globo } from "../iconos";
import { mix, ramp } from "../kit/anim";
import { LUGARES } from "../mapas";
import { CX, Entra, Etiqueta, Mapa, Punto, Texto, enPantalla, viaje } from "../piezas";

/** Línea punteada: el contacto lo afirma Trump y Cuba no lo ha confirmado. */
export const Escena09: React.FC = () => {
  const f = useCurrentFrame();
  const camara = viaje({ x: 266, y: -940, z: 0.33 }, { x: 266, y: -940, z: 0.36 }, f / ESCENAS[8].dur);
  const [wx, wy] = enPantalla(LUGARES.washington, camara);
  const [hx, hy] = enPantalla(LUGARES.habana, camara);
  const p = ramp(f, [frameDe(9, 29.84), frameDe(9, 30.88)]);
  const clip = mix(wy, hy, p);
  const charla = frameDe(9, 30.88);
  // El mensaje va y viene por la línea mientras se habla de contacto.
  const va = 0.5 - 0.32 * Math.cos(Math.max(0, f - charla) / 9);
  return (
    <>
      <Mapa camara={camara} />
      <clipPath id="tramo">
        <rect x={0} y={wy} width={1080} height={Math.max(0, clip - wy)} />
      </clipPath>
      <line x1={wx} y1={wy} x2={hx} y2={hy} stroke={COLOR.acento} strokeWidth={8} strokeDasharray="22 18" clipPath="url(#tramo)" />
      <Punto en={[wx, wy]} color={COLOR.texto} />
      <Punto en={[hx, hy]} color={COLOR.texto} />
      <Texto x={wx - 40} y={wy + 20} size={56} ancla="end">
        {TEXTO.washington}
      </Texto>
      <Texto x={hx - 40} y={hy + 20} size={56} ancla="end">
        {TEXTO.habana}
      </Texto>
      {f >= charla && f < frameDe(9, 32.6) ? (
        <g transform={`translate(${mix(wx, hx, va)} ${mix(wy, hy, va)}) scale(0.85)`}>
          <Globo />
        </g>
      ) : null}
      <Entra desde={frameDe(9, 32.48)} lado="derecha">
        <rect x={CX - 320} y={715} width={640} height={96} fill={COLOR.fondo} stroke={COLOR.texto} strokeWidth={3} />
        <Texto y={781} size={56}>
          {TEXTO.sinConfirmar}
        </Texto>
      </Entra>
      <Etiqueta>{TEXTO.segunTrump}</Etiqueta>
    </>
  );
};

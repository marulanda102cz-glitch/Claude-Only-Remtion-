import { useCurrentFrame } from "remotion";
import { COLOR, TEXTO, frameDe } from "../../data/guion";
import { Bomba } from "../iconos";
import { EASE_OUT, mix, ramp, sacude } from "../kit/anim";
import { Avion, Puerto, Texto, enPuerto } from "../piezas";

/** Orilla norte del puerto, en coordenadas del esquema. */
export const BLANCO = [190, -110] as const;

/** El avión pasa sobre el mar, suelta la bomba y la cámara tiembla cuando llega al puerto. */
export const Escena02: React.FC = () => {
  const f = useCurrentFrame();
  const cae = frameDe(2, 6.64) + 6;
  const suelta = cae - 32;
  const zoom = mix(0.45, 0.95, ramp(f, [-6, 24], EASE_OUT)) + f * 0.0006;
  const [bx, by] = enPuerto(BLANCO, zoom);
  const avionX = (n: number) => mix(-200, 1300, (n - 30) / 110);
  const vuelo = 425;
  const p = ramp(f, [suelta, cae], (t) => t);
  const x0 = avionX(suelta);
  const bombaX = mix(x0, bx, p);
  const bombaY = mix(vuelo, by, p * p);
  const t = f - cae;
  return (
    <g transform={sacude(f, cae, 30, 34)}>
      <Puerto zoom={zoom} />
      {t < 0 ? <circle cx={bx} cy={by} r={34 + Math.sin(f / 4) * 5} fill="none" stroke={COLOR.acento} strokeWidth={6} strokeDasharray="16 12" /> : null}
      {t >= 0 ? (
        <g transform={`translate(${bx} ${by})`}>
          {[0, 7, 14].map((d) => {
            const q = ramp(t, [d, d + 26], EASE_OUT);
            return q > 0 && q < 1 ? <circle key={d} r={q * 330} fill="none" stroke={COLOR.acento} strokeWidth={14 * (1 - q) + 1} opacity={1 - q} /> : null;
          })}
          {[...Array(12)].map((_, i) => {
            const q = ramp(t, [0, 16], EASE_OUT);
            const r = 40 + q * (110 + (i % 3) * 40);
            return <line key={i} transform={`rotate(${i * 30 + 8})`} x1={r} x2={r + 46 * (1 - q)} stroke={COLOR.texto} strokeWidth={8} opacity={1 - q} />;
          })}
          <circle r={30} fill={COLOR.acento} stroke={COLOR.fondo} strokeWidth={5} />
        </g>
      ) : null}
      {p > 0 && p < 1 ? (
        <g transform={`translate(${bombaX} ${bombaY}) rotate(${mix(-70, -8, p)}) scale(${mix(0.95, 0.6, p)})`}>
          <Bomba color={COLOR.acento} />
        </g>
      ) : null}
      <g transform={`translate(${avionX(f)} ${vuelo}) rotate(90) scale(0.75)`}>
        <Avion />
      </g>
      <Texto y={300} size={64}>
        {TEXTO.puerto}
      </Texto>
      <Texto x={130} y={1205} size={32} peso={600} opacity={0.7} ancla="start">
        {TEXTO.esquema}
      </Texto>
    </g>
  );
};

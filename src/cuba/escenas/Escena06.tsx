import { useCurrentFrame } from "remotion";
import { COLOR, ESCENAS, TEXTO } from "../../data/guion";
import { Icono, Sonido } from "../iconos";
import { sacude } from "../kit/anim";
import { LUGARES } from "../mapas";
import { CX, Mapa, Punto, Texto, enPantalla, viaje } from "../piezas";

const CADA = 13;
/** Seis ondas de sonido desde la ciudad, sin señalar lugares exactos ni usar destellos. */
export const Escena06: React.FC = () => {
  const f = useCurrentFrame();
  const camara = viaje({ x: 40, y: 20, z: 2.1 }, { x: 30, y: 15, z: 2.4 }, f / ESCENAS[5].dur);
  const [x, y] = enPantalla(LUGARES.habana, camara);
  const seis = [0, 1, 2, 3, 4, 5];
  return (
    <g transform={seis.map((i) => sacude(f, 6 + i * CADA, 9, 7)).join(" ")}>
      <Mapa camara={camara} />
      {seis.map((i) => {
        const p = (f - 6 - i * CADA) / 42;
        return p > 0 && p < 1 ? (
          <circle key={i} cx={x} cy={y} r={20 + p * 330} fill="none" stroke={COLOR.acento} strokeWidth={7 * (1 - p) + 1} opacity={1 - p} />
        ) : null;
      })}
      <Punto en={[x, y]} r={20} />
      <Icono x={215} y={315} desde={0} escala={1.15}>
        <Sonido />
      </Icono>
      <Texto x={580} y={350} size={110}>
        {TEXTO.hastaSeis}
      </Texto>
      {seis.map((i) => (
        <circle
          key={i}
          cx={CX + (i - 2.5) * 62}
          cy={420}
          r={16}
          fill={f >= 6 + i * CADA ? COLOR.acento : "none"}
          stroke={f >= 6 + i * CADA ? COLOR.acento : COLOR.linea}
          strokeWidth={4}
        />
      ))}
    </g>
  );
};

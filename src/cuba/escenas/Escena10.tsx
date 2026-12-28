import { useCurrentFrame } from "remotion";
import { COLOR, TEXTO, frameDe } from "../../data/guion";
import { glide, ramp } from "../kit/anim";
import { LUGARES } from "../mapas";
import { Mapa, Punto, Texto, enPantalla, viaje, type Camara } from "../piezas";

const CARACAS: Camara = { x: 1546, y: 1324, z: 0.75 };
const HABANA: Camara = { x: 60, y: 0, z: 0.75 };
const AMBAS: Camara = { x: 773, y: 662, z: 0.4 };

/** Primero Caracas, luego La Habana y al final las dos a la vez. */
export const Escena10: React.FC = () => {
  const f = useCurrentFrame();
  const hoy = frameDe(10, 36.13);
  const junta = frameDe(10, 37.68);
  const ida = viaje({ ...CARACAS, z: 0.7 + Math.min(f, 40) * 0.00125 }, HABANA, glide(f, [hoy - 14, hoy + 10]));
  const camara = viaje(ida, AMBAS, glide(f, [junta - 4, junta + 32]));
  const [cx, cy] = enPantalla(LUGARES.caracas, camara);
  const [hx, hy] = enPantalla(LUGARES.habana, camara);
  const vHoy = ramp(f, [hoy, hoy + 8]);
  return (
    <>
      <Mapa camara={camara} />
      <Punto en={[cx, cy]} color={COLOR.texto} r={18} />
      <Texto x={cx} y={cy - 110} size={84}>
        {TEXTO.enero}
      </Texto>
      <Texto x={cx} y={cy - 48} size={52} peso={600}>
        {TEXTO.caracas}
      </Texto>
      <g opacity={vHoy}>
        <Punto en={[hx, hy]} r={18} />
        <Texto x={hx} y={hy - 110} size={84}>
          {TEXTO.hoy}
        </Texto>
        <Texto x={hx} y={hy - 48} size={52} peso={600}>
          {TEXTO.habana}
        </Texto>
      </g>
    </>
  );
};

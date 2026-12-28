import { useCurrentFrame } from "remotion";
import { COLOR, TEXTO, frameDe } from "../../data/guion";
import { Calendario, Distinto, Icono } from "../iconos";
import { glide, solid } from "../kit/anim";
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
  const vHoy = solid(f, [hoy - 2, hoy + 12]);
  const vEnero = solid(f, [-2, 14]);
  return (
    <>
      <Mapa camara={camara} />
      <Punto en={[cx, cy]} color={COLOR.texto} r={18} />
      <g transform={`translate(${cx} ${cy - 175 - (1 - vEnero) * 900})`}>
        <Calendario mes={TEXTO.enero} color={COLOR.linea} />
      </g>
      <Texto x={cx} y={cy - 48} size={52} peso={600}>
        {TEXTO.caracas}
      </Texto>
      <g opacity={Math.min(1, vHoy * 2)}>
        <Punto en={[hx, hy]} r={18} />
        <g transform={`translate(${hx} ${hy - 175 - (1 - vHoy) * 900})`}>
          <Calendario mes={TEXTO.hoy} color={COLOR.acento} />
        </g>
        <Texto x={hx} y={hy - 48} size={52} peso={600}>
          {TEXTO.habana}
        </Texto>
      </g>
      <Icono x={540} y={745} desde={frameDe(10, 37.92)}>
        <Distinto tacha={frameDe(10, 38.64)} />
      </Icono>
    </>
  );
};

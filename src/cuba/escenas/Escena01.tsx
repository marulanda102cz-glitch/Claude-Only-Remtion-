import { useCurrentFrame } from "remotion";
import { COLOR, TEXTO } from "../../data/guion";
import { Icono, Luna } from "../iconos";
import { glide, solid } from "../kit/anim";
import { LUGARES } from "../mapas";
import { Mapa, Punto, Texto, enPantalla, viaje } from "../piezas";

/** Detrás de la portada: toda Cuba y un acercamiento hasta la zona del ataque. */
export const Escena01: React.FC = () => {
  const f = useCurrentFrame();
  const camara = viaje({ x: 279, y: 130, z: 0.86 }, { x: 6, y: 0, z: 4.6 }, glide(f, [50, 124]));
  const [x, y] = enPantalla(LUGARES.habana, camara);
  const mira = solid(f, [84, 106]);
  const lado = 320 - 130 * mira;
  return (
    <>
      <Mapa camara={camara} />
      {mira > 0 ? (
        <g transform={`translate(${x} ${y}) rotate(${(1 - mira) * 45})`} fill="none" stroke={COLOR.acento} strokeWidth={8} opacity={mira}>
          {[0, 90, 180, 270].map((g) => (
            <path key={g} transform={`rotate(${g})`} d={`M${-lado} ${-lado + 60}V${-lado}H${-lado + 60}`} />
          ))}
        </g>
      ) : null}
      <Punto en={[x, y]} r={20} />
      <Texto x={x} y={y - 48} size={60}>
        {TEXTO.habana}
      </Texto>
      <Texto y={380} size={128}>
        {TEXTO.fecha}
      </Texto>
      <Icono x={540} y={470} desde={66} escala={0.8}>
        <Luna />
      </Icono>
    </>
  );
};

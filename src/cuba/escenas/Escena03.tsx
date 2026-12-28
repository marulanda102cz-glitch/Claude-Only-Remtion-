import { useCurrentFrame } from "remotion";
import { COLOR } from "../../data/guion";
import { CX, Entra, Puerto, Punto, Texto, enPuerto } from "../piezas";
import { BLANCO } from "./Escena02";

/** El signo cae desde arriba y se queda quieto: es la pausa del video. */
export const Escena03: React.FC = () => {
  const zoom = 1.05 + useCurrentFrame() * 0.0005;
  return (
    <>
      <g opacity={0.6}>
        <Puerto zoom={zoom} />
      </g>
      <Punto en={enPuerto(BLANCO, zoom)} r={26} />
      <Entra desde={0} lado="arriba" dur={9}>
        <Texto x={CX} y={1000} size={700} peso={900} color={COLOR.acento}>
          ?
        </Texto>
      </Entra>
    </>
  );
};

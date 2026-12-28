import { useCurrentFrame } from "remotion";
import { ESCENAS, TEXTO } from "../../data/guion";
import { LUGARES } from "../mapas";
import { Mapa, Punto, Texto, enPantalla, viaje } from "../piezas";

/** Cuba a oscuras y el punto rojo en La Habana. El zoom ya va en marcha en el frame 0. */
export const Escena01: React.FC = () => {
  const f = useCurrentFrame();
  const camara = viaje({ x: 279, y: 130, z: 0.86 }, { x: 190, y: 90, z: 1.08 }, f / ESCENAS[0].dur);
  const [x, y] = enPantalla(LUGARES.habana, camara);
  return (
    <>
      <Mapa camara={camara} />
      <Punto en={[x, y]} r={20} />
      <Texto x={x} y={y - 52} size={56}>
        {TEXTO.habana}
      </Texto>
      <Texto y={380} size={140}>
        {TEXTO.fecha}
      </Texto>
    </>
  );
};

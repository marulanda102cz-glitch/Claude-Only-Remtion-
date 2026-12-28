import { useCurrentFrame } from "remotion";
import { ESCENAS, TEXTO } from "../../data/guion";
import { mix, ramp } from "../kit/anim";
import { Avion, Puerto, Texto } from "../piezas";

/** Zoom suave al puerto; el avión lo cruza una sola vez. */
export const Escena02: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, [20, 140], (t) => t);
  return (
    <>
      <Puerto zoom={mix(0.85, 1.15, f / ESCENAS[1].dur)} />
      <g transform={`translate(${mix(-220, 1300, p)} ${mix(1150, 330, p)}) rotate(62) scale(1.15)`}>
        <Avion />
      </g>
      <Texto y={330} size={64}>
        {TEXTO.puerto}
      </Texto>
      <Texto y={380} size={32} peso={600} opacity={0.7}>
        {TEXTO.esquema}
      </Texto>
    </>
  );
};

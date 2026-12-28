import { useCurrentFrame } from "remotion";
import { COLOR } from "../../data/guion";
import { solid } from "../kit/anim";
import { CX, CY, Puerto, Texto } from "../piezas";

/** El signo entra y se queda quieto: es la pausa del video. */
export const Escena03: React.FC = () => {
  const f = useCurrentFrame();
  const p = solid(f, [0, 14]);
  return (
    <>
      <g opacity={0.6}>
        <Puerto zoom={1.15 + f * 0.0005} />
      </g>
      <g transform={`translate(${CX} ${CY}) scale(${0.8 + 0.2 * p})`} opacity={p}>
        <Texto x={0} y={230} size={640} peso={900} color={COLOR.acento}>
          ?
        </Texto>
      </g>
    </>
  );
};

import { useCurrentFrame } from "remotion";
import { COLOR, TEXTO } from "../../data/guion";
import { ramp } from "../kit/anim";
import { CX, Texto } from "../piezas";

const Mitad: React.FC<{ y: number; quien: string; dice: string }> = ({ y, quien, dice }) => (
  <g transform={`translate(0 ${y})`}>
    <rect x={110} y={0} width={860} height={460} fill={COLOR.tierra} />
    <Texto y={170} size={52} peso={600}>
      {quien}
    </Texto>
    <Texto y={300} size={96}>
      {dice}
    </Texto>
  </g>
);

/** Dos mitades idénticas en tamaño, color y tiempo de entrada. */
export const Escena05: React.FC = () => {
  const p = ramp(useCurrentFrame(), [0, 10]);
  return (
    <>
      <g transform={`translate(${-(1 - p) * 60} 0)`} opacity={p}>
        <Mitad y={260} quien={TEXTO.versionWashington} dice={TEXTO.ataque} />
      </g>
      <g transform={`translate(${(1 - p) * 60} 0)`} opacity={p}>
        <Mitad y={760} quien={TEXTO.versionCuba} dice={TEXTO.agresion} />
      </g>
      <rect x={CX - 430 * p} y={738} width={860 * p} height={4} fill={COLOR.acento} />
    </>
  );
};

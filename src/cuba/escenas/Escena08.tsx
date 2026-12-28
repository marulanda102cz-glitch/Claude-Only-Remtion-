import { useCurrentFrame } from "remotion";
import { COLOR, ESCENAS, TEXTO } from "../../data/guion";
import { mix, ramp } from "../kit/anim";
import { CX, CY, Etiqueta, Texto } from "../piezas";

export const Escena08: React.FC = () => {
  const f = useCurrentFrame();
  const z = mix(1, 1.05, f / ESCENAS[7].dur);
  return (
    <>
      <g opacity={ramp(f, [0, 8])} transform={`translate(${CX} ${CY + 30}) scale(${z})`}>
        <rect x={-400} y={-270} width={800} height={540} fill={COLOR.tierra} />
        <rect x={-400} y={-270} width={12} height={540} fill={COLOR.acento} />
        {TEXTO.siResponde.map((t, i) => (
          <Texto key={t} x={-330} y={-15 + i * 145} size={122} ancla="start">
            {t}
          </Texto>
        ))}
      </g>
      <Etiqueta>{TEXTO.segunTrump}</Etiqueta>
    </>
  );
};

import { useCurrentFrame } from "remotion";
import { ESCENAS, TEXTO } from "../../data/guion";
import { CX, CY, Texto } from "../piezas";

/** Fondo vacío y sin música. */
export const Escena07: React.FC = () => {
  const z = 1 + (useCurrentFrame() / ESCENAS[6].dur) * 0.02;
  return (
    <g transform={`translate(${CX} ${CY}) scale(${z})`}>
      {TEXTO.sinCifra.map((t, i) => (
        <Texto key={t} x={0} y={i * 170} size={168}>
          {t}
        </Texto>
      ))}
    </g>
  );
};

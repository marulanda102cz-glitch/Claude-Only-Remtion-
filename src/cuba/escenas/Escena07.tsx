import { useCurrentFrame } from "remotion";
import { ESCENAS, TEXTO } from "../../data/guion";
import { Icono, Persona } from "../iconos";
import { CX, CY, Texto } from "../piezas";

/** Fondo vacío y sin música: personas solo en contorno, porque no hay cifra. */
export const Escena07: React.FC = () => {
  const z = 1 + (useCurrentFrame() / ESCENAS[6].dur) * 0.02;
  return (
    <>
      <g transform={`translate(${CX} ${CY}) scale(${z})`}>
        {TEXTO.sinCifra.map((t, i) => (
          <Texto key={t} x={0} y={i * 170} size={168}>
            {t}
          </Texto>
        ))}
      </g>
      {[-200, 0, 200].map((x, i) => (
        <Icono key={x} x={CX + x} y={480} desde={6 + i * 7} escala={1.15}>
          <Persona />
          <Texto x={0} y={64} size={64}>
            ?
          </Texto>
        </Icono>
      ))}
    </>
  );
};

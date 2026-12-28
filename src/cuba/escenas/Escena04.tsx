import { useCurrentFrame } from "remotion";
import { COLOR, ESCENAS, TEXTO, frameDe } from "../../data/guion";
import { mix } from "../kit/anim";
import { Astillero, CX, CY, Dron, Entra, Etiqueta, Texto } from "../piezas";

/** Borde punteado: es lo que él afirma, no algo comprobado. */
export const Escena04: React.FC = () => {
  const f = useCurrentFrame();
  const z = mix(1, 1.03, f / ESCENAS[3].dur);
  return (
    <>
      <Etiqueta>{TEXTO.segunTrump}</Etiqueta>
      <g transform={`translate(${CX} ${CY + 50}) scale(${z}) translate(${-CX} ${-CY - 50})`}>
        <rect x={130} y={400} width={820} height={800} fill="none" stroke={COLOR.linea} strokeWidth={4} strokeDasharray="18 14" />
        <Entra desde={frameDe(4, 10.64)}>
          <g transform={`translate(${CX} 720)`}>
            <Astillero />
          </g>
          <Texto y={805} size={56}>
            {TEXTO.astillero}
          </Texto>
        </Entra>
        <Entra desde={frameDe(4, 12.4)}>
          {[-230, 0, 230].map((x) => (
            <g key={x} transform={`translate(${CX + x} 990) scale(0.68)`}>
              <Dron />
            </g>
          ))}
          <Texto y={1145} size={56}>
            {TEXTO.drones}
          </Texto>
        </Entra>
      </g>
    </>
  );
};

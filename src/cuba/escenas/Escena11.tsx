import { useCurrentFrame } from "remotion";
import { COLOR, FUENTES, TEXTO, frameDe } from "../../data/guion";
import { ramp } from "../kit/anim";
import { CX, Entra, Texto } from "../piezas";

/** Fondo limpio y casi quieto, para que se lean la pregunta y las fuentes. */
export const Escena11: React.FC = () => {
  const p = ramp(useCurrentFrame(), [0, 9]);
  return (
    <>
      <g opacity={p}>
        {TEXTO.pregunta.map((t, i) => (
          <Texto key={t} y={530 + i * 140} size={128}>
            {t}
          </Texto>
        ))}
      </g>
      <Entra desde={frameDe(11, 42.96)}>
        <rect x={CX - 40} y={860} width={80} height={6} fill={COLOR.acento} />
        <Texto y={950} size={40} peso={600} opacity={0.8}>
          {TEXTO.fuentes}
        </Texto>
        <Texto y={1020} size={48}>
          {FUENTES.slice(0, 2).join("  ·  ")}
        </Texto>
        <Texto y={1086} size={48}>
          {FUENTES.slice(2).join("  ·  ")}
        </Texto>
      </Entra>
    </>
  );
};

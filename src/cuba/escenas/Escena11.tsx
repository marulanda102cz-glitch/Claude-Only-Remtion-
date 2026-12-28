import { useCurrentFrame } from "remotion";
import { COLOR, FUENTES, TEXTO, frameDe } from "../../data/guion";
import { Bomba, Dialogo, Globo, Icono } from "../iconos";
import { solid } from "../kit/anim";
import { CX, Entra, Texto } from "../piezas";

/** Fondo limpio y casi quieto, para que se lean la pregunta y las fuentes. */
export const Escena11: React.FC = () => {
  const p = solid(useCurrentFrame(), [-3, 12]);
  return (
    <>
      <Icono x={CX - 190} y={330} desde={frameDe(11, 41.76)} escala={1.3}>
        <Dialogo />
      </Icono>
      <Icono x={CX + 190} y={330} desde={frameDe(11, 42.96)} escala={1.25}>
        <Bomba color={COLOR.acento} />
      </Icono>
      {TEXTO.pregunta.map((t, i) => (
        <Texto key={t} x={CX + (i ? 1 : -1) * (1 - p) * 1000} y={530 + i * 140} size={128}>
          {t}
        </Texto>
      ))}
      <Icono x={CX} y={778} desde={frameDe(11, 43.92)} escala={0.95}>
        <Globo />
      </Icono>
      <Entra desde={frameDe(11, 42.96)} lado="abajo">
        <rect x={CX - 40} y={888} width={80} height={6} fill={COLOR.acento} />
        <Texto y={955} size={40} peso={600} opacity={0.8}>
          {TEXTO.fuentes}
        </Texto>
        <Texto y={1020} size={48}>
          {FUENTES.slice(0, 2).join("  ·  ")}
        </Texto>
        <Texto y={1088} size={48}>
          {FUENTES.slice(2, 4).join("  ·  ")}
        </Texto>
        <Texto y={1156} size={48}>
          {FUENTES[4]}
        </Texto>
      </Entra>
    </>
  );
};

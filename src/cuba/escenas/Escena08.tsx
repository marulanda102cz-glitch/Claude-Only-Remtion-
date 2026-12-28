import { useCurrentFrame } from "remotion";
import { COLOR, ESCENAS, TEXTO, frameDe } from "../../data/guion";
import { Alerta, Icono } from "../iconos";
import { mix, solid } from "../kit/anim";
import { CX, CY, Etiqueta, Texto } from "../piezas";

export const Escena08: React.FC = () => {
  const f = useCurrentFrame();
  const z = mix(1, 1.05, f / ESCENAS[7].dur);
  return (
    <>
      <g transform={`translate(${CX - (1 - solid(f, [0, 14])) * 1100} ${CY - 5}) scale(${z})`}>
        <rect x={-400} y={-270} width={800} height={540} fill={COLOR.tierra} />
        <rect x={-400} y={-270} width={12} height={540} fill={COLOR.acento} />
        {TEXTO.siResponde.map((t, i) => (
          <Texto key={t} x={-330} y={-15 + i * 145} size={122} ancla="start">
            {t}
          </Texto>
        ))}
        <g transform="translate(300 -165)">
          <Icono x={0} y={0} desde={frameDe(8, 25.44)} escala={1.15}>
            <Alerta />
          </Icono>
        </g>
      </g>
      {[50, 90, 140].map((alto, i) => (
        <rect
          key={alto}
          x={CX - 130 + i * 95}
          y={1230 - alto * solid(f, [frameDe(8, 28.16) + i * 8, frameDe(8, 28.16) + i * 8 + 10])}
          width={70}
          height={alto * solid(f, [frameDe(8, 28.16) + i * 8, frameDe(8, 28.16) + i * 8 + 10])}
          fill={i === 2 ? COLOR.acento : COLOR.texto}
        />
      ))}
      <Etiqueta>{TEXTO.segunTrump}</Etiqueta>
    </>
  );
};

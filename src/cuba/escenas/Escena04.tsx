import { useCurrentFrame } from "remotion";
import { COLOR, ESCENAS, TEXTO, frameDe } from "../../data/guion";
import { breathAt, mix } from "../kit/anim";
import { Barco, CX, CY, Dron, Entra, Etiqueta, Grua, Nave, Texto } from "../piezas";

/** Cada pieza entra por un lado distinto: así se arma el astillero y llegan los drones. */
export const Escena04: React.FC = () => {
  const f = useCurrentFrame();
  const z = mix(0.98, 1.02, f / ESCENAS[3].dur);
  const a = frameDe(4, 10.64);
  const d = frameDe(4, 12.04);
  const astillero = (pieza: React.ReactNode) => <g transform={`translate(${CX} 760) scale(1.28)`}>{pieza}</g>;
  return (
    <>
      <g transform={`translate(${CX} ${CY}) scale(${z}) translate(${-CX} ${-CY})`}>
        <Entra desde={a - 4} lado="izquierda">
          {astillero(<Nave />)}
        </Entra>
        <Entra desde={a} lado="arriba">
          {astillero(<Grua />)}
        </Entra>
        <Entra desde={a + 4} lado="derecha">
          {astillero(<Barco />)}
        </Entra>
        <Entra desde={a + 8} lado="abajo">
          <rect x={CX - 420} y={770} width={840} height={12} fill={COLOR.texto} />
          <Texto y={848} size={60}>
            {TEXTO.astillero}
          </Texto>
        </Entra>
        {(["izquierda", "abajo", "derecha"] as const).map((lado, i) => (
          <Entra key={lado} desde={d + i * 5} lado={lado}>
            <g transform={`translate(${CX + (i - 1) * 290} ${1010 + breathAt(f, i * 2) * 7}) scale(0.92)`}>
              <Dron />
            </g>
          </Entra>
        ))}
        <Entra desde={d + 14} lado="abajo">
          <Texto y={1190} size={60}>
            {TEXTO.drones}
          </Texto>
        </Entra>
      </g>
      <Etiqueta>{TEXTO.segunTrump}</Etiqueta>
    </>
  );
};

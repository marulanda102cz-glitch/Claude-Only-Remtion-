import { measureText } from "@remotion/layout-utils";
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import {
  Cierre,
  Clientes,
  Detalles,
  Mapa,
  Sistema,
  Enero,
  Vidrio,
  spinAt,
} from "./Escenas";
import { FLOOR, morph, type SceneId } from "./estados";
import { LOGO_CAP } from "../mjs-marca/formas";
import { EASE_OUT, bump, glide, ramp } from "../mjs-marca/kit/anim";
import { BG, FG, HEIGHT, WIDTH } from "../mjs-marca/kit/config";
import { FONT_BIG, FONT_SMALL } from "../mjs-marca/kit/fonts";
import { Subtitles, useFonts } from "../mjs-marca/kit/Subtitles";
import { M, SUBTITLES, T } from "./tiempos";

const Stage: React.FC<{ scene: SceneId; children: React.ReactNode }> = ({
  scene,
  children,
}) => {
  const x = morph.stageX(scene);
  if (Math.abs(x - morph.cameraX(useCurrentFrame())) > WIDTH + 100) return null;
  return <g transform={`translate(${x} 0)`}>{children}</g>;
};

/** El objeto protagonista: vive los 870 frames y nunca se desmonta. */
const Objeto: React.FC = () => {
  const frame = useCurrentFrame();
  const o = morph.objectAt(frame);
  // Rueda sin patinar: 330° son casi exactamente un cuadro de recorrido.
  const spin =
    frame < M.logo[0] ? spinAt(frame) + glide(frame, M.roll) * 330 : 0;
  const scale =
    o.scale *
    (1 + bump(frame, T.join[1] - 3, 14, 0.16) + bump(frame, 4, 14, 0.03));
  return (
    <g
      transform={`translate(${o.x} ${o.y}) rotate(${o.rotation + spin}) scale(${scale})`}
    >
      {o.parts.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={BG}
          stroke={BG}
          strokeWidth={18}
          strokeLinejoin="round"
        />
      ))}
      {o.parts.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={FG}
          stroke={o.edge > 0.5 ? BG : "none"}
          strokeWidth={o.edge}
          style={{ paintOrder: "stroke" }}
        />
      ))}
      <Detalles />
    </g>
  );
};

const Linea: React.FC<{
  text: string;
  at: number;
  y: number;
  font: string;
  max: number;
}> = ({ text, at, y, font, max }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, [at, at + 9], EASE_OUT);
  if (p <= 0) return null;
  const { width } = measureText({
    text,
    fontFamily: font,
    fontSize: 100,
    validateFontIsLoaded: true,
  });
  const size = Math.min(max, (840 / width) * 100);
  return (
    <>
      <clipPath id={`linea-${at}`}>
        <rect x={0} y={y - size * 1.15} width={WIDTH} height={size * 1.45} />
      </clipPath>
      <g clipPath={`url(#linea-${at})`}>
        <text
          x={WIDTH / 2}
          y={y + (1 - p) * size * 1.4}
          textAnchor="middle"
          fontFamily={font}
          fontSize={size}
          fill={FG}
        >
          {text}
        </text>
      </g>
    </>
  );
};

export const MJSGimnasios: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {ready ? (
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <g transform={`translate(${-morph.cameraX(frame)} 0)`}>
            <Stage scene="enero">
              <Enero />
            </Stage>
            <Stage scene="mapa">
              <Mapa />
            </Stage>
            <Stage scene="clientes">
              <Clientes />
            </Stage>
            <Stage scene="sistema">
              <Sistema />
            </Stage>
            <Objeto />
            <Stage scene="clientes">
              <Vidrio />
            </Stage>
            <Stage scene="cierre">
              <Cierre top={FLOOR - LOGO_CAP} />
            </Stage>
          </g>
          <Subtitles items={SUBTITLES} />
          <Linea
            text="QUE LLEGUEN Y SE QUEDEN."
            at={T.tagline}
            y={1434}
            font={FONT_BIG}
            max={100}
          />
          <Linea
            text="Marketing, inteligencia y sistemas para gimnasios"
            at={T.services}
            y={1518}
            font={FONT_SMALL}
            max={46}
          />
        </svg>
      ) : null}
      <Audio src={staticFile("mjs-gimnasios/voz.mp3")} volume={0.9} />
      <Audio src={staticFile("mjs-gimnasios/musica.mp3")} volume={0.26} />
      <Audio src={staticFile("mjs-gimnasios/efectos.mp3")} volume={0.4} />
    </AbsoluteFill>
  );
};

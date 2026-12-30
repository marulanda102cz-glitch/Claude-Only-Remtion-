import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Detalles } from "./Detalles";
import { Gimnasio, Lupa, Recepcion, SalaBici, Vuelta } from "./escenas/Escenas";
import { morph } from "./estados";
import { BG, HEIGHT, WIDTH } from "./kit/config";
import { MorphLayer, Stage, World } from "./kit/MorphLayer";
import { Subtitles, useFonts } from "./kit/Subtitles";
import { SUBTITLES } from "./tiempos";

/** Promo vertical para gimnasios: socios que dejan de ir y nadie lo nota. */
export const SociosPromo: React.FC = () => {
  const ready = useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {ready ? (
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <World morph={morph}>
            <Stage morph={morph} scene="gimnasio">
              <Gimnasio />
            </Stage>
            <Stage morph={morph} scene="bici">
              <SalaBici />
            </Stage>
            <Stage morph={morph} scene="recepcion">
              <Recepcion />
            </Stage>
            <MorphLayer morph={morph}>
              <Detalles />
            </MorphLayer>
            <Stage morph={morph} scene="lista">
              <Lupa />
            </Stage>
            <Stage morph={morph} scene="vuelta">
              <Vuelta />
            </Stage>
          </World>
          <Subtitles items={SUBTITLES} />
        </svg>
      ) : null}
      <Audio src={staticFile("socios/voz.mp3")} volume={0.9} />
      <Audio src={staticFile("socios/efectos.mp3")} volume={0.55} />
    </AbsoluteFill>
  );
};

import { Audio } from "@remotion/media";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useDelayRender, type CalculateMetadataFunction } from "remotion";
import { MorphObject } from "./MorphObject";
import { Subtitles } from "./Subtitles";
import { Scene1 } from "./scenes/Scene1";
import { Scene2 } from "./scenes/Scene2";
import { Scene3 } from "./scenes/Scene3";
import { Scene4 } from "./scenes/Scene4";
import { RouteLight, Scene5 } from "./scenes/Scene5";
import { Scene6 } from "./scenes/Scene6";
import { Scene7 } from "./scenes/Scene7";
import { RED, fontsReady } from "./theme";
import { HEIGHT, WIDTH, type SceneId } from "./timing";
import { cameraX, stageX } from "./world";

export type MSJPromoProps = { hasVoice: boolean };

/** Usa public/voz.mp3 si existe; si no, el video sale sin voz. */
export const calculateMSJMetadata: CalculateMetadataFunction<MSJPromoProps> = async ({ abortSignal }) => {
  const res = await fetch(staticFile("voz.mp3"), { method: "HEAD", signal: abortSignal }).catch(() => null);
  const type = res?.headers.get("content-type") ?? "";
  return { props: { hasVoice: Boolean(res?.ok && type.includes("audio")) } };
};

/** Pone una escena en su lugar del mundo y solo la dibuja si está en cuadro. */
const Stage: React.FC<{ scene: SceneId; children: React.ReactNode }> = ({ scene, children }) => {
  const x = stageX(scene);
  if (Math.abs(x - cameraX(useCurrentFrame())) > WIDTH + 100) return null;
  return <g transform={`translate(${x} 0)`}>{children}</g>;
};

export const MSJPromo: React.FC<MSJPromoProps> = ({ hasVoice }) => {
  const frame = useCurrentFrame();
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Cargando Anton e Inter"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fontsReady
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle, continueRender, cancelRender]);

  return (
    <AbsoluteFill style={{ backgroundColor: RED }}>
      {ready ? (
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <g transform={`translate(${-cameraX(frame)} 0)`}>
            <Stage scene="s1">
              <Scene1 />
            </Stage>
            <Stage scene="s2">
              <Scene2 />
            </Stage>
            <Stage scene="s3">
              <Scene3 />
            </Stage>
            <Stage scene="s4">
              <Scene4 />
            </Stage>
            <Stage scene="s5">
              <Scene5 />
            </Stage>
            <Stage scene="s6">
              <Scene6 />
            </Stage>
            {/* Siempre montado y por encima de las escenas. */}
            <MorphObject />
            {/* La luz corre sobre la ruta y Julián se sienta en la silla: van delante. */}
            <Stage scene="s5">
              <RouteLight />
            </Stage>
            <Stage scene="s7">
              <Scene7 />
            </Stage>
          </g>
          <Subtitles />
        </svg>
      ) : null}
      {hasVoice ? <Audio src={staticFile("voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

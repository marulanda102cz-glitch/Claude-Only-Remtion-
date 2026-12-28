import { Audio } from "@remotion/media";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useDelayRender, type CalculateMetadataFunction } from "remotion";
import { MorphObject } from "./MorphObject";
import { Subtitles } from "./Subtitles";
import { JulianSeat } from "./scenes/JulianSeat";
import { Scene1 } from "./scenes/Scene1";
import { Scene2, floorExit } from "./scenes/Scene2";
import { Scene3 } from "./scenes/Scene3";
import { Scene4 } from "./scenes/Scene4";
import { Scene5 } from "./scenes/Scene5";
import { Scene6 } from "./scenes/Scene6";
import { Scene7 } from "./scenes/Scene7";
import { BLACK, fontsReady } from "./theme";
import { HEIGHT, S2, WIDTH } from "./timing";

export type MSJPromoProps = { hasVoice: boolean };

/** Usa public/voz.mp3 si existe; si no, el video sale sin voz. */
export const calculateMSJMetadata: CalculateMetadataFunction<MSJPromoProps> = async ({ abortSignal }) => {
  const res = await fetch(staticFile("voz.mp3"), { method: "HEAD", signal: abortSignal }).catch(() => null);
  const type = res?.headers.get("content-type") ?? "";
  return { props: { hasVoice: Boolean(res?.ok && type.includes("audio")) } };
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
    <AbsoluteFill style={{ backgroundColor: BLACK }}>
      {ready ? (
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          {frame <= S2.floorOut[1] ? (
            <g transform={`translate(0 ${floorExit(frame)})`}>
              <JulianSeat />
              <Scene2 />
            </g>
          ) : null}
          <Scene1 />
          <Scene3 />
          <Scene4 />
          <Scene6 />
          {/* Siempre montado y por encima de las escenas. */}
          <MorphObject />
          {/* La luz corre sobre la ruta y Julián se sienta en la silla: van delante. */}
          <Scene5 />
          <Scene7 />
          <Subtitles />
        </svg>
      ) : null}
      {hasVoice ? <Audio src={staticFile("voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};

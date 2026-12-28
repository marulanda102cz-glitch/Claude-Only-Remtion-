import { Audio } from "@remotion/media";
import React, { useId } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Bucket } from "./Bucket";
import { Lens } from "./Lens";
import { Owner, PourStream } from "./Owner";
import { Subtitles, useFonts } from "./kit/Subtitles";
import { glide, mix } from "./kit/anim";
import { BG, HEIGHT, WIDTH } from "./kit/config";
import { NEGRO, ROJO, SUBTITLES, T } from "./timing";
import { cameraTransform } from "./world";

export type BaldeProps = { voz: boolean; ambiente: boolean };

const World: React.FC = () => (
  <>
    <Owner layer="back" />
    <Bucket />
    <PourStream />
    <Owner layer="front" />
  </>
);

const Scene: React.FC<{ fondo: string }> = ({ fondo }) => {
  const frame = useCurrentFrame();
  return (
    <g style={{ "--fondo": fondo } as React.CSSProperties}>
      <rect width={WIDTH} height={HEIGHT} fill={BG} />
      <g transform={cameraTransform(frame)}>
        <World />
        <Lens>
          <World />
        </Lens>
      </g>
    </g>
  );
};

/** El rojo de MJS sube como el agua y se queda de fondo. */
const Flood: React.FC = () => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const p = glide(frame, T.flood);
  if (p <= 0) return null;
  const y = mix(HEIGHT + 60, -60, p);
  const wave = Array.from(
    { length: 31 },
    (_, i) =>
      `${(i / 30) * WIDTH} ${y + Math.sin(i * 0.42 + frame * 0.3) * 26}`,
  );
  return (
    <>
      <clipPath id={id}>
        <path d={`M ${wave.join(" L ")} V ${HEIGHT + 10} H 0 Z`} />
      </clipPath>
      {/* La opacidad obliga a recortar la escena entera de una vez: si no, queda una línea en el borde. */}
      <g clipPath={`url(#${id})`} opacity={0.999}>
        <Scene fondo={ROJO} />
      </g>
    </>
  );
};

export const Balde: React.FC<BaldeProps> = ({ voz, ambiente }) => {
  const frame = useCurrentFrame();
  const ready = useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: NEGRO }}>
      {ready ? (
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          {frame < T.flood[1] ? <Scene fondo={NEGRO} /> : null}
          <Flood />
          <Subtitles items={SUBTITLES} />
        </svg>
      ) : null}
      {voz ? <Audio src={staticFile("balde/voz.mp3")} volume={0.88} /> : null}
      {ambiente ? (
        <Audio src={staticFile("balde/ambiente.mp3")} volume={voz ? 0.38 : 1} />
      ) : null}
    </AbsoluteFill>
  );
};

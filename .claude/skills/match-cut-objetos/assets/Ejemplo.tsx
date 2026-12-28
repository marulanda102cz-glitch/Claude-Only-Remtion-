/** Ejemplo mínimo: mesa → calendario (otra escena) → sello (cámara quieta). */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE_IN, popIn, ramp } from "./kit/anim";
import { BG, FG, HEIGHT, WIDTH } from "./kit/config";
import { MorphLayer, Stage, World } from "./kit/MorphLayer";
import { createMorph } from "./kit/morph";
import { roundedRect, stampShape } from "./kit/shapes";

export const morph = createMorph(
  ["mesa", "calendario"],
  [
    { id: "tablero", scene: "mesa", parts: [roundedRect(500, 40, 12)], x: 600, y: 1012, window: [0, 0] },
    { id: "hoja", scene: "calendario", parts: [roundedRect(430, 470, 22)], x: 540, y: 880, window: [40, 62] },
    {
      id: "sello",
      scene: "calendario",
      parts: [stampShape(222, 24, 22)],
      x: 540,
      y: 885,
      rotation: -10,
      window: [90, 108],
    },
  ],
);

/** Los detalles salen ANTES de que el contorno cambie y entran cuando ya llegó. */
const Detalles: React.FC = () => {
  const frame = useCurrentFrame();
  const hoja = popIn(frame, 61, 7) * (1 - ramp(frame, [83, 90], EASE_IN));
  return hoja > 0 ? <rect x={-180} y={-140} width={360 * hoja} height={10} fill={BG} /> : null;
};

export const Ejemplo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <World morph={morph}>
        <Stage morph={morph} scene="mesa">
          <rect x={585} y={1036} width={30} height={364} fill={FG} />
        </Stage>
        <Stage morph={morph} scene="calendario">
          <rect x={120} y={1500} width={840} height={16} fill={FG} />
        </Stage>
        <MorphLayer morph={morph}>
          <Detalles />
        </MorphLayer>
      </World>
    </svg>
  </AbsoluteFill>
);

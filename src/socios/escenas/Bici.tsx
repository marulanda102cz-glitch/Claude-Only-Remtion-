import React from "react";
import { breathAt, mix } from "../kit/anim";
import { BG, FG } from "../kit/config";
import type { Pose } from "../kit/Person";
import { Silhouette } from "../kit/rig";
import { Sofia, enTorso } from "../personajes/Sofia";

const EJE = { x: 66, y: -168 };
const MANIVELA = 58;
const CADERA = 452;
const MANOS = { x: 218, y: -128 };

const pedal = (a: number) => ({
  x: EJE.x + Math.cos(a) * MANIVELA,
  y: EJE.y + Math.sin(a) * MANIVELA,
});

/** Bicicleta estática con Sofía encima. Origen: el piso, bajo el sillín. `vacia` va de 0 a 1. */
export const Bici: React.FC<{
  x: number;
  piso: number;
  escala: number;
  frame: number;
  angulo: number;
  vacia: number;
}> = ({ x, piso, escala, frame, angulo, vacia }) => {
  const lean = 19 + breathAt(frame) * 0.8;
  const cerca = pedal(angulo);
  const lejos = pedal(angulo + Math.PI);
  const mano = enTorso(MANOS, lean);
  const pose: Pose = {
    hipY: CADERA,
    lean,
    headTilt: mix(-10, 6, vacia) + breathAt(frame) * 1.2,
    near: mano,
    far: { x: mano.x + 8, y: mano.y - 4 },
    nearFoot: { x: cerca.x - 14, y: cerca.y - 24 },
    farFoot: { x: lejos.x - 14, y: lejos.y - 24 },
    breath: breathAt(frame),
  };
  return (
    <g transform={`translate(${x} ${piso}) scale(${escala})`}>
      <g
        fill={FG}
        stroke={BG}
        strokeWidth={9}
        strokeLinejoin="round"
        style={{ paintOrder: "stroke" }}
      >
        <path d="M -120 -22 L -44 -22 L -44 0 L -120 0 Z M 236 -22 L 330 -22 L 330 0 L 236 0 Z" />
        <path d="M -92 -14 L 286 -14 L 286 -40 L -92 -40 Z" />
        <path d="M -30 -400 L 2 -400 L 34 -168 L 8 -30 L -28 -30 L -2 -168 Z" />
        <path d="M 232 -560 L 262 -566 L 306 -36 L 272 -36 Z" />
        <path d="M -78 -424 L 62 -424 C 74 -408 60 -396 40 -396 L -58 -392 C -84 -394 -92 -412 -78 -424 Z" />
        <path d="M 196 -580 L 326 -612 L 334 -582 L 202 -550 Z" />
      </g>
      <Silhouette
        outline={10 / escala}
        cut={vacia > 0 ? { axis: "y", at: -900 + vacia * 930 } : undefined}
      >
        <Sofia pose={pose} cola={Math.sin(angulo * 2) * 7 * (1 - vacia)} />
      </Silhouette>
      <g transform="translate(206 -150)">
        <circle r={104} fill={FG} stroke={BG} strokeWidth={9} />
        <circle r={74} fill="none" stroke={BG} strokeWidth={9} />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            transform={`rotate(${(angulo * 180) / Math.PI + i * 60})`}
            d="M -74 0 L 74 0"
            stroke={BG}
            strokeWidth={9}
          />
        ))}
      </g>
    </g>
  );
};

import { interpolatePath } from "@remotion/paths";
import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { mix, solid } from "./anim";
import { MORPH_STATES } from "./morphStates";
import { ObjectDetails } from "./ObjectDetails";

/** Estado interpolado del objeto en un frame. */
export const objectAt = (frame: number) => {
  let i = 0;
  while (i + 1 < MORPH_STATES.length && frame >= MORPH_STATES[i + 1].window[0]) i++;
  const to = MORPH_STATES[i];
  if (i === 0) return { ...to, d: to.path };
  const from = MORPH_STATES[i - 1];
  const p = solid(frame, to.window);
  const shape = Math.min(1, p);
  return {
    ...to,
    // El rebote mínimo vive en posición y escala; el contorno nunca se pasa.
    d: shape >= 1 ? to.path : interpolatePath(shape, from.path, to.path),
    x: mix(from.x, to.x, p),
    y: mix(from.y, to.y, p),
    scale: mix(from.scale, to.scale, p),
    rotation: mix(from.rotation, to.rotation, p),
    color: from.color === to.color ? to.color : interpolateColors(shape, [0, 1], [from.color, to.color]),
  };
};

/** Capa que vive los 1350 frames por encima de las escenas. Nunca se desmonta. */
export const MorphObject: React.FC = () => {
  const frame = useCurrentFrame();
  const o = objectAt(frame);
  return (
    <g transform={`translate(${o.x} ${o.y}) rotate(${o.rotation}) scale(${o.scale})`}>
      <path d={o.d} fill={o.color} />
      <ObjectDetails frame={frame} />
    </g>
  );
};

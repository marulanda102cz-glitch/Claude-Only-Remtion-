import React from "react";
import { useCurrentFrame } from "remotion";
import { Julian } from "../characters/Julian";
import { breathAt, seated } from "../characters/Person";
import { Silhouette } from "../characters/rig";
import { Chair } from "../props/Chair";
import { S1 } from "../timing";

/** Cuchara en la mano. No hereda la rotación del brazo; se inclina con `tilt`. */
const Spoon: React.FC<{ tilt: number }> = ({ tilt }) => (
  <g transform={`rotate(${tilt})`}>
    <path d="M -6 0 L 6 0 L 7 -58 C 22 -66 20 -104 0 -106 C -20 -104 -22 -66 -7 -58 Z" />
  </g>
);

/** Julián en su silla. `gone` va de 0 (está) a 1 (solo queda su contorno). */
export const JulianSeat: React.FC<{ x: number; floor: number; scale: number; gone: number }> = ({
  x,
  floor,
  scale,
  gone,
}) => {
  const frame = useCurrentFrame();

  // Del plato a la boca y de vuelta. En el frame 0 la cuchara ya va subiendo.
  // Al irse deja de comer: queda solo su contorno, quieto y respirando.
  const lift = (1 - Math.cos(((Math.min(frame, S1.leave[0]) + 9) / 38) * 2 * Math.PI)) / 2;
  const p = Math.min(1, lift * 1.12);
  const pose = {
    ...seated(frame),
    lean: 5 + (1 - p) * 5 + breathAt(frame) * 0.6,
    headTilt: 3 + (1 - p) * 9 - p * 2,
    near: { x: 196 - p * 92, y: -206 - p * 54 },
    far: { x: 168, y: -172 },
    nearHandItem: <Spoon tilt={98 - p * 168} />,
  };

  return (
    <g transform={`translate(${x} ${floor}) scale(${scale})`}>
      <Chair />
      <Silhouette outline={10 / scale} cut={gone > 0 ? { axis: "y", at: -700 + gone * 730 } : undefined}>
        <Julian pose={pose} />
      </Silhouette>
    </g>
  );
};

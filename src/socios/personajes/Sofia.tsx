import React from "react";
import { Person, type Pose } from "../kit/Person";
import { Ink, Piece, type Point } from "../kit/rig";

/** La socia: cola de caballo alta y grande, y vincha. `cola` la balancea, en grados. */
export const Sofia: React.FC<{ pose: Pose; cola?: number }> = ({
  pose,
  cola = 0,
}) => (
  <Person
    pose={pose}
    build={0.88}
    hat={
      <>
        <g transform={`translate(-34 -50) rotate(${cola})`}>
          <Piece>
            <path d="M 6 -18 C -34 -58 -96 -44 -104 14 C -110 58 -92 92 -112 122 C -66 118 -46 84 -46 48 C -46 22 -30 14 4 20 Z" />
          </Piece>
        </g>
        <Ink d="M -46 -30 C -18 -46 22 -48 50 -34" w={9} />
      </>
    }
  />
);

/** Pasa un punto medido desde la cadera, sin girar, a las coordenadas del torso inclinado. */
export const enTorso = ({ x, y }: Point, lean: number): Point => {
  const a = (-lean * Math.PI) / 180;
  return {
    x: x * Math.cos(a) - y * Math.sin(a),
    y: x * Math.sin(a) + y * Math.cos(a),
  };
};

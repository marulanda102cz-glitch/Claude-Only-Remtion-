import React from "react";
import { BG, FG } from "../kit/config";
import { Person, type Pose } from "../kit/Person";
import { Piece } from "../kit/rig";

/** El encargado: ancho de espalda, pelo plano y barba. Lleva una tabla de apuntes. */
export const Encargado: React.FC<{ pose: Pose }> = ({ pose }) => (
  <Person
    pose={{
      ...pose,
      nearHandItem: (
        <g transform="rotate(-24)">
          <rect
            x={-10}
            y={-104}
            width={26}
            height={150}
            rx={6}
            fill={FG}
            stroke={BG}
            strokeWidth={9}
          />
        </g>
      ),
    }}
    build={1.24}
    hat={
      <>
        <Piece>
          <path d="M -62 14 L -63 -46 C -62 -84 -34 -94 8 -92 C 34 -92 56 -92 66 -78 C 68 -62 60 -52 46 -50 L 6 -46 L -6 -18 L -16 14 Z" />
        </Piece>
        <Piece>
          <path d="M -8 26 C 14 40 36 30 58 24 C 64 60 48 92 18 88 C -8 84 -16 54 -8 26 Z" />
        </Piece>
      </>
    }
  />
);

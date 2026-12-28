import React from "react";
import { Person, type Pose } from "../kit/Person";
import { Ink, Piece } from "../kit/rig";

/** Ejemplo de personaje sobre Person. Cliente: gorra con visera, morral a la espalda y cuerpo delgado. */
export const ClienteGorra: React.FC<{ pose: Pose }> = ({ pose }) => (
  <Person
    pose={pose}
    build={0.86}
    strap
    back={
      <>
        <Piece>
          <path d="M -34 -262 C -98 -268 -128 -228 -128 -170 L -128 -66 C -128 -40 -112 -28 -90 -28 L -34 -28 Z" />
          <path d="M -86 -258 C -92 -292 -56 -294 -54 -262 L -64 -258 C -66 -276 -78 -276 -76 -256 Z" />
        </Piece>
        <Ink d="M -124 -140 L -48 -140 M -94 -140 L -94 -116" />
      </>
    }
    hat={
      <Piece>
        <path d="M -62 -14 C -64 -62 -34 -88 4 -88 C 40 -88 62 -62 64 -24 L 112 -14 C 124 -10 122 4 110 4 L 40 0 L -58 0 C -62 -4 -62 -8 -62 -14 Z" />
      </Piece>
    }
  />
);

import React from "react";
import { BLACK, WHITE } from "../theme";

/** Silla de perfil. Mismo origen que el personaje sentado: el piso, bajo su cadera. */
export const Chair: React.FC = () => (
  <g fill={WHITE} stroke={BLACK} strokeWidth={8} style={{ paintOrder: "stroke" }} strokeLinejoin="round">
    <path d="M -160 -470 L -132 -470 L -118 -160 L -146 -160 Z" />
    <path d="M -146 -182 L 92 -182 L 92 -152 L -146 -152 Z" />
    <path d="M -140 -154 L -114 -154 L -130 0 L -154 0 Z" />
    <path d="M 60 -154 L 86 -154 L 98 0 L 74 0 Z" />
  </g>
);

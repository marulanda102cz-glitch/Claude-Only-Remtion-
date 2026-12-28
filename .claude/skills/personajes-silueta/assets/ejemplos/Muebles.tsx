import React from "react";
import { BG, FG } from "../kit/config";

/** Silla de perfil. Mismo origen que el personaje sentado: el piso, bajo su cadera. */
export const Silla: React.FC = () => (
  <g fill={FG} stroke={BG} strokeWidth={8} style={{ paintOrder: "stroke" }} strokeLinejoin="round">
    <path d="M -160 -470 L -132 -470 L -118 -160 L -146 -160 Z" />
    <path d="M -146 -182 L 92 -182 L 92 -152 L -146 -152 Z" />
    <path d="M -140 -154 L -114 -154 L -130 0 L -154 0 Z" />
    <path d="M 60 -154 L 86 -154 L 98 0 L 74 0 Z" />
  </g>
);

/** Altura del tablero y centro de la mesa respecto a la silla. */
export const ALTO_MESA = -364;

/** Mesa de perfil frente a quien está sentado. Mismo origen que la silla. */
export const Mesa: React.FC = () => (
  <g fill={FG} stroke={BG} strokeWidth={8} style={{ paintOrder: "stroke" }}>
    <path d="M 317 -334 L 347 -334 L 353 -23 L 425 -9 L 425 0 L 239 0 L 239 -9 L 311 -23 Z" />
    <rect x={109} y={ALTO_MESA} width={446} height={36} rx={11} />
  </g>
);

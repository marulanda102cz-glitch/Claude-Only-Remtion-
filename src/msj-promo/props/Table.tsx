import React from "react";
import { BLACK, WHITE } from "../theme";

/** Altura del tablero y centro de la mesa respecto a la silla, como en la escena 1. */
export const TABLE_TOP = -364;

/** Mesa de perfil frente a quien está sentado. Mismo origen que la silla. */
export const Table: React.FC = () => (
  <g fill={WHITE} stroke={BLACK} strokeWidth={8} style={{ paintOrder: "stroke" }}>
    <path d="M 317 -334 L 347 -334 L 353 -23 L 425 -9 L 425 0 L 239 0 L 239 -9 L 311 -23 Z" />
    <rect x={109} y={TABLE_TOP} width={446} height={36} rx={11} />
  </g>
);

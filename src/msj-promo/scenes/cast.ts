import { mix, solid } from "../anim";
import { MORPH } from "../timing";

/**
 * Julián y su silla pasan de la escena 1 a la 2 sin salir de cuadro: la cámara
 * se aleja mientras el tablero se vuelve calendario.
 */
export const FLOOR_1 = 1400;
export const FLOOR_2 = 1610;
export const SCALE_1 = 1.12;
export const SCALE_2 = 0.59;

export const julianSpot = (frame: number) => {
  const p = solid(frame, MORPH.tableToSheet);
  return { x: mix(268, 132, p), floor: mix(FLOOR_1, FLOOR_2, p), scale: mix(SCALE_1, SCALE_2, p) };
};

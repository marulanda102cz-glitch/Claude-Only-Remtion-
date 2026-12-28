import { Easing } from "remotion";
import { ramp } from "./anim";
import { MORPH, type SceneId } from "./timing";

/** Ancho de cada escena en el mundo: un cuadro y un poco de aire. */
const STAGE = 1190;

/** Lugar de cada escena, de izquierda a derecha. Las 4 a 7 se separan en la Fase 2. */
const SLOT: Record<SceneId, number> = { s1: 0, s2: 1, s3: 2, s4: 2, s5: 2, s6: 2, s7: 2 };

export const stageX = (scene: SceneId) => SLOT[scene] * STAGE;

/** Avance del objeto entre escenas: arranca y frena suave, sin tirones. */
export const glide = (frame: number, window: readonly [number, number]) =>
  ramp(frame, window, Easing.inOut(Easing.sin));

/**
 * La cámara sale 3 frames después que el objeto y frena 1 después: así lo sigue sin
 * que llegue nunca al borde del cuadro.
 */
const LEAVE = 3;
const SETTLE = 1;
const MOVES = [
  { from: "s1", to: "s2", window: MORPH.tableToSheet },
  { from: "s2", to: "s3", window: MORPH.sheetToScreen },
] as const;

export const cameraX = (frame: number) =>
  MOVES.reduce((x, { from, to, window: [a, b] }) => {
    return x + (stageX(to) - stageX(from)) * glide(frame, [a + LEAVE, b + SETTLE]);
  }, 0);

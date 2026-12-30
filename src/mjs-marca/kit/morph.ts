import { interpolatePath } from "@remotion/paths";
import { type Range, glide, mix, solid } from "./anim";
import { WIDTH } from "./config";

export type MorphState<S extends string = string> = {
  id: string;
  /** Escena a la que pertenece. `x` va respecto al borde izquierdo de esa escena. */
  scene: S;
  /** Contornos alrededor de 0,0, hechos con shapes.ts. Casi siempre uno solo. */
  parts: string[];
  /** Cómo se parte el objeto anterior para llegar a estas piezas, si no es una a una. */
  from?: string[];
  /** Piezas que se doblan (ver `bend`) en vez de ir punto a punto, por índice. */
  bends?: Record<number, (p: number) => string>;
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  /** Cuánto sube a mitad de camino, para no taparle la cara a nadie. */
  lift?: number;
  /** Ventana en la que el estado anterior se convierte en este. El primero usa [0, 0]. */
  window: Range;
};

/** La cámara sale 3 frames después que el objeto y frena 1 después que él. */
const LEAVE = 3;
const SETTLE = 1;

/**
 * Une objeto y cámara: si un estado cambia de escena, el objeto viaja hacia ella
 * mientras se transforma y la cámara lo sigue. `scenes` va de izquierda a derecha.
 */
export const createMorph = <S extends string>(
  scenes: readonly S[],
  states: MorphState<S>[],
  stage: number = WIDTH + 110,
) => {
  const stageX = (scene: S) => scenes.indexOf(scene) * stage;

  const objectAt = (frame: number) => {
    let i = 0;
    while (i + 1 < states.length && frame >= states[i + 1].window[0]) i++;
    const to = states[i];
    const from = states[Math.max(0, i - 1)];
    const travels = from.scene !== to.scene;
    // Si cambia de escena, avanza y se transforma a la vez, con el mismo ritmo.
    const p =
      i === 0 ? 1 : travels ? glide(frame, to.window) : solid(frame, to.window);
    // El rebote mínimo vive en posición y escala; el contorno nunca se pasa.
    const shape = Math.min(1, p);
    const start = to.from ?? from.parts;
    return {
      id: to.id,
      parts:
        shape <= 0
          ? from.parts
          : to.parts.map((d, k) =>
              shape >= 1 || start[k] === d
                ? d
                : (to.bends?.[k]?.(shape) ??
                  interpolatePath(shape, start[k], d)),
            ),
      /** Borde temporal entre piezas mientras se doblan. */
      edge: to.bends ? Math.sin(shape * Math.PI) * 22 : 0,
      x: mix(stageX(from.scene) + from.x, stageX(to.scene) + to.x, p),
      y: mix(from.y, to.y, p) - (to.lift ?? 0) * Math.sin(shape * Math.PI),
      scale: mix(from.scale ?? 1, to.scale ?? 1, p),
      rotation: mix(from.rotation ?? 0, to.rotation ?? 0, p),
    };
  };

  const cameraX = (frame: number) =>
    states.reduce((x, to, i) => {
      const from = states[i - 1];
      if (!from || from.scene === to.scene) return x;
      const [a, b] = to.window;
      return (
        x +
        (stageX(to.scene) - stageX(from.scene)) *
          glide(frame, [a + LEAVE, b + SETTLE])
      );
    }, stageX(states[0].scene));

  return { scenes, states, stageX, objectAt, cameraX };
};

/** Lo que necesitan los componentes, sin importar los nombres de las escenas. */
export type Morph<S extends string = string> = {
  stageX: (scene: S) => number;
  objectAt: ReturnType<typeof createMorph>["objectAt"];
  cameraX: (frame: number) => number;
};

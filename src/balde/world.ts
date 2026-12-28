import { glide, mix } from "./kit/anim";
import { T } from "./timing";

/** El piso es y = 0; hacia arriba es negativo. */
export const BUCKET = { x: 550, top: 236, bottom: 172, h: 430 } as const;

/** Mitad del ancho del balde a una altura dada. */
export const halfAt = (y: number) =>
  mix(BUCKET.bottom, BUCKET.top, -y / BUCKET.h);

export const HOLE = { x: BUCKET.x + halfAt(-138), y: -138, r: 26 } as const;

/** Con el hueco abierto el agua nunca pasa de aquí. */
export const LEVEL_LOW = -168;
const LEVEL_FULL = -392;

/** Cuánto se está echando ahora mismo, de 0 a 1. */
export const pouring = (frame: number) =>
  Math.max(
    0,
    ...T.pours.map(([a, b]) =>
      Math.min(glide(frame, [a, a + 5]), 1 - glide(frame, [b - 4, b + 1])),
    ),
  );

export const level = (frame: number) => {
  // Con cada jarra amaga con subir y vuelve al mismo lugar.
  const nudge = pouring(frame) * 5;
  const drop = glide(frame, T.dry) * 6;
  return mix(LEVEL_LOW - nudge + drop, LEVEL_FULL, glide(frame, T.rise));
};

/** Fuerza de la fuga: chorro completo, y goteo cuando ya nadie echa agua. */
export const leak = (frame: number) => 1 - glide(frame, T.dry);

type View = { x: number; y: number; z: number; sy: number };
const HOOK: View = { x: 775, y: -150, z: 1.85, sy: 1225 };
const WIDE: View = { x: 540, y: -400, z: 1, sy: 1080 };
const CLOSE: View = { x: 800, y: -190, z: 1.5, sy: 1220 };
const END: View = { x: 618, y: -300, z: 1.14, sy: 1175 };

const blend = (a: View, b: View, p: number): View => ({
  x: mix(a.x, b.x, p),
  y: mix(a.y, b.y, p),
  z: mix(a.z, b.z, p),
  sy: mix(a.sy, b.sy, p),
});

export const cameraTransform = (frame: number) => {
  // En el gancho la cámara ya viene acercándose desde el primer cuadro.
  let v = { ...HOOK, z: HOOK.z + Math.min(frame, 90) * 0.0018 };
  v = blend(v, WIDE, glide(frame, T.pullOut));
  v = blend(v, CLOSE, glide(frame, T.zoomIn));
  v = blend(v, END, glide(frame, T.zoomOut));
  return `translate(540 ${v.sy}) scale(${v.z}) translate(${-v.x} ${-v.y})`;
};

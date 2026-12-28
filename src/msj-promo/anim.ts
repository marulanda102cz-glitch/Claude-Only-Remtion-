import { Easing, interpolate, spring } from "remotion";
import { FPS } from "./timing";

type Range = readonly [number, number];

/** Avance 0-1 dentro de una ventana, con freno al final. */
export const ramp = (frame: number, [a, b]: Range, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const EASE_IN = Easing.in(Easing.cubic);
export const EASE_OUT = Easing.out(Easing.cubic);

/** Spring que termina dentro de su ventana, con un rebote mínimo: sólido, no gelatinoso. */
export const solid = (frame: number, [a, b]: Range) =>
  frame <= a
    ? 0
    : spring({
        frame: frame - a,
        fps: FPS,
        config: { damping: 24, stiffness: 170, mass: 1 },
        durationInFrames: b - a,
      });

export const popIn = (frame: number, at: number, dur = 10) => solid(frame, [at, at + dur]);

/**
 * Rebote de llegada: un salto corto y un aplastamiento leve al caer. Devuelve el
 * transform para un grupo cuyo origen es el piso.
 */
export const hop = (frame: number, at: number, height = 34) => {
  const t = frame - at;
  const air = t > 0 && t < 10 ? Math.sin((t / 10) * Math.PI) : 0;
  const land = t >= 10 && t < 20 ? Math.sin(((t - 10) / 10) * Math.PI) * 0.07 : 0;
  return `translate(0 ${-air * height}) scale(${1 + land * 0.7} ${1 - land})`;
};

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

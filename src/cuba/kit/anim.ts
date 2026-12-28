import { Easing, interpolate, spring } from "remotion";
import { FPS } from "./config";

export type Range = readonly [number, number];

/** Avance 0-1 dentro de una ventana de frames, con freno al final. */
export const ramp = (frame: number, [a, b]: Range, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Para salir: arranca lento y se va rápido. */
export const EASE_IN = Easing.in(Easing.cubic);
/** Para entrar: llega rápido y frena. */
export const EASE_OUT = Easing.out(Easing.cubic);

/** Viaje entre escenas: arranca y frena suave, sin tirones. */
export const glide = (frame: number, window: Range) => ramp(frame, window, Easing.inOut(Easing.sin));

/** Spring que termina dentro de su ventana, sin rebote (ajuste "más serio" de la skill). */
export const solid = (frame: number, [a, b]: Range) =>
  frame <= a
    ? 0
    : spring({
        frame: frame - a,
        fps: FPS,
        config: { damping: 32, stiffness: 170, mass: 1 },
        durationInFrames: b - a,
      });

/** Aparición de un detalle: de 0 a 1 en `dur` frames. */
export const popIn = (frame: number, at: number, dur = 10) => solid(frame, [at, at + dur]);

/**
 * Rebote de llegada: un salto corto y un aplastamiento leve al caer. Devuelve el
 * transform para un <g> cuyo origen es el piso.
 */
export const hop = (frame: number, at: number, height = 34) => {
  const t = frame - at;
  const air = t > 0 && t < 10 ? Math.sin((t / 10) * Math.PI) : 0;
  const land = t >= 10 && t < 20 ? Math.sin(((t - 10) / 10) * Math.PI) * 0.07 : 0;
  return `translate(0 ${-air * height}) scale(${1 + land * 0.7} ${1 - land})`;
};

/** Golpe único de escala, por ejemplo cuando algo toca un punto. Se suma a 1. */
export const bump = (frame: number, at: number, dur = 16, amount = 0.3) =>
  Math.sin(ramp(frame, [at, at + dur]) * Math.PI) * amount;

/** Latido continuo para lo que pide atención. Se suma a 1. */
export const pulse = (frame: number, from: number, every = 26, amount = 0.07) =>
  frame < from ? 0 : Math.sin(((frame - from) / every) * Math.PI * 2) * amount;

/** Respiración, de -1 a 1. Con otra `seed` cada personaje respira a su tiempo. */
export const breathAt = (frame: number, seed = 0) => Math.sin((frame / FPS) * Math.PI * 0.75 + seed);

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** Temblor de cámara: fuerte en `at` y se apaga en `dur` frames. Devuelve el transform de un <g>. */
export const sacude = (frame: number, at: number, dur = 24, fuerza = 26) => {
  const t = frame - at;
  if (t < 0 || t >= dur) return "";
  const a = fuerza * (1 - t / dur) ** 2;
  return `translate(${Math.sin(t * 2.6 + 1) * a} ${Math.cos(t * 3.3) * a}) rotate(${Math.sin(t * 2.1) * a * 0.03} 540 745)`;
};

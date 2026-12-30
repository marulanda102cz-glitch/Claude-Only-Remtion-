import { Easing, interpolate } from "remotion";
import { LETRA } from "./letra";

type Ctx = CanvasRenderingContext2D;

/** Avance de 0 a 1 entre dos segundos. */
export const entre = (
  t: number,
  a: number,
  b: number,
  easing = Easing.out(Easing.cubic),
) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
/** Visible solo entre dos segundos. */
export const tramo = (t: number, a: number, b: number) =>
  entre(t, a, a + 0.16) * (1 - entre(t, b - 0.1, b));
/** Aparece con rebote. */
export const golpe = (t: number, a: number, dur = 0.42) =>
  entre(t, a, a + dur, Easing.out(Easing.back(2.4)));

export const texto = (
  g: Ctx,
  s: string,
  x: number,
  y: number,
  size: number,
  peso = 700,
  align: CanvasTextAlign = "left",
) => {
  g.font = `${peso} ${size}px "${LETRA}"`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(s, x, y);
};

export type Linea = {
  texto: string;
  /** Borde izquierdo, o el derecho si `fin` es true (para pegar la línea a la gota que hace de punto). */
  x: number;
  /** Línea base. */
  y: number;
  t: number;
  color: string;
  fin?: boolean;
};

/** Texto solo: cada letra cae con rebote. `sale` (0 a 1) lo despide hacia arriba, `sube` píxeles. */
export const cascada = (
  g: Ctx,
  t: number,
  lineas: readonly Linea[],
  size = 168,
  sale = 0,
  sube = 120,
) => {
  if (sale >= 1) return;
  g.save();
  g.font = `700 ${size}px "${LETRA}"`;
  g.letterSpacing = `${-0.03 * size}px`;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  for (const l of lineas) {
    if (t < l.t) continue;
    const ancho = (s: string) => g.measureText(s).width;
    const x0 = l.fin ? l.x - ancho(l.texto) : l.x;
    g.fillStyle = l.color;
    [...l.texto].forEach((letra, i) => {
      const a = l.t + i * 0.038;
      const p = entre(t, a, a + 0.5, Easing.out(Easing.back(1.9)));
      g.globalAlpha = entre(t, a, a + 0.12) * (1 - sale);
      if (g.globalAlpha > 0)
        g.fillText(
          letra,
          x0 + ancho(l.texto.slice(0, i + 1)) - ancho(letra),
          l.y - 0.9 * size * (1 - p) - sube * sale,
        );
    });
  }
  g.restore();
};

/**
 * Fondo tipo Apple: tres círculos grandes con degradado, que nacen en `origen` y se
 * abren detrás de la ventana. Sin algo así detrás, el vidrio se ve como plástico plano.
 */
export const luces = (
  g: Ctx,
  [x, y]: readonly [number, number],
  origen: readonly [number, number],
  p: number,
  tonos: readonly (readonly [string, string])[],
) => {
  if (p <= 0) return;
  [
    [60, 40, 900],
    [250, -300, 470],
    [-270, 330, 400],
  ].forEach(([dx, dy, r], i) => {
    const q = Math.min(1.1, Math.max(0, p * 1.25 - i * 0.12));
    const cx = origen[0] + (x + dx - origen[0]) * q;
    const cy = origen[1] + (y + dy - origen[1]) * q;
    const grad = g.createLinearGradient(
      cx - r * 0.7,
      cy - r * 0.7,
      cx + r * 0.6,
      cy + r * 0.8,
    );
    grad.addColorStop(0, tonos[i][0]);
    grad.addColorStop(1, tonos[i][1]);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r * q, 0, Math.PI * 2);
    g.fill();
  });
};

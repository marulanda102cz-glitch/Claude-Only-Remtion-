import { Easing, interpolate } from "remotion";
import { SANS } from "../promo/fonts";

export const ROJO = "#B00500";
export const CREMA = "#FFF4EC";
export const NEGRO = "#140202";
export type Ctx = CanvasRenderingContext2D;

export const lienzo = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d") as Ctx];
};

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
/** Visible solo entre dos momentos. */
export const tramo = (t: number, a: number, b: number) =>
  entre(t, a, a + 0.16) * (1 - entre(t, b - 0.1, b));
export const golpe = (t: number, a: number, dur = 0.42) =>
  entre(t, a, a + dur, Easing.out(Easing.back(2.4)));

export const medidas = new Map<string, number>();
export const ancho = (g: Ctx, s: string) => {
  const k = g.font + s;
  if (!medidas.has(k)) medidas.set(k, g.measureText(s).width);
  return medidas.get(k) as number;
};

/** Filas de una palabra gigante, centradas en (x, y). */
export const filas = (
  g: Ctx,
  x: number,
  y: number,
  w: number,
  palabra: string,
  desde: number,
  hasta: number,
) => {
  g.textAlign = "center";
  g.font = `900 100px "${SANS}"`;
  const size = (100 * w) / ancho(g, palabra);
  g.font = `900 ${size}px "${SANS}"`;
  for (let i = desde; i <= hasta; i++) {
    const base = y + i * size * 0.8 + size * 0.36;
    g.fillText(palabra, x, base);
  }
};

/** Luz de fondo: círculos grandes y suaves, como un fondo de pantalla. El vidrio los dobla. */
export const LUCES = {
  rojo: [
    ["#D9200F", "#A30300"],
    ["#FF5A36", "#C81406"],
    ["#8E0000", "#C00A02"],
  ],
  negro: [
    ["#3A0605", "#1C0302"],
    ["#8F1008", "#3A0504"],
    ["#200303", "#5A0906"],
  ],
  crema: [
    ["#FFE3D6", "#FFD0BF"],
    ["#FF9A7C", "#FFC9B5"],
    ["#FFEDE4", "#FF7F5E"],
  ],
};
export const luces = (
  g: Ctx,
  [x, y]: readonly [number, number],
  [ox, oy]: readonly [number, number],
  p: number,
  tono: keyof typeof LUCES,
) => {
  if (p <= 0) return;
  const discos = [
    [60, 40, 900],
    [250, -300, 470],
    [-270, 330, 400],
  ];
  discos.forEach(([dx, dy, r], i) => {
    // Nacen en el punto y se abren detrás de la ventana.
    const q = Math.min(1.1, Math.max(0, p * 1.25 - i * 0.12));
    const cx = ox + (x + dx - ox) * q;
    const cy = oy + (y + dy - oy) * q;
    const [a, b] = LUCES[tono][i];
    const grad = g.createLinearGradient(
      cx - r * 0.7,
      cy - r * 0.7,
      cx + r * 0.6,
      cy + r * 0.8,
    );
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r * q, 0, Math.PI * 2);
    g.fill();
  });
};

export const texto = (
  g: Ctx,
  s: string,
  x: number,
  y: number,
  size: number,
  peso: number,
  align: CanvasTextAlign = "left",
) => {
  g.font = `${peso} ${size}px "${SANS}"`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(s, x, y);
};

/** Mes con un punto por día: relleno = vino, contorno = se fue. */
export const mes = (
  g: Ctx,
  nombre: string,
  dias: number,
  lleno: (d: number) => number,
) => {
  g.fillStyle = g.strokeStyle = "#FFFFFF";
  texto(g, nombre, -318, -316, 104, 700);
  g.lineWidth = 5;
  for (let d = 0; d < dias; d++) {
    const x = -288 + (d % 7) * 96;
    const y = -170 + Math.floor(d / 7) * 108;
    const p = lleno(d);
    g.globalAlpha = 0.6;
    g.beginPath();
    g.arc(x, y, 30, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
    if (p > 0.01) {
      g.beginPath();
      g.arc(x, y, 33 * p, 0, Math.PI * 2);
      g.fill();
    }
  }
};

export const ICONOS: ((g: Ctx) => void)[] = [
  // Más gente llegando
  (g) => {
    g.beginPath();
    g.arc(-14, -26, 22, 0, Math.PI * 2);
    g.moveTo(-56, 46);
    g.bezierCurveTo(-56, 0, 28, 0, 28, 46);
    g.moveTo(48, -34);
    g.lineTo(48, 6);
    g.moveTo(28, -14);
    g.lineTo(68, -14);
    g.stroke();
  },
  // Gota: la fuga
  (g) => {
    g.beginPath();
    g.moveTo(0, -56);
    g.bezierCurveTo(24, -22, 42, -2, 42, 20);
    g.arc(0, 20, 42, 0, Math.PI);
    g.bezierCurveTo(-42, -2, -24, -22, 0, -56);
    g.closePath();
    g.stroke();
  },
  // Estrella: la marca
  (g) => {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 25 : 58;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.stroke();
  },
];

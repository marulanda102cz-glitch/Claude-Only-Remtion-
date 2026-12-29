import { interpolate, Easing } from "remotion";
import { SANS } from "../promo/fonts";
import { DURATION, HEIGHT, SALTOS, WIDTH } from "./tiempos";

const ROJO = "#B00500";
const CREMA = "#FFF4EC";
const NEGRO = "#140202";
type Ctx = CanvasRenderingContext2D;

const lienzo = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d") as Ctx];
};

/** Filas de una palabra gigante, alternando rellena y solo contorno. */
const filas = (g: Ctx, x: number, y: number, palabra: string, color: string, llenas: (i: number) => boolean) => {
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.font = `900 100px "${SANS}"`;
  const size = (100 * 1000) / g.measureText(palabra).width;
  g.font = `900 ${size}px "${SANS}"`;
  const paso = size * 0.8;
  const n = Math.ceil(HEIGHT / paso);
  const y0 = y + (HEIGHT - n * paso) / 2;
  g.lineWidth = 5;
  g.lineJoin = "round";
  for (let i = 0; i < n; i++) {
    const base = y0 + (i + 1) * paso - size * 0.04;
    g.fillStyle = g.strokeStyle = color;
    if (llenas(i)) g.fillText(palabra, x + WIDTH / 2, base);
    else g.strokeText(palabra, x + WIDTH / 2, base);
  }
};

/** El mundo entero: las cuatro escenas en un solo lienzo por donde viaja la cámara. */
export const dibujarMundo = () => {
  const [c, g] = lienzo(WIDTH * 3, HEIGHT * 2);
  const caja = (x: number, y: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x * WIDTH, y * HEIGHT, WIDTH, HEIGHT);
  };
  caja(0, 0, ROJO);
  caja(0, 1, ROJO);
  caja(1, 0, NEGRO);
  caja(2, 0, NEGRO);
  caja(1, 1, "#E8330F");
  caja(2, 1, CREMA);
  filas(g, 0, 0, "ENERO", "#FFFFFF", () => true);
  filas(g, WIDTH, 0, "MARZO", "#FF3B1F", (i) => i === 0);

  g.save();
  g.beginPath();
  g.rect(WIDTH, HEIGHT, WIDTH, HEIGHT);
  g.clip();
  g.translate(WIDTH * 1.5, HEIGHT * 1.47);
  for (let r = 1500, i = 0; r > 0; r -= 125, i++) {
    g.fillStyle = i % 2 ? "#7E0300" : "#FF5A2B";
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  filas(g, WIDTH * 2, HEIGHT, "MJS", ROJO, () => true);
  return c;
};

export const CASILLA = 1024;
const [hoja, h] = typeof document === "undefined" ? [null, null] : lienzo(CASILLA * 2, CASILLA * 2);
const [borrador, g] = typeof document === "undefined" ? [null, null] : lienzo(CASILLA, CASILLA);

const entre = (t: number, a: number, b: number, easing = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
/** Visible solo entre dos momentos. */
const tramo = (t: number, a: number, b: number) => entre(t, a, a + 0.16) * (1 - entre(t, b - 0.1, b));
const golpe = (t: number, a: number, dur = 0.42) => entre(t, a, a + dur, Easing.out(Easing.back(2.4)));

const texto = (g: Ctx, s: string, x: number, y: number, size: number, peso: number, align: CanvasTextAlign = "left") => {
  g.font = `${peso} ${size}px "${SANS}"`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(s, x, y);
};

/** Mes con un punto por día: relleno = vino, contorno = se fue. */
const mes = (g: Ctx, nombre: string, dias: number, lleno: (d: number) => number) => {
  g.fillStyle = g.strokeStyle = "#FFFFFF";
  texto(g, nombre, -318, -316, 104, 800);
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

const ICONOS: ((g: Ctx) => void)[] = [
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
const SERVICIOS = [
  ["Adquisición", "Que lleguen"],
  ["Fugas", "Que no se vayan"],
  ["Marca", "Que te elijan"],
];

/** Lo que va impreso en cada ventana. Se deforma junto con el vidrio. */
export const dibujarContenido = (t: number) => {
  if (!h || !hoja || !g || !borrador) return null;
  const [s1, s2, s3] = SALTOS;
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.clearRect(0, 0, hoja.width, hoja.height);
  const capa = (i: number, alpha: number, escala: number, pinta: (g: Ctx) => void) => {
    if (alpha < 0.004) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, CASILLA, CASILLA);
    g.setTransform(escala, 0, 0, escala, CASILLA / 2, CASILLA / 2);
    pinta(g);
    h.globalAlpha = alpha;
    h.drawImage(borrador, (i % 2) * CASILLA, Math.floor(i / 2) * CASILLA);
    h.globalAlpha = 1;
  };

  capa(0, tramo(t, -1, s1 + 0.2), 1, (g) => mes(g, "Enero", 31, (d) => golpe(t, 0.3 + d * 0.022)));
  capa(0, tramo(t, s1 + 0.14, s2 + 0.12), 1, (g) =>
    mes(g, "Marzo", 31, (d) =>
      [2, 9, 17, 24].includes(d) ? 1 : 1 - entre(t, s1 + 0.55 + ((d * 11) % 31) * 0.03, s1 + 0.75 + ((d * 11) % 31) * 0.03, Easing.in(Easing.cubic)),
    ),
  );
  [0, 1, 2].forEach((i) => {
    const en = s2 + 0.26 + [0, 0.07, 0.03][i];
    capa(i, tramo(t, en, s3 + 0.12), 1, (g) => {
      g.fillStyle = g.strokeStyle = "#FFFFFF";
      g.lineWidth = 11;
      g.lineCap = g.lineJoin = "round";
      g.save();
      g.translate(-310, 0);
      const p = golpe(t, en, 0.5);
      g.scale(p, p);
      ICONOS[[1, 0, 2][i]](g);
      g.restore();
      const [titulo, bajada] = SERVICIOS[[1, 0, 2][i]];
      texto(g, titulo, -205, -34, 88, 800);
      texto(g, bajada, -203, 50, 50, 550);
    });
  });
  capa(0, tramo(t, s3 + 0.26, DURATION + 1), 0.7 + 0.3 * golpe(t, s3 + 0.26, 0.5), (g) => {
    g.fillStyle = "#FFFFFF";
    texto(g, "MJS", 0, 10, 214, 900, "center");
  });

  const pastilla = (s: string, a: number, b: number) =>
    capa(3, tramo(t, a, b), 1, (g) => {
      g.fillStyle = "#FFFFFF";
      texto(g, s, 0, 3, 58, 750, "center");
    });
  pastilla("Lleno", 0.25, s1 + 0.2);
  pastilla("Vacío", s1 + 0.4, s2 + 0.08);
  pastilla("by Snow", s3 + 0.4, DURATION + 1);
  return hoja;
};

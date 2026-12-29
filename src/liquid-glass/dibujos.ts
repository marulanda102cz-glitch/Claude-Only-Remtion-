import { interpolate, Easing } from "remotion";
import { SANS } from "../promo/fonts";
import {
  BORDE,
  DIA_PORTAL,
  DURATION,
  HEIGHT,
  LINEAS,
  LOGO,
  ENERO,
  MARZO,
  PUNTO1,
  PUNTO2,
  SERVICIOS,
  T,
  TAMANO_TEXTO,
  WIDTH,
} from "./tiempos";

const ROJO = "#B00500";
export const CREMA = "#FFF4EC";
const NEGRO = "#140202";
type Ctx = CanvasRenderingContext2D;

const lienzo = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d") as Ctx];
};

const entre = (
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
const tramo = (t: number, a: number, b: number) =>
  entre(t, a, a + 0.16) * (1 - entre(t, b - 0.1, b));
const golpe = (t: number, a: number, dur = 0.42) =>
  entre(t, a, a + dur, Easing.out(Easing.back(2.4)));

/** Margen del lienzo de fondo: lo que el vidrio y la cámara pueden mirar fuera de cuadro. */
export const MARGEN = 90;
const [fondo, f] =
  typeof document === "undefined"
    ? [null, null]
    : lienzo(WIDTH + MARGEN * 2, HEIGHT + MARGEN * 2);

const medidas = new Map<string, number>();
const ancho = (g: Ctx, s: string) => {
  const k = g.font + s;
  if (!medidas.has(k)) medidas.set(k, g.measureText(s).width);
  return medidas.get(k) as number;
};

/** Filas de una palabra gigante, centradas en (x, y). */
const filas = (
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
const LUCES = {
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
const luces = (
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

/** El mundo visto por la cámara, dibujado a la resolución de la pantalla. */
export const dibujarFondo = (
  t: number,
  [cx, cy, z]: [number, number, number],
) => {
  if (!f || !fondo) return null;
  const g = f;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = cx > 6000 ? CREMA : ROJO;
  g.fillRect(0, 0, fondo.width, fondo.height);
  g.setTransform(
    z,
    0,
    0,
    z,
    fondo.width / 2 - cx * z,
    fondo.height / 2 - cy * z,
  );
  g.textBaseline = "alphabetic";

  const lejos = cx > 6000;
  if (!lejos)
    luces(g, ENERO, PUNTO1, entre(t, T.abre1, T.abre1 + 0.75), "rojo");
  if (!lejos && cx + 700 / z > BORDE) {
    g.fillStyle = NEGRO;
    g.fillRect(BORDE, -4000, 4000, 9000);
    g.save();
    g.beginPath();
    g.rect(BORDE, -4000, 4000, 9000);
    g.clip();
    luces(g, MARZO, MARZO, 1, "negro");
    g.restore();
  }
  if (lejos)
    luces(g, SERVICIOS, PUNTO2, entre(t, T.abre2, T.abre2 + 0.75), "crema");
  if (lejos && t > T.aleja - 0.3) {
    g.fillStyle = "#FFB59E";
    for (const lado of [-1, 0, 1])
      filas(g, LOGO[0] + lado * 1500, LOGO[1] + 40, 1420, "MJS", -2, 2);
  }

  // Al abrirse la ventana, el texto se despide hacia arriba y deja la escena limpia.
  const sale = entre(
    t,
    lejos ? T.abre2 : T.abre1,
    (lejos ? T.abre2 : T.abre1) + 0.32,
    Easing.inOut(Easing.cubic),
  );
  // Texto solo: cada letra cae desde arriba con rebote, en cascada.
  g.font = `700 ${TAMANO_TEXTO}px "${SANS}"`;
  g.letterSpacing = "-5px";
  g.textAlign = "left";
  for (const l of LINEAS) {
    if (sale >= 1 || t < l.t || l.x > 6000 !== lejos) continue;
    const x0 = l.fin ? l.x - ancho(g, l.texto) : l.x;
    g.fillStyle = l.color;
    [...l.texto].forEach((letra, i) => {
      const a = l.t + i * 0.038;
      const p = entre(t, a, a + 0.5, Easing.out(Easing.back(1.9)));
      g.globalAlpha = entre(t, a, a + 0.12) * (1 - sale);
      if (g.globalAlpha > 0)
        g.fillText(
          letra,
          x0 + ancho(g, l.texto.slice(0, i + 1)) - ancho(g, letra),
          l.y - 150 * (1 - p) - 120 * sale,
        );
    });
    g.globalAlpha = 1;
  }
  g.letterSpacing = "0px";
  return fondo;
};

export const CASILLA = 1024;
const [hoja, h] =
  typeof document === "undefined"
    ? [null, null]
    : lienzo(CASILLA * 2, CASILLA * 2);
const [borrador, g] =
  typeof document === "undefined" ? [null, null] : lienzo(CASILLA, CASILLA);

const texto = (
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
const mes = (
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
const TEXTOS = [
  ["Adquisición", "Que lleguen"],
  ["Fugas", "Que no se vayan"],
  ["Marca", "Que te elijan"],
];

/** Ventanas de servicio, por orden de ventana: el centro, arriba y abajo. */
const ORDEN = [1, 0, 2];
/** Un día se vacía cuando le toca; el del portal es de los últimos. */
const seVacia = (d: number) =>
  T.salto + 0.55 + (d === DIA_PORTAL ? 30 : (d * 11) % 31) * 0.03;

/** Lo que va impreso en cada ventana. Se deforma junto con el vidrio. */
export const dibujarContenido = (t: number) => {
  if (!h || !hoja || !g || !borrador) return null;
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.clearRect(0, 0, hoja.width, hoja.height);
  const capa = (
    i: number,
    alpha: number,
    escala: number,
    pinta: (g: Ctx) => void,
  ) => {
    if (alpha < 0.004) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, CASILLA, CASILLA);
    g.setTransform(escala, 0, 0, escala, CASILLA / 2, CASILLA / 2);
    pinta(g);
    h.globalAlpha = alpha;
    h.drawImage(borrador, (i % 2) * CASILLA, Math.floor(i / 2) * CASILLA);
    h.globalAlpha = 1;
  };

  const abre = T.abre1 + 0.14;
  capa(0, tramo(t, abre, T.salto + 0.2), 0.6 + 0.4 * golpe(t, abre, 0.5), (c) =>
    mes(c, "Enero", 31, (d) => golpe(t, abre + 0.2 + d * 0.024)),
  );
  capa(0, tramo(t, T.salto + 0.14, T.corte), 1, (c) =>
    mes(c, "Marzo", 31, (d) =>
      [2, 9, 17, 24].includes(d)
        ? 1
        : 1 - entre(t, seVacia(d), seVacia(d) + 0.2, Easing.in(Easing.cubic)),
    ),
  );
  [0, 1, 2].forEach((i) => {
    const en = T.abre2 + 0.2 + [0, 0.05, 0.1][i];
    capa(i, tramo(t, en, T.aleja + 0.12), 1, (c) => {
      c.fillStyle = c.strokeStyle = "#FFFFFF";
      c.lineWidth = 11;
      c.lineCap = c.lineJoin = "round";
      c.save();
      c.translate(-310, 0);
      const p = golpe(t, en, 0.5);
      c.scale(p, p);
      ICONOS[ORDEN[i]](c);
      c.restore();
      const [titulo, bajada] = TEXTOS[ORDEN[i]];
      const baja = (k: number) => -50 * (1 - golpe(t, en + 0.08 * k, 0.45));
      texto(c, titulo, -205, -34 + baja(1), 88, 700);
      c.globalAlpha = entre(t, en + 0.14, en + 0.3);
      texto(c, bajada, -203, 50 + baja(2), 50, 500);
      c.globalAlpha = 1;
    });
  });
  const logo = T.aleja + 0.26;
  capa(
    0,
    tramo(t, logo, DURATION + 1),
    0.7 + 0.3 * golpe(t, logo, 0.5),
    (c) => {
      c.fillStyle = "#FFFFFF";
      texto(c, "MJS", 0, 14, 292, 800, "center");
    },
  );

  const pastilla = (s: string, a: number, b: number, size: number) =>
    capa(3, tramo(t, a, b), 1, (c) => {
      c.fillStyle = "#FFFFFF";
      texto(c, s, 0, 3, size, 650, "center");
    });
  pastilla("Lleno", T.abre1 + 0.42, T.salto + 0.2, 60);
  pastilla("Vacío", T.salto + 0.4, T.corte, 60);
  pastilla("by Snow", T.aleja + 0.66, DURATION + 1, 76);
  return hoja;
};

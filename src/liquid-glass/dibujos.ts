import { Easing } from "remotion";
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
import {
  CREMA,
  type Ctx,
  ICONOS,
  NEGRO,
  ROJO,
  ancho,
  entre,
  filas,
  golpe,
  lienzo,
  luces,
  mes,
  texto,
  tramo,
} from "./trazos";

/** Margen del lienzo de fondo: lo que el vidrio y la cámara pueden mirar fuera de cuadro. */
export const MARGEN = 90;
const [fondo, f] =
  typeof document === "undefined"
    ? [null, null]
    : lienzo(WIDTH + MARGEN * 2, HEIGHT + MARGEN * 2);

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

import { Easing } from "remotion";
import { CASILLA, MARGEN } from "../liquid-glass/dibujos";
import { HEIGHT, WIDTH } from "../liquid-glass/tiempos";
import {
  CREMA,
  type Ctx,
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
} from "../liquid-glass/trazos";
import { SANS } from "../promo/fonts";
import { camaraEn, estadoEn } from "./fisica";
import {
  ANALISIS,
  BORDE1,
  BORDE2,
  BORDE3,
  CAMINO,
  DIA_PORTAL,
  DURATION,
  ENERO,
  LINEAS,
  LISTA,
  LOGO,
  MARZO,
  PIN,
  PUNTO1,
  PUNTO3,
  T,
} from "./tiempos";

const TAU = Math.PI * 2;
const BLANCO = "#FFFFFF";
/** Rojo del vidrio, para lo que va dibujado sobre blanco. */
const TINTA = "#A30800";
/** Radio en pantalla del punto en que termina el mapa. */
export const PUNTO_FINAL = 28;
const enCliente = typeof document !== "undefined";

const [fondo, f] = enCliente
  ? lienzo(WIDTH + MARGEN * 2, HEIGHT + MARGEN * 2)
  : [null, null];

/** Pinta una región con su color y sus luces, sin salirse de ella. */
const region = (
  g: Ctx,
  [x, y, w, h]: readonly [number, number, number, number],
  color: string,
  pinta: () => void,
) => {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
  pinta();
  g.restore();
};

/** El mundo visto por la cámara, dibujado a la resolución de la pantalla. */
export const dibujarFondo = (
  t: number,
  [cx, cy, z]: [number, number, number],
) => {
  if (!f || !fondo) return null;
  const g = f;
  const acto = cx < 6000 ? 0 : cx < 16000 ? 1 : 2;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = [ROJO, CREMA, NEGRO][acto];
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
  const abre = (a: number) => entre(t, a, a + 0.75);
  const derecha = cx + 700 / z;

  if (acto === 0) {
    luces(g, ENERO, PUNTO1, abre(T.abre1), "rojo");
    if (derecha > BORDE1)
      region(g, [BORDE1, -4000, 4000, 9000], NEGRO, () =>
        luces(g, MARZO, MARZO, 1, "negro"),
      );
  }
  if (acto === 1) {
    luces(g, ANALISIS, ANALISIS, abre(T.abre2 + 0.2), "crema");
    // Al encogerse el mapa, todo lo de alrededor es rojo.
    const borde = t > T.encoge - 0.3 ? 9000 : BORDE2;
    if (cy - 1100 / z < borde)
      region(g, [4000, borde - 24000, 14000, 24000], ROJO, () =>
        luces(g, CAMINO, CAMINO, 1, "rojo"),
      );
  }
  if (acto === 2) {
    luces(g, LISTA, LISTA, abre(T.abre3 + 0.12), "negro");
    if (cy + 1200 / z > BORDE3)
      region(g, [14000, BORDE3, 14000, 9000], CREMA, () => {
        g.fillStyle = "#FFD3C4";
        for (const lado of [-1, 0, 1])
          filas(g, LOGO[0] + lado * 1500, LOGO[1] + 40, 1420, "MJS", -1, 2);
      });
  }

  // Texto solo: cada letra cae desde arriba con rebote, en cascada.
  g.textAlign = "left";
  g.letterSpacing = "-5px";
  for (const l of LINEAS) {
    const sale = entre(t, l.sale, l.sale + 0.32, Easing.inOut(Easing.cubic));
    if (sale >= 1 || t < l.t || Math.abs(l.x - cx) > 3000) continue;
    g.font = `700 ${l.tamano}px "${SANS}"`;
    const x0 = l.fin ? l.x - ancho(g, l.texto) : l.x;
    g.fillStyle = l.color === "claro" ? BLANCO : ROJO;
    [...l.texto].forEach((letra, i) => {
      const a = l.t + i * 0.034;
      const p = entre(t, a, a + 0.5, Easing.out(Easing.back(1.9)));
      g.globalAlpha = entre(t, a, a + 0.12) * (1 - sale);
      if (g.globalAlpha > 0)
        g.fillText(
          letra,
          x0 + ancho(g, l.texto.slice(0, i + 1)) - ancho(g, letra),
          l.y - 150 * (1 - p) - l.empuje * sale,
        );
    });
    g.globalAlpha = 1;
  }
  g.letterSpacing = "0px";
  // El mapa encogido queda como punto y salta a cerrar la frase "tu marca."
  if (acto === 2 && t < T.abre3 + 0.4) {
    const [x0, y0] = camaraEn(T.corte2);
    const viaje = entre(
      t,
      T.corte2,
      T.corte2 + 0.5,
      Easing.out(Easing.back(1.6)),
    );
    const sale = entre(
      t,
      T.abre3 + 0.04,
      T.abre3 + 0.36,
      Easing.inOut(Easing.cubic),
    );
    g.globalAlpha = 1 - sale;
    g.fillStyle = "#E0200F";
    g.beginPath();
    g.arc(
      x0 + (PUNTO3[0] - x0) * viaje,
      y0 + (PUNTO3[1] - y0) * viaje - 420 * sale,
      PUNTO_FINAL / 1.14,
      0,
      TAU,
    );
    g.fill();
    g.globalAlpha = 1;
  }
  return fondo;
};

/** Cliente: relleno = está, solo contorno = se fue. */
const persona = (g: Ctx, x: number, y: number, s: number, lleno: number) => {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const cuerpo = new Path2D();
  cuerpo.arc(0, -17, 15, 0, TAU);
  cuerpo.closePath();
  cuerpo.moveTo(-26, 32);
  cuerpo.bezierCurveTo(-26, -6, 26, -6, 26, 32);
  cuerpo.closePath();
  const a = g.globalAlpha;
  g.lineWidth = 4;
  g.lineJoin = "round";
  g.strokeStyle = g.fillStyle = BLANCO;
  g.stroke(cuerpo);
  g.globalAlpha = a * lleno;
  g.fill(cuerpo);
  g.restore();
};

const mancuerna = (g: Ctx, x: number, y: number, s: number, color: string) => {
  g.save();
  g.translate(x, y);
  g.rotate(-0.42);
  g.scale(s, s);
  g.fillStyle = color;
  for (const [px, py, w, h] of [
    [-24, -5, 48, 10],
    [-36, -26, 15, 52],
    [21, -26, 15, 52],
    [-49, -16, 10, 32],
    [39, -16, 10, 32],
  ]) {
    g.beginPath();
    g.roundRect(px, py, w, h, 5);
    g.fill();
  }
  g.restore();
};

/** El gimnasio: disco blanco con mancuerna. Late cuando alguien cruza la puerta. */
const gimnasio = (g: Ctx, x: number, y: number, r: number, escala = 1) => {
  g.fillStyle = BLANCO;
  g.beginPath();
  g.arc(x, y, r * escala, 0, TAU);
  g.fill();
  mancuerna(g, x, y, (r / 74) * escala, TINTA);
};

const PASO = 0.42;
/** Gente en fila: devuelve el avance (0 a 1) de cada quien que va en camino. */
const enCamino = (t: number, dura: number, desde: number) => {
  const van: number[] = [];
  const primero = Math.max(0, Math.ceil((t - dura - desde) / PASO));
  for (let i = primero; desde + i * PASO <= t; i++)
    van.push((t - desde - i * PASO) / dura);
  return van;
};
const latido = (t: number, llega: number) => {
  if (t < llega) return 1;
  return 1 + 0.09 * Math.exp((-(t - llega) % PASO) * 9);
};

const buscador = (g: Ctx, t: number) => {
  const p = golpe(t, T.abre2 + 0.2, 0.45);
  g.strokeStyle = BLANCO;
  g.fillStyle = BLANCO;
  g.lineCap = "round";
  g.lineWidth = 12;
  g.save();
  g.translate(-356, -4);
  g.scale(p, p);
  g.beginPath();
  g.arc(-4, -4, 28, 0, TAU);
  g.moveTo(17, 17);
  g.lineTo(38, 38);
  g.stroke();
  g.restore();
  const frase = "la raíz del problema";
  const n = Math.floor(
    entre(t, T.escribe, T.escribe + 1.15, Easing.linear) * frase.length,
  );
  texto(g, frase.slice(0, n), -276, 2, 70, 600);
  const cursor = -276 + ancho(g, frase.slice(0, n)) + 8;
  const quieto = t < T.escribe || t > T.escribe + 1.2;
  if (!quieto || Math.floor(t * 2.4) % 2 === 0) {
    g.globalAlpha = entre(t, T.abre2 + 0.35, T.abre2 + 0.5);
    g.beginPath();
    g.roundRect(cursor, -38, 6, 76, 3);
    g.fill();
    g.globalAlpha = 1;
  }
};

const carril = (g: Ctx, a: number, b: number) => {
  g.strokeStyle = BLANCO;
  g.globalAlpha = 0.28;
  g.lineWidth = 6;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(a, 118);
  g.lineTo(b, 118);
  g.stroke();
  g.globalAlpha = 1;
};

const llegan = (g: Ctx, t: number) => {
  const en = T.crece + 0.16;
  g.fillStyle = BLANCO;
  texto(g, "Llegan", -385, -130 - 50 * (1 - golpe(t, en, 0.45)), 92, 700);
  carril(g, -385, 210);
  for (const p of enCamino(t, 1.7, en - 0.9)) {
    g.globalAlpha =
      Math.min(1, p * 6, (1 - p) * 8) * entre(t, en + 0.1, en + 0.3);
    persona(g, -400 + 690 * p, 70 - Math.abs(Math.sin(p * 22)) * 8, 1.25, 1);
    g.globalAlpha = 1;
  }
  gimnasio(g, 300, 52, 92 * golpe(t, en + 0.1), latido(t, en + 0.8));
};

const seVan = (g: Ctx, t: number) => {
  const en = T.parte + 0.14;
  g.fillStyle = BLANCO;
  texto(g, "Se van", -385, -130 - 50 * (1 - golpe(t, en, 0.45)), 92, 700);
  carril(g, -190, 395);
  for (const p of enCamino(t, 1.6, en - 1)) {
    // Salen llenos y se van quedando en puro contorno.
    g.globalAlpha =
      Math.min(1, p * 8, (1 - p) * 5) * entre(t, en + 0.1, en + 0.3);
    persona(
      g,
      -290 + 680 * p,
      70 - Math.abs(Math.sin(p * 20)) * 8,
      1.25,
      1 - entre(p, 0.32, 0.5),
    );
    g.globalAlpha = 1;
  }
  gimnasio(g, -290, 52, 92 * golpe(t, en + 0.1));
};

const ESQUINA = [190, 70] as const;
const INICIO = [-290, 330] as const;
const LARGO = 200;
/** El camino: sube, dobla a la derecha y su último tramo gira hacia el gimnasio. */
const enRuta = (d: number, giro: number): [number, number] => {
  const a = INICIO[1] - ESQUINA[1];
  const b = ESQUINA[0] - INICIO[0];
  if (d < a) return [INICIO[0], INICIO[1] - d];
  if (d < a + b) return [INICIO[0] + d - a, ESQUINA[1]];
  const ang = Math.PI / 2 - Math.PI * giro;
  return [
    ESQUINA[0] + Math.cos(ang) * (d - a - b),
    ESQUINA[1] + Math.sin(ang) * (d - a - b),
  ];
};
const RUTA = INICIO[1] - ESQUINA[1] + ESQUINA[0] - INICIO[0] + LARGO;

const mapa = (g: Ctx, t: number) => {
  // Calles
  g.strokeStyle = BLANCO;
  g.globalAlpha = 0.13;
  g.lineWidth = 16;
  g.lineCap = "round";
  g.beginPath();
  for (const x of [-290, -50, 190]) {
    g.moveTo(x, -400);
    g.lineTo(x, 400);
  }
  for (const y of [-300, -115, 70, 255]) {
    g.moveTo(-400, y);
    g.lineTo(400, y);
  }
  g.stroke();
  g.globalAlpha = 1;

  const giro = golpe(t, T.cambia, 0.6);
  const unido = entre(t, T.cambia, T.cambia + 0.35);
  g.lineWidth = 34;
  g.lineJoin = "round";
  g.globalAlpha = 0.42;
  g.beginPath();
  g.moveTo(...INICIO);
  g.lineTo(INICIO[0], ESQUINA[1]);
  g.lineTo(...ESQUINA);
  g.lineTo(...enRuta(RUTA - 20, giro));
  g.stroke();
  g.globalAlpha = 1;

  // Pin del gimnasio
  const llega = T.cambia + 0.75;
  const s = (0.86 + 0.14 * golpe(t, T.cambia + 0.12)) * latido(t, llega);
  g.save();
  g.translate(PIN[0], PIN[1] + 100);
  g.scale(s, s);
  g.translate(0, -100);
  g.fillStyle = BLANCO;
  g.beginPath();
  g.arc(0, 0, 74, Math.PI * 0.86, Math.PI * 0.14);
  g.quadraticCurveTo(34, 62, 0, 104);
  g.quadraticCurveTo(-34, 62, -66, 32);
  g.closePath();
  g.fill();
  mancuerna(g, 0, 0, 0.98, TINTA);
  g.restore();

  // Clientes por el camino: antes se pierden al final, después entran.
  for (const p of enCamino(t, 1.9, T.salto2 - 1.4)) {
    const [x, y] = enRuta(p * RUTA, giro);
    g.globalAlpha = Math.min(1, p * 8, (1 - p) * 7);
    persona(g, x, y - 8, 1.05, Math.max(unido, 1 - entre(p, 0.66, 0.8)));
    g.globalAlpha = 1;
  }
  // Los que se quedan rodean al gimnasio.
  for (let i = 0; i < 7; i++) {
    const p = golpe(t, T.mantener + 0.1 + i * 0.075, 0.4);
    if (p <= 0) continue;
    const a = Math.PI * (1.0 + i / 6);
    persona(
      g,
      PIN[0] + Math.cos(a) * 158,
      PIN[1] + Math.sin(a) * 146 + 4,
      0.95 * p,
      1,
    );
  }
};

const ficha = (g: Ctx, t: number, nombre: string, i: number) => {
  const en = T.abre3 + 0.18 + i * 0.05;
  const mio = i === 0;
  const apagado = mio ? 1 : 1 - 0.5 * entre(t, T.elige, T.elige + 0.25);
  const crece = mio ? 1 + 0.1 * golpe(t, T.elige, 0.5) : 1;
  g.save();
  g.scale(crece, crece);
  g.globalAlpha = apagado;
  const p = golpe(t, en, 0.45);
  if (mio) gimnasio(g, -318, 0, 66 * p);
  else {
    g.strokeStyle = BLANCO;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(-318, 0, 62 * p, 0, TAU);
    g.stroke();
    mancuerna(g, -318, 0, 0.8 * p, BLANCO);
  }
  g.fillStyle = BLANCO;
  texto(
    g,
    nombre,
    -222,
    2 - 50 * (1 - golpe(t, en + 0.07, 0.45)),
    mio ? 78 : 70,
    mio ? 700 : 500,
  );
  g.restore();
  if (!mio) return;
  const c = golpe(t, T.elige + 0.1, 0.45);
  if (c <= 0) return;
  g.save();
  g.translate(366, 0);
  g.scale(c, c);
  g.fillStyle = BLANCO;
  g.beginPath();
  g.arc(0, 0, 46, 0, TAU);
  g.fill();
  g.strokeStyle = TINTA;
  g.lineWidth = 11;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  g.moveTo(-19, 2);
  g.lineTo(-5, 16);
  g.lineTo(21, -14);
  g.stroke();
  g.restore();
};

const [hoja, h] = enCliente ? lienzo(CASILLA * 2, CASILLA * 2) : [null, null];
const [borrador, b] = enCliente ? lienzo(CASILLA, CASILLA) : [null, null];

/** Un día se vacía cuando le toca; el del portal es de los últimos. */
const seVacia = (d: number) =>
  T.salto1 + 0.55 + (d === DIA_PORTAL ? 30 : (d * 11) % 31) * 0.036;

/** Lo que va impreso en cada ventana. Se deforma junto con el vidrio. */
export const dibujarContenido = (t: number) => {
  if (!h || !hoja || !b || !borrador) return null;
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.clearRect(0, 0, hoja.width, hoja.height);
  const capa = (
    i: number,
    alpha: number,
    escala: number,
    pinta: (g: Ctx) => void,
  ) => {
    if (alpha < 0.004) return;
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.globalAlpha = 1;
    b.clearRect(0, 0, CASILLA, CASILLA);
    b.setTransform(escala, 0, 0, escala, CASILLA / 2, CASILLA / 2);
    pinta(b);
    h.globalAlpha = alpha;
    h.drawImage(borrador, (i % 2) * CASILLA, Math.floor(i / 2) * CASILLA);
    h.globalAlpha = 1;
  };

  const abre = T.abre1 + 0.14;
  capa(
    0,
    tramo(t, abre, T.salto1 + 0.2),
    0.6 + 0.4 * golpe(t, abre, 0.5),
    (g) => mes(g, "Enero", 31, (d) => golpe(t, abre + 0.1 + d * 0.024)),
  );
  capa(0, tramo(t, T.salto1 + 0.14, T.corte1), 1, (g) =>
    mes(g, "Marzo", 31, (d) =>
      [2, 9, 17, 24].includes(d)
        ? 1
        : 1 - entre(t, seVacia(d), seVacia(d) + 0.2, Easing.in(Easing.cubic)),
    ),
  );
  capa(0, tramo(t, T.abre2 + 0.16, T.crece + 0.12), 1, (g) => buscador(g, t));
  capa(0, tramo(t, T.crece + 0.14, T.salto2 + 0.12), 1, (g) => llegan(g, t));
  capa(1, tramo(t, T.parte + 0.12, T.salto2 + 0.12), 1, (g) => seVan(g, t));
  capa(0, tramo(t, T.salto2 + 0.14, T.corte2 - 0.06), 1, (g) => mapa(g, t));

  ["Tu gimnasio", "Otro gimnasio", "Otro gimnasio"].forEach((nombre, i) => {
    // Al achicarse la ventana, su contenido se achica igual.
    const escala = i ? Math.min(1.1, estadoEn(i, t).w / 860) : 1;
    capa(i, tramo(t, T.abre3 + 0.16, T.aleja + 0.12), escala, (g) =>
      ficha(g, t, nombre, i),
    );
  });

  const logo = T.aleja + 0.26;
  capa(
    0,
    tramo(t, logo, DURATION + 1),
    0.7 + 0.3 * golpe(t, logo, 0.5),
    (g) => {
      g.fillStyle = BLANCO;
      texto(g, "MJS", 0, 14, 276, 800, "center");
    },
  );

  const pastilla = (i: number, s: string, a: number, z: number, size: number) =>
    capa(i, tramo(t, a, z), 1, (g) => {
      g.fillStyle = BLANCO;
      texto(g, s, 0, 3, size, 650, "center");
    });
  pastilla(3, "Lleno", T.lleno + 0.12, T.vacio, 60);
  pastilla(3, "Vacío", T.vacio, T.corte1, 60);
  pastilla(2, "Que lleguen", T.atraer + 0.14, T.corte2, 50);
  pastilla(3, "Que se queden", T.mantener + 0.14, T.corte2, 50);
  capa(3, tramo(t, T.lema + 0.12, DURATION + 1), 1, (g) => {
    g.fillStyle = BLANCO;
    const sube = golpe(t, T.detalle, 0.5);
    // "Que lleguen" y "y se queden." caen con la voz.
    const y = 3 - 36 * sube;
    g.font = `700 70px "${SANS}"`;
    const [uno, dos] = ["Que lleguen ", "y se queden."];
    const x0 = -(ancho(g, uno) + ancho(g, dos)) / 2;
    const ancho1 = ancho(g, uno);
    texto(g, uno, x0, y - 50 * (1 - golpe(t, T.lema + 0.12)), 70, 700);
    g.globalAlpha = entre(t, 27.18, 27.3);
    texto(g, dos, x0 + ancho1, y - 60 * (1 - golpe(t, 27.18)), 70, 700);
    g.globalAlpha = entre(t, T.detalle + 0.1, T.detalle + 0.3);
    texto(
      g,
      "Análisis, marca y posicionamiento para gimnasios",
      0,
      46 - 30 * (1 - sube),
      37,
      500,
      "center",
    );
    g.globalAlpha = 1;
  });
  return hoja;
};

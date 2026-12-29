/**
 * Guion del video de gimnasios en vidrio: tiempos en segundos, calzados con la voz
 * (public/mjs-gimnasios/voz.mp3), y lugares en píxeles del mundo.
 */
import type { Toma } from "../liquid-glass/motor";

export const FPS = 60;
export const DURATION = 30;
export const FRAMES = DURATION * FPS;

export const T = {
  gota1: 0.18,
  abre1: 0.82,
  lleno: 1.78,
  /** Latigazo de lado a Marzo. */
  salto1: 2.86,
  /** Zambullida en un día vacío. */
  zambulle1: 4.82,
  corte1: 5.26,
  /** El buscador sube desde abajo y empuja el texto. */
  abre2: 8.2,
  escribe: 9.65,
  /** El buscador crece y muestra el análisis; luego se parte en dos. */
  crece: 11.34,
  parte: 13.56,
  /** Latigazo hacia arriba, al mapa. */
  salto2: 14.92,
  /** El último tramo del camino gira hacia el gimnasio. */
  cambia: 15.8,
  atraer: 16.56,
  mantener: 17.56,
  /** Alejamiento: el mapa se encoge hasta ser un punto, el de "tu marca." */
  encoge: 18.86,
  corte2: 19.28,
  /** Los gimnasios entran de lado, uno por cada costado. */
  abre3: 20.8,
  elige: 22.02,
  fuera: 22.86,
  /** Bajada con alejamiento al logo. */
  aleja: 24.42,
  lema: 26.36,
  detalle: 28.0,
  /** El cupo se vació: la píldora pasa de lleno a vacío. */
  vacio: 4.36,
};

export const ENERO = [862, 800] as const;
export const MARZO = [2162, 800] as const;
/** Donde el rojo de enero se vuelve el negro de marzo. */
export const BORDE1 = 1600;
export const ANALISIS = [10600, 1150] as const;
export const CAMINO = [10600, -950] as const;
/** Arriba rojo, abajo crema. */
export const BORDE2 = 90;
export const LISTA = [20540, 900] as const;
export const LOGO = [20540, 3300] as const;
/** Arriba negro, abajo crema. */
export const BORDE3 = 2150;

/** El día vacío de marzo por el que se mete la cámara. */
export const DIA_PORTAL = 10;
export const PORTAL1 = [MARZO[0], MARZO[1] - 62] as const;
/** Cabeza del pin, medida desde el centro del mapa. */
export const PIN = [190, -200] as const;

export const GOTA = 60;
export const PUNTO1 = [862, 670] as const;
export const PUNTO3 = [20912, 682] as const;

/** Texto solo: cada línea cae letra por letra. */
export type Linea = {
  texto: string;
  /** Borde izquierdo, o el derecho si `fin` es true. */
  x: number;
  y: number;
  t: number;
  tamano: number;
  color: "claro" | "rojo";
  /** Cuando se abre la ventana, el texto se despide. */
  sale: number;
  fin?: boolean;
  /** Cuánto sube al despedirse. */
  empuje: number;
};
export const LINEAS: Linea[] = [
  {
    texto: "Enero",
    x: 820,
    y: 700,
    t: -0.42,
    tamano: 230,
    color: "claro",
    sale: T.abre1,
    empuje: 120,
    fin: true,
  },
  ...(
    [
      ["¿Se te van?", 10100, 500, 5.2, false],
      ["¿O ni", 10100, 760, 6.48, false],
      ["siquiera", 10190, 965, 6.74, false],
      ["llegan?", 10960, 1170, 7.16, true],
    ] as const
  ).map(([texto, x, y, t, fin]) => ({
    texto,
    x,
    y,
    t,
    fin,
    tamano: 168,
    color: "rojo" as const,
    sale: T.abre2 + 0.12,
    empuje: 900,
  })),
  {
    texto: "Después,",
    x: 20110,
    y: 500,
    t: 19.24,
    tamano: 168,
    color: "claro",
    sale: T.abre3 + 0.04,
    empuje: 420,
  },
  {
    texto: "tu marca",
    x: 20880,
    y: 705,
    t: 20.04,
    tamano: 168,
    color: "claro",
    sale: T.abre3 + 0.04,
    empuje: 420,
    fin: true,
  },
];

const B = 10540;
export const CAMARA: readonly Toma[] = [
  [-1, 540, 640, 1.14, 9],
  [T.gota1 + 0.16, PUNTO1[0], PUNTO1[1], 2.6, 11],
  [T.abre1 + 0.04, ENERO[0], ENERO[1] + 10, 1, 11],
  [T.salto1 + 0.02, MARZO[0], MARZO[1] + 10, 1, 17],
  [T.salto1 + 0.8, MARZO[0], MARZO[1] + 10, 1.05, 2],
  [T.zambulle1, PORTAL1[0], PORTAL1[1], 15, 9.5],
  [T.corte1, B, 500, 1.14, 9],
  [6.48, B, 700, 1.14, 9],
  [6.74, B, 860, 1.14, 9],
  [7.16, B, 1040, 1.14, 9],
  [T.abre2 + 0.04, ANALISIS[0], ANALISIS[1] - 40, 1.06, 9],
  [T.escribe, ANALISIS[0], ANALISIS[1] - 40, 1.12, 1.6],
  [T.crece + 0.02, ANALISIS[0], ANALISIS[1] - 20, 1.08, 9],
  [T.parte + 0.02, ANALISIS[0], ANALISIS[1] - 50, 1, 9],
  [T.salto2 + 0.02, CAMINO[0], CAMINO[1] + 20, 1, 17],
  [T.encoge, CAMINO[0], CAMINO[1], 0.16, 10],
  [T.corte2, 20540, 500, 1.14, 9],
  [20.04, 20540, 640, 1.14, 9],
  [T.abre3 + 0.04, LISTA[0], LISTA[1] - 40, 1, 11],
  [T.elige, LISTA[0], LISTA[1] - 40, 1.06, 5],
  [T.aleja + 0.02, LOGO[0], LOGO[1] + 90, 0.86, 13],
  [T.lema, LOGO[0], LOGO[1] + 110, 0.94, 2.4],
];

/** Subtítulos: [desde, hasta, texto]. Donde el texto ya es la escena, no se repite. */
export const SUBTITULOS: readonly (readonly [
  number,
  number,
  string,
  "claro" | "rojo",
])[] = [
  [0.86, T.lleno, "tu gimnasio,", "claro"],
  [T.lleno, 2.9, "lleno.", "claro"],
  [3.98, 4.92, "ya no vienen.", "claro"],
  [8.56, 11.36, "En MJS buscamos", "rojo"],
  [11.54, 12.9, "Analizamos\ncómo llegan", "rojo"],
  [12.9, 13.62, "tus clientes", "rojo"],
  [13.62, 14.94, "y por qué se van.", "rojo"],
  [15.16, 16.56, "Y cambiamos\nel camino:", "claro"],
  [16.56, 17.56, "cómo los atraes", "claro"],
  [17.56, 18.92, "y cómo los\nmantienes.", "claro"],
  [21.04, 22.62, "para que te\nelijan a ti,", "claro"],
  [22.68, 24.4, "y no al gimnasio\nde al lado.", "claro"],
  [24.76, 31, "Somos", "rojo"],
];

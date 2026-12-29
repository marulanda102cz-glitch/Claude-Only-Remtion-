/**
 * Guion del clip: tiempos en segundos y lugares en píxeles del mundo.
 * La cámara recorre un solo lienzo, sin cortes visibles.
 */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 13.8;
export const FRAMES = Math.round(DURATION * FPS);

export const T = {
  gota1: 1.42,
  abre1: 2.02,
  /** Latigazo de lado a Marzo. */
  salto: 4.3,
  /** Zambullida en un día vacío; `corte` ocurre con la pantalla cubierta. */
  zambulle: 6.35,
  corte: 6.85,
  gota2: 8.32,
  abre2: 8.92,
  /** Alejamiento final. */
  aleja: 11.3,
};

/** Centros de cada interfaz. */
export const ENERO = [980, 800] as const;
export const MARZO = [2280, 800] as const;
export const SERVICIOS = [10700, 800] as const;
export const LOGO = [10700, 3100] as const;
/** Donde el rojo de enero se vuelve el negro de marzo. */
export const BORDE = 1720;

/** El día vacío de marzo por el que se mete la cámara (ver `mes` en dibujos.ts). */
export const DIA_PORTAL = 10;
export const PORTAL = [MARZO[0], MARZO[1] - 62] as const;

export const GOTA = 58;
export const PUNTO1 = [980, 762] as const;
export const PUNTO2 = [10838, 762] as const;

/** Texto solo: cada línea cae letra por letra, un escalón más a la derecha. */
export type Linea = {
  texto: string;
  /** Borde izquierdo, o el derecho si `fin` es true (para pegarse al punto). */
  x: number;
  y: number;
  t: number;
  color: string;
  fin?: boolean;
};
export const TAMANO_TEXTO = 168;
export const LINEAS: Linea[] = [
  { texto: "En enero", x: 130, y: 380, t: -0.2, color: "#FFFFFF" },
  { texto: "tu gym", x: 200, y: 585, t: 0.42, color: "#FFFFFF" },
  { texto: "se llena", x: 942, y: 790, t: 0.92, color: "#FFFFFF", fin: true },
  { texto: "Hallamos", x: 9980, y: 380, t: 6.78, color: "#B00500" },
  { texto: "por dónde", x: 10050, y: 585, t: 7.32, color: "#B00500" },
  { texto: "se van", x: 10800, y: 790, t: 7.86, color: "#B00500", fin: true },
];

/** Cámara: [desde, x, y, acercamiento, ritmo]. Más ritmo, más rápido llega. */
export const CAMARA: readonly (readonly [
  number,
  number,
  number,
  number,
  number,
])[] = [
  [-1, 540, 300, 1.14, 9],
  [0.4, 550, 520, 1.14, 9],
  [0.92, 565, 735, 1.14, 9],
  [T.gota1 + 0.24, PUNTO1[0], PUNTO1[1], 3.0, 11],
  [T.abre1 + 0.04, ENERO[0], ENERO[1] + 60, 1, 11],
  [T.salto + 0.02, MARZO[0], MARZO[1] + 60, 1, 17],
  [T.zambulle, PORTAL[0], PORTAL[1], 15, 9.5],
  [T.corte, 10400, 300, 1.14, 9],
  [7.32, 10415, 520, 1.14, 9],
  [7.86, 10430, 735, 1.14, 9],
  [T.gota2 + 0.24, PUNTO2[0], PUNTO2[1], 3.0, 11],
  [T.abre2 + 0.04, SERVICIOS[0], SERVICIOS[1], 1.06, 11],
  [T.aleja + 0.02, LOGO[0], LOGO[1] + 80, 0.72, 13],
];
/** Al salir de la zambullida la cámara aparece aquí y sigue acercándose. */
export const CAMARA_CORTE = [10400, 340, 0.5] as const;

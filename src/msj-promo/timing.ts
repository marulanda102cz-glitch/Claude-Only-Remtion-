/**
 * Todos los tiempos del video. Los frames son a 30 fps. Ajustados a la voz
 * (assets/msj/voz-original.mp3, con el tiempo de cada palabra).
 */
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 1350;

export type SceneId = "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | "s7";

/**
 * Rango de cada escena. El guion pedía cortes en 120 y 270; con la voz real las
 * escenas 1 y 2 necesitan 142 y 280. El resto queda igual.
 */
export const SCENES: Record<SceneId, readonly [number, number]> = {
  s1: [0, 142],
  s2: [142, 280],
  s3: [280, 450],
  s4: [450, 660],
  s5: [660, 930],
  s6: [930, 1140],
  s7: [1140, 1350],
};

/**
 * Cómo se reparte la toma original dentro del video, en segundos:
 * [desde, hasta] en el original y `at` en el video. Las frases con el nombre salen de
 * otra toma (`take: "mjs"`, dicho "em-yi-es"), con `gain` en dB para igualar el volumen.
 * Después de cambiarlo hay que ejecutar `node scripts/build-msj-voice.mjs`.
 */
export type VoiceCut = { src: [number, number]; at: number; take?: "mjs"; gain?: number };
export const VOICE_CUTS: VoiceCut[] = [
  { src: [0.0, 2.62], at: 0.0 }, // Julián almorzaba aquí todos los días.
  { src: [3.12, 4.86], at: 2.68 }, // Un martes no volvió.
  { src: [5.64, 8.18], at: 4.64 }, // Doña Marta lo notó un mes después.
  { src: [8.74, 10.34], at: 7.44 }, // Y ya no era solo él.
  { src: [11.08, 12.2], at: 9.24 }, // Publicó más.
  { src: [12.34, 13.45], at: 10.74 }, // Bajó precios.
  { src: [13.93, 16.95], at: 11.93 }, // Llegó gente nueva, pero tampoco se quedó.
  { src: [17.46, 23.45], at: 15.0 }, // ¿Qué pasó ese martes? ...
  { take: "mjs", src: [0, 2.6], at: 21.97, gain: -3.5 }, // En MJS buscamos ese momento.
  { src: [26.86, 31.4], at: 24.57 }, // Revisamos cómo llegan tus clientes, ...
  { src: [31.48, 36.6], at: 30.95 }, // Lo corregimos contigo. ...
  { take: "mjs", src: [8.1, 9.8], at: 38.0, gain: -2.1 }, // Somos MJS.
  { src: [38.46, 41.6], at: 39.73 }, // Que tus clientes lleguen y se queden. Síguenos.
];

/** Ventana [inicio, fin] de cada transformación del objeto protagonista. */
export const MORPH = {
  tableToSheet: [119, 142],
  sheetToScreen: [258, 280],
  /** La pantalla se cierra sobre el plato: así el plato pasa a ser el objeto. */
  screenToPlate: [288, 306],
  plateToStamp: [306, 324],
  stampToClock: [430, 450],
  /** La esfera se encoge a un punto y el minutero se estira: es la ruta. */
  clockToPoint: [638, 660],
  /** Pasa el 930 porque el punto primero tiene que llenarse. */
  pointToTray: [938, 958],
  /** No es una transformación: Marta deja la bandeja en la mesa. */
  trayServed: [960, 975],
  trayToTarget: [981, 999],
  targetToPlay: [1016, 1034],
  playToSeal: [1043, 1061],
  sealToBars: [1078, 1096],
  barsToChair: [1116, 1138],
  chairToLogo: [1246, 1264],
} as const;

export const S1 = {
  /** Lo blanco de Julián se escurre y queda solo su contorno. */
  leave: [105, 118],
  /** Plato y vaso se van antes de transformar el tablero. */
  clearTable: [111, 119],
} as const;

export const S2 = {
  detailsIn: 141,
  tear: [148, 206],
  tearEvery: 5,
  /** Rebote de Marta cuando la cámara llega. */
  martaHop: 140,
  martaNotices: 166,
  extra1Leaves: [218, 231],
  extra2Leaves: [237, 250],
  detailsOut: [251, 258],
} as const;

export const S3 = {
  plateIn: 275,
  finderOut: [285, 290],
  phoneOut: [290, 307],
  plateOut: [301, 306],
  stampTextIn: 319,
  doorsIn: 318,
  /** Frame en que cada cliente nuevo sale de detrás de la primera puerta. */
  walkers: [342, 354, 366, 379, 392],
  walkFrames: 62,
  stampTextOut: [424, 430],
} as const;

export const S4 = {
  dialIn: 449,
  /** El minutero avanza 20 minutos: de 12:40 a 1:00. */
  tick: [517, 584],
  handUp: [517, 527],
  handDown: [574, 585],
  standUp: [594, 604],
  turn: [604, 609],
  walkOut: [606, 634],
  dialOut: [631, 638],
} as const;

export const S5 = {
  /** La línea toca los otros tres puntos. */
  connect: 658,
  lightIn: 688,
  /** Primera pasada, buscando: baja hasta "Paga" y vuelve. */
  searchDown: [696, 714],
  searchUp: [718, 736],
  /** Segunda pasada, con cada frase. */
  arrive: 766,
  toPide: [800, 815],
  toEspera: [835, 853],
  /** "Espera" se vacía. */
  empty: [853, 864],
} as const;

export const S6 = {
  /** "Espera" se vuelve a llenar. */
  fill: [928, 938],
  bowlIn: 955,
  handUp: [948, 958],
  handDown: [969, 979],
  floorOut: [980, 994],
  targetIn: 996,
  targetOut: [1010, 1016],
  playIn: 1031,
  playOut: [1038, 1043],
  sealIn: 1058,
  sealOut: [1072, 1078],
} as const;

export const S7 = {
  walkIn: [1141, 1194],
  turn: [1194, 1200],
  sit: [1198, 1212],
  taglineIn: 1258,
  followIn: 1264,
} as const;

/** Subtítulos: cada bloque dura hasta el siguiente. `lines` son los renglones. */
export const SUBTITLES: { from: number; to: number; lines: string[] }[] = [
  { from: 0, to: 42, lines: ["Julián almorzaba", "aquí"] },
  { from: 42, to: 81, lines: ["todos los días."] },
  { from: 81, to: 107, lines: ["Un martes"] },
  { from: 107, to: 142, lines: ["no volvió."] },
  { from: 142, to: 181, lines: ["Doña Marta", "lo notó"] },
  { from: 181, to: 224, lines: ["un mes después."] },
  { from: 224, to: 250, lines: ["Y ya no era"] },
  { from: 250, to: 279, lines: ["solo él."] },
  { from: 279, to: 323, lines: ["Publicó más."] },
  { from: 323, to: 359, lines: ["Bajó precios."] },
  { from: 359, to: 397, lines: ["Llegó gente", "nueva,"] },
  { from: 397, to: 426, lines: ["pero tampoco"] },
  { from: 426, to: 450, lines: ["se quedó."] },
  { from: 450, to: 517, lines: ["¿Qué pasó", "ese martes?"] },
  { from: 517, to: 544, lines: ["Julián esperó"] },
  { from: 544, to: 590, lines: ["veinte minutos."] },
  { from: 590, to: 662, lines: ["Nadie se le", "acercó."] },
  { from: 662, to: 686, lines: ["En MJS"] },
  { from: 686, to: 737, lines: ["buscamos", "ese momento."] },
  { from: 737, to: 768, lines: ["Revisamos cómo"] },
  { from: 768, to: 801, lines: ["llegan", "tus clientes,"] },
  { from: 801, to: 835, lines: ["cómo los", "atiendes"] },
  { from: 835, to: 932, lines: ["y dónde", "se van."] },
  { from: 932, to: 979, lines: ["Lo corregimos", "contigo."] },
  { from: 979, to: 1001, lines: ["Después vienen"] },
  { from: 1001, to: 1025, lines: ["la estrategia,"] },
  { from: 1025, to: 1047, lines: ["los videos"] },
  { from: 1047, to: 1140, lines: ["y la marca."] },
  { from: 1140, to: 1192, lines: ["Somos MJS."] },
  { from: 1192, to: 1231, lines: ["Que tus", "clientes lleguen"] },
  { from: 1231, to: 1251, lines: ["y se queden."] },
];

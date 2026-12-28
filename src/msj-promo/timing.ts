/**
 * Todos los tiempos del video. Los frames son a 30 fps. Ajustados a la voz
 * (assets/msj/voz-original.mp3, con el tiempo de cada palabra).
 */
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 1350;

/**
 * Rango de cada escena. El guion pedía cortes en 120 y 270; con la voz real las
 * escenas 1 y 2 necesitan 142 y 280. El resto queda igual.
 */
export const SCENES = {
  s1: [0, 142],
  s2: [142, 280],
  s3: [280, 450],
  s4: [450, 660],
  s5: [660, 930],
  s6: [930, 1140],
  s7: [1140, 1350],
} as const;

/**
 * Cómo se reparte la toma original dentro del video, en segundos:
 * [desde, hasta] en el original y `at` en el video. Después de cambiarlo hay que
 * ejecutar `node scripts/build-msj-voice.mjs`.
 */
export const VOICE_CUTS: { src: [number, number]; at: number }[] = [
  { src: [0.0, 2.62], at: 0.0 }, // Julián almorzaba aquí todos los días.
  { src: [3.12, 4.86], at: 2.68 }, // Un martes no volvió.
  { src: [5.64, 8.18], at: 4.64 }, // Doña Marta lo notó un mes después.
  { src: [8.74, 10.34], at: 7.44 }, // Y ya no era solo él.
  { src: [11.08, 12.2], at: 9.24 }, // Publicó más.
  { src: [12.34, 13.45], at: 10.74 }, // Bajó precios.
  { src: [13.93, 16.95], at: 11.93 }, // Llegó gente nueva, pero tampoco se quedó.
  { src: [17.46, 23.45], at: 15.0 }, // ¿Qué pasó ese martes? ...
  { src: [24.24, 31.4], at: 21.95 }, // En MSJ buscamos ese momento. ...
  { src: [31.48, 36.6], at: 30.95 }, // Lo corregimos contigo. ...
  { src: [36.68, 41.6], at: 37.95 }, // Somos MSJ. ...
];

/** Ventana [inicio, fin] de cada transformación del objeto protagonista. */
export const MORPH = {
  tableToSheet: [124, 142],
  sheetToScreen: [262, 280],
  /** La pantalla se cierra sobre el plato: así el plato pasa a ser el objeto. */
  screenToPlate: [296, 310],
  plateToStamp: [310, 324],
} as const;

export const S1 = {
  /** Lo blanco de Julián se escurre y queda su contorno rojo. */
  leave: [106, 121],
  /** Plato y vaso se van antes de transformar el tablero. */
  clearTable: [116, 124],
  labelOut: [118, 126],
} as const;

export const S2 = {
  detailsIn: 141,
  tear: [148, 206],
  tearEvery: 5,
  martaNotices: 166,
  extra1Leaves: [218, 231],
  extra2Leaves: [237, 250],
  detailsOut: [255, 262],
  floorOut: [257, 269],
} as const;

export const S3 = {
  martaIn: [268, 284],
  phoneFrame: [267, 280],
  plateIn: 274,
  finderOut: [291, 296],
  phoneOut: [297, 313],
  plateOut: [305, 310],
  stampTextIn: 319,
  doorsIn: 318,
  /** Frame en que cada cliente nuevo sale de detrás de la primera puerta. */
  walkers: [342, 354, 366, 379, 392],
  walkFrames: 62,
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
];

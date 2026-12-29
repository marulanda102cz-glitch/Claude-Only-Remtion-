import type { Subtitle } from "../mjs-marca/kit/Subtitles";

/** Todos los tiempos del video, en frames a 30 fps, ajustados a voz.json. */
export const DURATION = 900;

/** Ventana de cada transformación del objeto protagonista. */
export const M = {
  question: [150, 168],
  lens: [246, 270],
  /** La lupa busca, mira por dónde llegan y encuentra la fuga. */
  search: [292, 310],
  entry: [338, 356],
  leak: [402, 420],
  /** La lupa se vuelve el tramo que faltaba del camino. */
  bridge: [456, 478],
  pin: [576, 600],
  roll: [696, 718],
  logo: [728, 750],
} as const;

export const T = {
  /** Se arranca la hoja de enero y queda marzo. */
  flip: [86, 98],
  leave: 114,
  hook: [158, 178],
  hookOut: [236, 246],
  peopleOut: [230, 250],
  /** El gimnasio se llena cuando el camino queda completo. */
  fill: [506, 572],
  brand: 606,
  choose: 632,
  you: 667,
  rivals: 682,
  floorOut: [748, 766],
  tagline: 794,
  arrive: [796, 805, 814, 823],
  services: 832,
} as const;

export const SUBTITLES: Subtitle[] = [
  { from: 0, to: 27, lines: ["Enero:"] },
  { from: 27, to: 55, lines: ["tu gimnasio,"] },
  { from: 55, to: 92, lines: ["lleno."] },
  { from: 92, to: 119, lines: ["Marzo:"] },
  { from: 119, to: 158, lines: ["ya no", "vienen."] },
  { from: 158, to: 197, lines: ["¿Se te van?"] },
  { from: 197, to: 257, lines: ["¿O ni siquiera", "llegan?"] },
  { from: 257, to: 282, lines: ["En MJS"] },
  { from: 282, to: 347, lines: ["buscamos la raíz", "del problema."] },
  { from: 347, to: 388, lines: ["Analizamos", "cómo llegan"] },
  { from: 388, to: 410, lines: ["tus clientes"] },
  { from: 410, to: 455, lines: ["y por qué", "se van."] },
  { from: 455, to: 498, lines: ["Y cambiamos", "el camino:"] },
  { from: 498, to: 528, lines: ["cómo los", "atraes"] },
  { from: 528, to: 581, lines: ["y cómo los", "mantienes."] },
  { from: 581, to: 606, lines: ["Después,"] },
  { from: 606, to: 634, lines: ["tu marca:"] },
  { from: 634, to: 681, lines: ["para que te", "elijan a ti,"] },
  { from: 681, to: 737, lines: ["y no al gimnasio", "de al lado."] },
  { from: 737, to: 792, lines: ["Somos MJS."] },
];

/** Tramos sin batería y golpe final, en segundos. */
export const MUSIC = {
  breaks: [
    [3, 8.5],
    [19, 20],
  ],
  end: 25,
};

/** Efectos de sonido: [frame, tipo, volumen]. */
export const CUES: [number, "pop" | "whoosh" | "tick" | "thud", number][] = [
  ...[0, 1, 2, 3, 4, 5].map((i): [number, "pop", number] => [
    12 + i * 7,
    "pop",
    0.5,
  ]),
  [92, "whoosh", 0.8],
  [160, "whoosh", 0.7],
  [258, "whoosh", 0.9],
  [308, "pop", 0.4],
  [354, "pop", 0.4],
  [418, "pop", 0.5],
  [466, "whoosh", 0.7],
  [477, "thud", 0.9],
  ...[0, 1, 2, 3, 4, 5].map((i): [number, "pop", number] => [
    516 + i * 10,
    "pop",
    0.45,
  ]),
  [588, "whoosh", 0.9],
  [600, "thud", 0.7],
  [608, "pop", 0.7],
  [668, "pop", 0.8],
  [707, "whoosh", 1],
  [749, "thud", 1],
  ...T.arrive.map((f): [number, "pop", number] => [f + 9, "pop", 0.7]),
];

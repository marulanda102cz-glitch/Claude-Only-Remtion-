import type { Subtitle } from "../mjs-marca/kit/Subtitles";

/** Todos los tiempos del video, en frames a 30 fps, ajustados a voz.json. */
export const DURATION = 870;

/** Ventana de cada transformación del objeto protagonista. */
export const M = {
  question: [156, 176],
  core: [212, 230],
  pin: [292, 314],
  lens: [379, 401],
  lens2: [424, 438],
  lens3: [450, 464],
  gear: [476, 498],
  /** El engranaje se vuelve un disco de pesas mientras rueda. */
  roll: [642, 674],
  logo: [683, 705],
} as const;

export const T = {
  /** Se arranca la hoja de enero y queda marzo. */
  flip: [86, 98],
  leave: 116,
  hook: [164, 184],
  hookOut: [206, 216],
  peopleOut: [202, 222],
  split: [231, 245],
  join: [270, 288],
  customers: 340,
  drain: [404, 440],
  spinStart: 500,
  brake: [574, 588],
  spinFast: 630,
  message: 524,
  jump: 604,
  floorIn: [592, 624],
  floorOut: [702, 720],
  tagline: 755,
  arrive: [757, 766, 775, 784],
  services: 794,
} as const;

export const SUBTITLES: Subtitle[] = [
  { from: 0, to: 26, lines: ["Enero:"] },
  { from: 26, to: 55, lines: ["tu gimnasio,"] },
  { from: 55, to: 92, lines: ["lleno."] },
  { from: 92, to: 121, lines: ["Marzo:"] },
  { from: 121, to: 167, lines: ["ya no", "vienen."] },
  { from: 167, to: 227, lines: ["¿Sabes por qué", "se fueron?"] },
  { from: 227, to: 249, lines: ["En MJS"] },
  { from: 249, to: 314, lines: ["juntamos", "tres cosas."] },
  { from: 314, to: 338, lines: ["Marketing,"] },
  { from: 338, to: 400, lines: ["para que lleguen", "a tu gimnasio."] },
  { from: 400, to: 430, lines: ["Inteligencia,"] },
  { from: 430, to: 497, lines: ["para ver quién", "está por irse."] },
  { from: 497, to: 523, lines: ["Y sistemas,"] },
  { from: 523, to: 587, lines: ["para escribirles", "a tiempo."] },
  { from: 587, to: 631, lines: ["Primero", "entendemos."] },
  { from: 631, to: 692, lines: ["Después", "movemos."] },
  { from: 692, to: 752, lines: ["Somos MJS."] },
];

/** Tramos sin batería y golpe final, en segundos. */
export const MUSIC = {
  breaks: [
    [3, 7.5],
    [19.5, 21],
  ],
  end: 23.5,
};

/** Efectos de sonido: [frame, tipo, volumen]. */
export const CUES: [number, "pop" | "whoosh" | "tick" | "thud", number][] = [
  ...[0, 1, 2, 3, 4, 5].map((i): [number, "pop", number] => [
    12 + i * 7,
    "pop",
    0.5,
  ]),
  [92, "whoosh", 0.8],
  [166, "whoosh", 0.7],
  [231, "pop", 0.8],
  [286, "thud", 0.6],
  [303, "whoosh", 0.9],
  [314, "thud", 0.7],
  [390, "whoosh", 0.9],
  [436, "pop", 0.5],
  [462, "pop", 0.5],
  [487, "whoosh", 0.9],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): [number, "tick", number] => [
    502 + i * 9,
    "tick",
    0.6,
  ]),
  ...[0, 1, 2, 3].map((i): [number, "pop", number] => [
    T.message + 11 + i * 8,
    "pop",
    0.7,
  ]),
  [660, "whoosh", 1],
  [704, "thud", 1],
  ...T.arrive.map((f): [number, "pop", number] => [f + 9, "pop", 0.7]),
];

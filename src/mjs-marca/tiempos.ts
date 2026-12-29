import type { Subtitle } from "./kit/Subtitles";

/** Todos los tiempos del video, en frames a 30 fps, ajustados a voz.json. */
export const DURATION = 840;

/** Ventana de cada transformación del objeto protagonista. */
export const M = {
  mega: [22, 36],
  stamp: [47, 61],
  question: [100, 116],
  core: [184, 200],
  pin: [262, 284],
  lens: [341, 363],
  lens2: [378, 392],
  lens3: [408, 422],
  gear: [437, 459],
  roll: [610, 644],
  /** Los dientes se guardan antes de partirse en letras. */
  disc: [644, 654],
  logo: [654, 676],
} as const;

export const T = {
  clutter: 60,
  hollow: [108, 124],
  hook: [108, 126],
  hookOut: [180, 190],
  clutterOut: [176, 196],
  split: [201, 215],
  join: [242, 260],
  customers: 300,
  spinStart: 462,
  brake: [538, 552],
  spinFast: 594,
  floorIn: [560, 600],
  floorOut: [672, 690],
  tagline: 719,
  arrive: [722, 731, 740, 749],
  services: 756,
} as const;

export const SUBTITLES: Subtitle[] = [
  { from: 0, to: 32, lines: ["Publicas."] },
  { from: 32, to: 55, lines: ["Pautas."] },
  { from: 55, to: 106, lines: ["Haces", "promociones."] },
  { from: 106, to: 137, lines: ["¿Y qué de", "todo eso"] },
  { from: 137, to: 197, lines: ["está", "funcionando?"] },
  { from: 197, to: 220, lines: ["En MJS"] },
  { from: 220, to: 282, lines: ["juntamos", "tres cosas."] },
  { from: 282, to: 307, lines: ["Marketing,"] },
  { from: 307, to: 362, lines: ["para que", "te encuentren."] },
  { from: 362, to: 392, lines: ["Inteligencia,"] },
  { from: 392, to: 458, lines: ["para entender", "a tus clientes."] },
  { from: 458, to: 498, lines: ["Y sistemas,"] },
  { from: 498, to: 554, lines: ["para que todo", "trabaje junto."] },
  { from: 554, to: 596, lines: ["Primero", "entendemos."] },
  { from: 596, to: 659, lines: ["Después", "movemos."] },
  { from: 659, to: 717, lines: ["Somos MJS."] },
];

/** Tramos sin batería y golpe final, en segundos. */
export const MUSIC = {
  breaks: [
    [3.5, 6.5],
    [18.5, 20],
  ],
  end: 22.5,
};

/** Efectos de sonido: [frame, tipo, volumen]. Los lee scripts/make-mjs-audio.mjs. */
export const CUES: [number, "pop" | "whoosh" | "tick" | "thud", number][] = [
  [8, "pop", 0.8],
  [30, "whoosh", 0.5],
  [38, "pop", 0.7],
  [55, "whoosh", 0.5],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): [number, "pop", number] => [
    T.clutter + i * 4,
    "pop",
    0.45,
  ]),
  [110, "whoosh", 0.7],
  [201, "pop", 0.8],
  [258, "thud", 0.6],
  [273, "whoosh", 0.9],
  [284, "thud", 0.7],
  [352, "whoosh", 0.9],
  [390, "pop", 0.5],
  [420, "pop", 0.5],
  [448, "whoosh", 0.9],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): [number, "tick", number] => [
    464 + i * 9,
    "tick",
    0.7,
  ]),
  [630, "whoosh", 1],
  [674, "thud", 1],
  ...T.arrive.map((f): [number, "pop", number] => [f + 9, "pop", 0.7]),
];

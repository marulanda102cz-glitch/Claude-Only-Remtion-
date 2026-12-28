import type { Subtitle } from "./kit/Subtitles";

/** Tiempos de "El balde" a 30 fps, ajustados a la voz (assets/balde/voz.json). */
export const DURATION = 600;

export const NEGRO = "#0A0A0A";
/** Rojo de MJS: solo en el hueco y en el cierre. */
export const ROJO = "#B00500";
/** Sobre negro el rojo de marca se apaga; el hueco usa uno más encendido. */
export const ROJO_HUECO = "#F0180C";

export const T = {
  /** La cámara se aleja del hueco y aparece el personaje. */
  pullOut: [82, 108],
  /** Cada jarra se vacía en su ventana, cada vez más rápido. */
  pours: [
    [138, 178],
    [206, 230],
    [242, 260],
    [269, 283],
    [290, 302],
  ],
  /** Clientes que se escapan con el agua. */
  people: [150, 296],
  /** Todo se detiene. */
  dry: [302, 332],
  jugDown: [303, 313],
  walk: [311, 352],
  turn: [350, 356],
  crouch: [353, 366],
  zoomIn: [342, 368],
  /** El hueco se marca en rojo con la palabra "hueco". */
  redHole: 362,
  lensIn: [391, 418],
  lensOut: [448, 461],
  plug: [458, 473],
  rise: [474, 514],
  zoomOut: [476, 506],
  standUp: [490, 506],
  flood: [510, 534],
  logo: 524,
} as const;

export const SUBTITLES: Subtitle[] = [
  { from: 0, to: 90, lines: ["¿Cuántos clientes", "no volvieron?"] },
  { from: 90, to: 146, lines: ["Balde:", "tu negocio."] },
  { from: 146, to: 208, lines: ["Agua:", "tus clientes."] },
  { from: 208, to: 244, lines: ["Más agua."] },
  { from: 244, to: 308, lines: ["Mismo nivel."] },
  { from: 308, to: 388, lines: ["Traer más clientes", "no tapa el hueco."] },
  { from: 388, to: 452, lines: ["Buscamos", "el hueco."] },
  { from: 452, to: 512, lines: ["Te mostramos", "la prueba."] },
  {
    from: 512,
    to: DURATION,
    lines: ["Escríbenos qué le", "pasa a tu negocio."],
  },
];

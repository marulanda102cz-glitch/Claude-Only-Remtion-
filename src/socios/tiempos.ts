/** Todos los tiempos del video, en frames a 30 fps, ajustados a assets/socios/voz.json. */
import type { Subtitle } from "./kit/Subtitles";

export const DURATION = 1365;

/** Ventana de cada transformación del objeto protagonista. */
export const MORPH = {
  discoACalendario: [84, 106],
  calendarioATarjeta: [216, 238],
  tarjetaALista: [446, 468],
  listaACausas: [624, 650],
  causasABanco: [1049, 1073],
  bancoALogo: [1147, 1168],
} as const;

/** Levantamientos de la escena 1: terminan arriba justo antes de la transformación. */
export const LEVANTA = { fin: 84, ciclo: 30.5 };

export const CAL = {
  in: 105,
  semana2: 133,
  semana3: 192,
  out: [209, 216],
  vacia: [194, 209],
} as const;

export const COBRO = {
  in: 237,
  /** Cada mes la tarjeta toca el datáfono; el último no pasa. */
  toques: [258, 284, 310],
  falla: 419,
  out: [439, 446],
} as const;

export const LISTA = {
  in: 467,
  lupa: [482, 532],
  paga: 546,
  cuenta: [560, 582],
  resalta: 582,
  out: [617, 624],
} as const;

/** Cada causa vacía su tarjeta; cada acción la vuelve a llenar. */
export const CAUSAS = {
  vacia: [651, 696, 747],
  llena: [881, 929, 995],
  aviso: 812,
  out: [1042, 1049],
} as const;

export const FINAL = {
  camina: [1071, 1118],
  gira: [1118, 1124],
  sienta: [1122, 1136],
  suelo: [1140, 1152],
  lema: 1218,
  sigue: 1290,
} as const;

export const SUBTITLES: Subtitle[] = [
  { from: 0, to: 46, lines: ["Sofía venía", "al gimnasio"] },
  { from: 46, to: 104, lines: ["cuatro veces", "por semana."] },
  { from: 104, to: 132, lines: ["Después,"] },
  { from: 132, to: 164, lines: ["dos."] },
  { from: 164, to: 192, lines: ["Después,"] },
  { from: 192, to: 239, lines: ["ninguna."] },
  { from: 239, to: 290, lines: ["Pero seguía", "pagando."] },
  { from: 290, to: 311, lines: ["Por eso"] },
  { from: 311, to: 362, lines: ["nadie", "lo notó."] },
  { from: 362, to: 397, lines: ["Hasta que", "un día,"] },
  { from: 397, to: 418, lines: ["el cobro"] },
  { from: 418, to: 467, lines: ["no pasó."] },
  { from: 467, to: 494, lines: ["En MJS"] },
  { from: 494, to: 539, lines: ["lo buscamos", "antes."] },
  { from: 539, to: 566, lines: ["Quién paga"] },
  { from: 566, to: 607, lines: ["y lleva", "catorce días"] },
  { from: 607, to: 650, lines: ["sin venir."] },
  { from: 650, to: 695, lines: ["¿Nadie", "le escribió?"] },
  { from: 695, to: 746, lines: ["¿Se le complicó", "la semana?"] },
  { from: 746, to: 797, lines: ["¿Le falló", "la tarjeta?"] },
  { from: 797, to: 838, lines: ["Encontramos", "la causa"] },
  { from: 838, to: 879, lines: ["y actuamos", "ahí."] },
  { from: 879, to: 926, lines: ["Un mensaje", "a tiempo."] },
  { from: 926, to: 952, lines: ["Una pausa"] },
  { from: 952, to: 992, lines: ["en vez de", "una baja."] },
  { from: 992, to: 1026, lines: ["Un pago fácil"] },
  { from: 1026, to: 1070, lines: ["de arreglar."] },
  { from: 1070, to: 1113, lines: ["Para que Sofía", "vuelva"] },
  { from: 1113, to: 1148, lines: ["antes", "de irse."] },
  // "Somos MJS" no lleva subtítulo: lo dice el logo.
];

import { CAP, LETTERS, LOGO_ADVANCE } from "./logoPlaceholder";
import { bend, circle, ribbon, roundedRect, stampShape, stampSlice, type Pt } from "./shapes";
import { RED, WHITE } from "./theme";
import { MORPH, S5, S6, S7 } from "./timing";

export type MorphState = {
  id: string;
  /** Contorno alrededor de 0,0. Casi siempre una pieza; la gráfica y la silla tienen varias. */
  parts: string[];
  /** Cómo se parte el objeto anterior para llegar a estas piezas, si no es una a una. */
  from?: string[];
  /** Piezas que se doblan en vez de ir punto a punto, por índice. */
  bends?: Record<number, (p: number) => string>;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  /** Ventana en la que el objeto anterior se convierte en este. */
  window: readonly [number, number];
};

export const TABLE = { x: 640, y: 1012, w: 500, h: 40 };
export const SHEET = { x: 540, y: 880, w: 430, h: 470 };
export const SCREEN = { x: 540, y: 925, w: 340, h: 550 };
export const PLATE_R = 122;
export const STAMP = { x: 540, y: 885, r: 222 };
export const CLOCK = { x: 540, y: 890, r: 240, hand: 168, tail: 34 };
/** La ruta: cuatro puntos en vertical. "Espera" es el objeto protagonista. */
export const ROUTE = { x: 330, y: [810, 1006, 1202, 1398], r: 46, hollow: 27 };
export const TRAY = { w: 270, h: 24, carry: { x: 660, y: 1090 }, served: { x: 545, y: 1213 } };
export const SERVICE = { x: 540, y: 1010, r: 250 };
export const PLAY = { w: 540, h: 380 };
export const CHAIR = { x: 620, y: 1430, s: 0.92 };
export const LOGO = { x: 540, y: 1192, cap: 340 };

/** Barras de la gráfica, de izquierda a derecha, con la base en y = 280. */
const BAR = { w: 116, gap: 32, base: 280, h: [150, 260, 390, 560] };
const bars = BAR.h.map((h, i) => {
  const x = (i - 1.5) * (BAR.w + BAR.gap) - BAR.w / 2;
  return { l: x, r: x + BAR.w, t: BAR.base - h, b: BAR.base };
});

/** Sello partido en cuatro tajadas que se separan y crecen hasta ser barras. */
const SEAL = { r: SERVICE.r, waves: 24, depth: 24 };
const SLICES = [0, 1, 2, 3].map((i) => {
  const cut = (k: number) => Math.acos(1 - k / 2);
  return stampSlice(SEAL.r, SEAL.waves, SEAL.depth, cut(i), cut(i + 1));
});
const BARS_BY_TOP = bars.map(({ l, r, t, b }) => ribbon([[l, t], [r, t]], [[l, b], [r, b]]));

/** Silla de perfil mirando a la izquierda: la misma de src props/Chair, en espejo. */
const chair = (pts: [number, number][]): Pt[] => pts.map(([x, y]) => [-x * CHAIR.s, y * CHAIR.s]);
const LEG = { a: chair([[98, 0], [86, -160]]), b: chair([[74, 0], [60, -160]]) };
const SEAT = { a: chair([[-146, -182], [92, -182]]), b: chair([[-146, -152], [92, -152]]) };
const BACK = { a: chair([[-160, -470], [-146, -160]]), b: chair([[-132, -470], [-118, -160]]) };
const BACK_LEG = { a: chair([[-146, -160], [-154, 0]]), b: chair([[-118, -160], [-130, 0]]) };

/**
 * De barras a silla, en orden: pata de adelante, asiento, pata de atrás y, la más
 * alta, respaldo. Las barras se recorren igual que la pieza a la que llegan.
 */
const BARS_TO_CHAIR = [
  ribbon([[bars[0].l, bars[0].b], [bars[0].l, bars[0].t]], [[bars[0].r, bars[0].b], [bars[0].r, bars[0].t]]),
  ribbon([[bars[1].r, bars[1].t], [bars[1].l, bars[1].t]], [[bars[1].r, bars[1].b], [bars[1].l, bars[1].b]]),
  ribbon([[bars[2].r, bars[2].t], [bars[2].r, bars[2].b]], [[bars[2].l, bars[2].t], [bars[2].l, bars[2].b]]),
  ribbon([[bars[3].r, bars[3].t], [bars[3].r, bars[3].b]], [[bars[3].l, bars[3].t], [bars[3].l, bars[3].b]]),
];
const CHAIR_PARTS = [LEG, SEAT, BACK_LEG, BACK].map(({ a, b }) => ribbon(a, b));

/** Para el logo, respaldo y pata de atrás son una sola pieza: la que se dobla en J. */
const BACK_AND_LEG: [Pt[], Pt[]] = [
  [...BACK.a, BACK_LEG.a[1]],
  [...BACK.b, BACK_LEG.b[1]],
];
const CHAIR_TO_LOGO = [
  ribbon([LEG.a[1], LEG.b[1]], [LEG.a[0], LEG.b[0]]),
  ribbon(SEAT.a, SEAT.b), ribbon(BACK_AND_LEG[0], BACK_AND_LEG[1]),
];
const LOGO_SIDES = LETTERS.map(({ x, sides }) => {
  const k = LOGO.cap / CAP;
  const side = (s: string): Pt[] =>
    s.split(" ").map((p) => {
      const [px, py] = p.split(",").map(Number);
      return [(x + px - LOGO_ADVANCE / 2) * k, -py * k];
    });
  return [side(sides[0]), side(sides[1])] as const;
});
const LOGO_PARTS = LOGO_SIDES.map(([a, b]) => ribbon(a, b));

/**
 * Cambios de color. Nunca hay tonos intermedios: el color nuevo crece sobre el
 * anterior, desde el centro o desde el piso.
 */
export const TINTS = [
  { color: RED, window: S5.red, grow: "center" },
  { color: WHITE, window: S6.white, grow: "center" },
  { color: RED, window: S7.red, grow: "floor" },
] as const;

/** Vida completa del objeto protagonista. Un solo lugar para ajustarla. */
export const MORPH_STATES: MorphState[] = [
  {
    id: "table",
    parts: [roundedRect(TABLE.w, TABLE.h, 12)],
    x: TABLE.x,
    y: TABLE.y,
    scale: 1,
    rotation: 0,
    window: [0, 0],
  },
  {
    id: "sheet",
    parts: [roundedRect(SHEET.w, SHEET.h, 22)],
    x: SHEET.x,
    y: SHEET.y,
    scale: 1,
    rotation: 0,
    window: MORPH.tableToSheet,
  },
  {
    id: "screen",
    parts: [roundedRect(SCREEN.w, SCREEN.h, 30)],
    x: SCREEN.x,
    y: SCREEN.y,
    scale: 1,
    rotation: 0,
    window: MORPH.sheetToScreen,
  },
  {
    id: "plate",
    parts: [circle(PLATE_R)],
    x: SCREEN.x,
    y: SCREEN.y,
    scale: 1,
    rotation: 0,
    window: MORPH.screenToPlate,
  },
  {
    id: "stamp",
    parts: [stampShape(STAMP.r, 24, 22)],
    x: STAMP.x,
    y: STAMP.y,
    scale: 1,
    rotation: -10,
    window: MORPH.plateToStamp,
  },
  {
    id: "clock",
    parts: [circle(CLOCK.r)],
    x: CLOCK.x,
    y: CLOCK.y,
    scale: 1,
    rotation: 0,
    window: MORPH.stampToClock,
  },
  {
    id: "point",
    parts: [circle(ROUTE.r)],
    x: ROUTE.x,
    y: ROUTE.y[2],
    scale: 1,
    rotation: 0,
    window: MORPH.clockToPoint,
  },
  {
    id: "tray",
    parts: [roundedRect(TRAY.w, TRAY.h, 12)],
    ...TRAY.carry,
    scale: 1,
    rotation: 0,
    window: MORPH.pointToTray,
  },
  {
    id: "trayServed",
    parts: [roundedRect(TRAY.w, TRAY.h, 12)],
    ...TRAY.served,
    scale: 1,
    rotation: 0,
    window: MORPH.trayServed,
  },
  {
    id: "target",
    parts: [circle(SERVICE.r)],
    x: SERVICE.x,
    y: SERVICE.y,
    scale: 1,
    rotation: 0,
    window: MORPH.trayToTarget,
  },
  {
    id: "play",
    parts: [roundedRect(PLAY.w, PLAY.h, 92)],
    x: SERVICE.x,
    y: SERVICE.y,
    scale: 1,
    rotation: 0,
    window: MORPH.targetToPlay,
  },
  {
    id: "seal",
    parts: [stampShape(SEAL.r, SEAL.waves, SEAL.depth)],
    x: SERVICE.x,
    y: SERVICE.y,
    scale: 1,
    rotation: 0,
    window: MORPH.playToSeal,
  },
  {
    id: "bars",
    from: SLICES,
    parts: BARS_BY_TOP,
    x: SERVICE.x,
    y: SERVICE.y,
    scale: 1,
    rotation: 0,
    window: MORPH.sealToBars,
  },
  {
    id: "chair",
    from: BARS_TO_CHAIR,
    parts: CHAIR_PARTS,
    x: CHAIR.x,
    y: CHAIR.y,
    scale: 1,
    rotation: 0,
    window: MORPH.barsToChair,
  },
  {
    id: "logo",
    from: CHAIR_TO_LOGO,
    bends: { 2: bend(BACK_AND_LEG, LOGO_SIDES[2], 74) },
    parts: LOGO_PARTS,
    x: LOGO.x,
    y: LOGO.y,
    scale: 1,
    rotation: 0,
    window: MORPH.chairToLogo,
  },
];

import { circle, roundedRect, stampShape } from "./shapes";
import { WHITE } from "./theme";
import { MORPH } from "./timing";

export type MorphState = {
  id: "table" | "sheet" | "screen" | "plate" | "stamp";
  /** Contorno centrado en 0,0. */
  path: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  color: string;
  /** Ventana en la que el objeto anterior se convierte en este. */
  window: readonly [number, number];
};

export const TABLE = { x: 640, y: 1012, w: 500, h: 40 };
export const SHEET = { x: 540, y: 880, w: 430, h: 470 };
export const SCREEN = { x: 540, y: 925, w: 340, h: 550 };
export const PLATE_R = 122;
export const STAMP = { x: 540, y: 885, r: 222 };

/** Vida completa del objeto protagonista. Un solo lugar para ajustarla. */
export const MORPH_STATES: MorphState[] = [
  {
    id: "table",
    path: roundedRect(TABLE.w, TABLE.h, 12),
    x: TABLE.x,
    y: TABLE.y,
    scale: 1,
    rotation: 0,
    color: WHITE,
    window: [0, 0],
  },
  {
    id: "sheet",
    path: roundedRect(SHEET.w, SHEET.h, 22),
    x: SHEET.x,
    y: SHEET.y,
    scale: 1,
    rotation: 0,
    color: WHITE,
    window: MORPH.tableToSheet,
  },
  {
    id: "screen",
    path: roundedRect(SCREEN.w, SCREEN.h, 30),
    x: SCREEN.x,
    y: SCREEN.y,
    scale: 1,
    rotation: 0,
    color: WHITE,
    window: MORPH.sheetToScreen,
  },
  {
    id: "plate",
    path: circle(PLATE_R),
    x: SCREEN.x,
    y: SCREEN.y,
    scale: 1,
    rotation: 0,
    color: WHITE,
    window: MORPH.screenToPlate,
  },
  {
    id: "stamp",
    path: stampShape(STAMP.r, 24, 22),
    x: STAMP.x,
    y: STAMP.y,
    scale: 1,
    rotation: -10,
    color: WHITE,
    window: MORPH.plateToStamp,
  },
];

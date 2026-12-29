import {
  DISC_R,
  DISC_SLICES,
  GEAR,
  LOGO_BENDS,
  LOGO_PARTS,
  bar,
  disc,
  lens,
  pin,
} from "../mjs-marca/formas";
import { createMorph, type MorphState } from "../mjs-marca/kit/morph";
import { circle, roundedRect } from "../mjs-marca/kit/shapes";
import { M } from "./tiempos";

export type SceneId = "enero" | "camino" | "marca" | "cierre";

export const PAGE = { w: 420, h: 450 };
export const DOT_R = 56;
export const PIN = { x: 540, y: 960, r: 175, tip: 300, hole: 112 };
export const LENS = { r: 200, len: 190, half: 34, glass: 164, rotation: -40 };
/** El camino al gimnasio: le falta un tramo, y por ahí se caen los clientes. */
export const PATH = { y: 1230, h: 24, gap: [460, 640] as const, end: 1000 };
/** El disco rueda por esta línea y el logo se para en ella. */
export const FLOOR = 1100 + GEAR.outer;

const glass = {
  scene: "camino" as const,
  parts: [lens(LENS.r, LENS.len, LENS.half)],
  rotation: LENS.rotation,
};
const gapMid = (PATH.gap[0] + PATH.gap[1]) / 2;

const states: MorphState<SceneId>[] = [
  {
    id: "page",
    scene: "enero",
    parts: [roundedRect(PAGE.w, PAGE.h, 30)],
    x: 540,
    y: 1010,
    window: [0, 0],
  },
  {
    id: "question",
    scene: "enero",
    parts: [circle(DOT_R)],
    x: 540,
    y: 1330,
    window: M.question,
  },
  {
    id: "lens",
    ...glass,
    from: [disc(DOT_R)],
    x: 700,
    y: 1090,
    window: M.lens,
  },
  { id: "search", ...glass, x: 470, y: 1080, window: M.search },
  { id: "entry", ...glass, x: 230, y: 1170, window: M.entry },
  { id: "leak", ...glass, x: gapMid, y: 1250, window: M.leak },
  {
    id: "bridge",
    scene: "camino",
    parts: [bar(PATH.gap[1] - PATH.gap[0] + 8, PATH.h)],
    x: gapMid,
    y: PATH.y + PATH.h / 2,
    rotation: -90,
    window: M.bridge,
  },
  {
    id: "pin",
    scene: "marca",
    parts: [pin(PIN.r, PIN.tip)],
    x: PIN.x,
    y: PIN.y,
    window: M.pin,
  },
  {
    id: "plate",
    scene: "cierre",
    parts: [disc(DISC_R)],
    x: 540,
    y: FLOOR - DISC_R,
    window: M.roll,
  },
  {
    id: "logo",
    scene: "cierre",
    from: DISC_SLICES,
    bends: LOGO_BENDS,
    parts: LOGO_PARTS,
    x: 540,
    y: FLOOR,
    window: M.logo,
  },
];
export const morph = createMorph<SceneId>(
  ["enero", "camino", "marca", "cierre"],
  states,
);

import {
  DISC_R,
  DISC_SLICES,
  GEAR,
  LOGO_BENDS,
  LOGO_PARTS,
  disc,
  gear,
  lens,
  pin,
} from "../mjs-marca/formas";
import { createMorph, type MorphState } from "../mjs-marca/kit/morph";
import { circle, roundedRect } from "../mjs-marca/kit/shapes";
import { M } from "./tiempos";

export type SceneId = "enero" | "mapa" | "clientes" | "sistema" | "cierre";

export const CENTER = { x: 540, y: 1010 };
export const PAGE = { w: 420, h: 450 };
export const CORE_R = 104;
export const PIN = { x: 540, y: 960, r: 175, tip: 300, hole: 112 };
export const LENS = { r: 200, len: 190, half: 34, glass: 164, rotation: -40 };
/** Paradas de la lupa: cada una cae justo sobre un cliente que se está yendo. */
export const STOPS = [
  { x: 420, y: 860 },
  { x: 660, y: 1105 },
  { x: 420, y: 1350 },
];
export const HUB = { x: 540, y: 1100 };
/** El disco rueda por esta línea y el logo se para en ella. */
export const FLOOR = HUB.y + GEAR.outer;

const lensPart = [lens(LENS.r, LENS.len, LENS.half)];
const glass = {
  scene: "clientes" as const,
  parts: lensPart,
  rotation: LENS.rotation,
};

const states: MorphState<SceneId>[] = [
  {
    id: "page",
    scene: "enero",
    parts: [roundedRect(PAGE.w, PAGE.h, 30)],
    ...CENTER,
    window: [0, 0],
  },
  {
    id: "question",
    scene: "enero",
    parts: [circle(56)],
    x: 540,
    y: 1330,
    window: M.question,
  },
  {
    id: "core",
    scene: "enero",
    parts: [circle(CORE_R)],
    ...CENTER,
    window: M.core,
  },
  {
    id: "pin",
    scene: "mapa",
    from: [disc(CORE_R)],
    parts: [pin(PIN.r, PIN.tip)],
    x: PIN.x,
    y: PIN.y,
    window: M.pin,
  },
  { id: "lens", ...glass, ...STOPS[0], window: M.lens },
  { id: "lens2", ...glass, ...STOPS[1], window: M.lens2 },
  { id: "lens3", ...glass, ...STOPS[2], window: M.lens3 },
  {
    id: "gear",
    scene: "sistema",
    parts: [gear(GEAR.teeth, GEAR.outer, GEAR.inner)],
    ...HUB,
    window: M.gear,
  },
  {
    id: "plate",
    scene: "cierre",
    parts: [disc(DISC_R)],
    x: HUB.x,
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
  ["enero", "mapa", "clientes", "sistema", "cierre"],
  states,
);

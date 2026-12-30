import { createMorph, type MorphState } from "./kit/morph";
import { circle, roundedRect, stampShape } from "./kit/shapes";
import {
  DISC_R,
  GEAR,
  DISC_SLICES,
  LOGO_BENDS,
  LOGO_PARTS,
  disc,
  gear,
  horn,
  lens,
  pin,
} from "./formas";
import { M } from "./tiempos";

export type SceneId = "todo" | "mapa" | "clientes" | "sistema" | "cierre";

export const CENTER = { x: 540, y: 1040 };
export const POST = { w: 380, h: 460 };
export const HORN = { w: 340, small: 120, big: 340 };
export const DOT = { x: 540, y: 1330, r: 56 };
export const CORE_R = 92;
export const PIN = { x: 540, y: 960, r: 165, tip: 300, hole: 66 };
export const LENS = { r: 200, len: 190, half: 34, glass: 164, rotation: -40 };
/** Paradas de la lupa: cada una cae justo sobre una persona de la cuadrícula. */
export const STOPS = [
  { x: 420, y: 860 },
  { x: 660, y: 1105 },
  { x: 420, y: 1350 },
];
export const HUB = { x: 540, y: 1100 };
/** El engranaje rueda por esta línea y el logo se para en ella. */
export const FLOOR = HUB.y + GEAR.outer;

const lensPart = [lens(LENS.r, LENS.len, LENS.half)];
const gearPart = [gear(GEAR.teeth, GEAR.outer, GEAR.inner)];

const states: MorphState<SceneId>[] = [
  {
    id: "post",
    scene: "todo",
    parts: [roundedRect(POST.w, POST.h, 30)],
    ...CENTER,
    rotation: -4,
    window: [0, 0],
  },
  {
    id: "horn",
    scene: "todo",
    parts: [horn(HORN.w, HORN.small, HORN.big, 22)],
    ...CENTER,
    rotation: -12,
    window: M.mega,
  },
  {
    id: "stamp",
    scene: "todo",
    parts: [stampShape(205, 20, 24)],
    ...CENTER,
    rotation: 8,
    window: M.stamp,
  },
  {
    id: "question",
    scene: "todo",
    parts: [circle(DOT.r)],
    x: DOT.x,
    y: DOT.y,
    window: M.question,
  },
  {
    id: "core",
    scene: "todo",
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
  {
    id: "lens",
    scene: "clientes",
    parts: lensPart,
    ...STOPS[0],
    rotation: LENS.rotation,
    window: M.lens,
  },
  {
    id: "lens2",
    scene: "clientes",
    parts: lensPart,
    ...STOPS[1],
    rotation: LENS.rotation,
    window: M.lens2,
  },
  {
    id: "lens3",
    scene: "clientes",
    parts: lensPart,
    ...STOPS[2],
    rotation: LENS.rotation,
    window: M.lens3,
  },
  { id: "gear", scene: "sistema", parts: gearPart, ...HUB, window: M.gear },
  { id: "wheel", scene: "cierre", parts: gearPart, ...HUB, window: M.roll },
  {
    id: "disc",
    scene: "cierre",
    parts: [disc(DISC_R)],
    ...HUB,
    window: M.disc,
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
  ["todo", "mapa", "clientes", "sistema", "cierre"],
  states,
);

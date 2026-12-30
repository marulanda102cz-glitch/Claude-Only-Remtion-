import { CAP, LETTERS, LOGO_ADVANCE } from "../msj-promo/logoPlaceholder";
import { bend, ribbon, type Pt } from "./kit/shapes";

const N = 200;
const line = (n: number, f: (t: number) => Pt): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** Dos lados iguales en espejo, de abajo hacia arriba. */
const mirrored = (right: Pt[]) =>
  ribbon(
    right.map(([x, y]): Pt => [-x, y]),
    right,
    N,
  );
/** Arco desde `a` (radianes, 0 = abajo) hasta arriba, por la derecha. */
const arcUp = (r: number, a: number) =>
  line(80, (t): Pt => {
    const k = a + (Math.PI - a) * t;
    return [Math.sin(k) * r, Math.cos(k) * r];
  });

export const disc = (r: number) => mirrored(arcUp(r, 0));

/** Pin de mapa: cabeza de radio r y punta a `tip` por debajo del centro. */
export const pin = (r: number, tip: number) =>
  mirrored([[0, tip], ...arcUp(r, Math.acos(r / tip))]);

/** Lupa con el mango hacia abajo. */
export const lens = (r: number, len: number, half: number) =>
  mirrored([
    [0, r + len],
    [half * 0.8, r + len],
    [half, r + len - half * 0.4],
    ...arcUp(r, Math.asin(half / r)),
  ]);

/** Barra vertical de largo `len` y ancho `w`. */
export const bar = (len: number, w: number) =>
  mirrored([
    [0, len / 2],
    [w / 2, len / 2],
    [w / 2, -len / 2],
    [0, -len / 2],
  ]);

/** Megáfono: angosto a la izquierda, abierto a la derecha. Mismo orden de puntos que roundedRect. */
export const horn = (w: number, small: number, big: number, r: number) => {
  const c: Pt[] = [
    [w / 2 - r, -big / 2 + r],
    [w / 2 - r, big / 2 - r],
    [-w / 2 + r, small / 2 - r],
    [-w / 2 + r, -small / 2 + r],
  ];
  const pts = c.flatMap(([x, y], q) =>
    line(60, (t): Pt => {
      const a = -Math.PI / 2 + ((q + t) * Math.PI) / 2;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r];
    }),
  );
  return (
    pts
      .map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`)
      .join(" ") + " Z"
  );
};

/** Vértices de un engranaje, un diente centrado arriba. En sentido horario desde arriba. */
const gearPoints = (teeth: number, outer: number, inner: number): Pt[] => {
  const step = (Math.PI * 2) / teeth;
  return Array.from({ length: teeth }).flatMap((_, i) =>
    (
      [
        [-0.17, outer],
        [0.17, outer],
        [0.28, inner],
        [0.72, inner],
      ] as const
    ).map(([k, r]): Pt => {
      const a = -Math.PI / 2 + (i + k) * step;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
  );
};
export const gearPath = (teeth: number, outer: number, inner: number) =>
  gearPoints(teeth, outer, inner)
    .map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(" ") + " Z";

/** Medio contorno derecho del engranaje, de abajo hacia arriba. Pide un número par de dientes. */
const gearRight = (teeth: number, outer: number, inner: number): Pt[] => {
  const right = gearPoints(teeth, outer, inner).filter(([x]) => x > 0.01);
  return [
    [0, outer],
    ...right.sort((a, b) => Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])),
    [0, -outer],
  ];
};
export const gear = (teeth: number, outer: number, inner: number) =>
  mirrored(gearRight(teeth, outer, inner));

export const GEAR = { teeth: 12, outer: 210, inner: 168 };
export const LOGO_CAP = 340;

/** El engranaje sin dientes, justo antes de partirse. */
export const DISC_R = 190;
const rim = (x: number) => -Math.sqrt(Math.max(0, DISC_R ** 2 - x ** 2));

/** Tajada vertical entre dos x: los lados izquierdo y derecho, de arriba a abajo. */
const slice = (x0: number, x1: number) => {
  const mid = (x0 + x1) / 2;
  const side = (x: number): Pt[] => {
    const top = line(
      12,
      (t): Pt => [mid + (x - mid) * t, rim(mid + (x - mid) * t)],
    );
    return [...top, ...[...top].reverse().map(([a, b]): Pt => [a, -b])];
  };
  return { left: side(x0), right: side(x1) };
};

const third = (DISC_R * 2) / 3;
const first = line(
  24,
  (t): Pt => [-DISC_R + third * t, rim(-DISC_R + third * t)],
);
const toM = [first, first.map(([x, y]): Pt => [x, -y])] as const;
const j = slice(-third / 2, third / 2);
const s = slice(third / 2, DISC_R);
const toJ = [j.right, j.left] as const;
const toS = [s.left, s.right] as const;

const letters = LETTERS.map(({ x, sides }) => {
  const k = LOGO_CAP / CAP;
  const side = (text: string): Pt[] =>
    text.split(" ").map((p) => {
      const [px, py] = p.split(",").map(Number);
      return [(x + px - LOGO_ADVANCE / 2) * k, -py * k];
    });
  return [side(sides[0]), side(sides[1])] as const;
});

/** El disco partido en tres y las tres letras a las que llega. */
export const DISC_SLICES = [toM, toJ, toS].map(([a, b]) =>
  ribbon([...a], [...b]),
);
export const LOGO_PARTS = letters.map(([a, b]) => ribbon(a, b));
export const LOGO_BENDS = {
  1: bend([...toJ] as [Pt[], Pt[]], letters[1], 30),
  2: bend([...toS] as [Pt[], Pt[]], letters[2], 90),
};

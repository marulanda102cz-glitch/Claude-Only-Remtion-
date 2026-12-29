/**
 * Contornos del objeto protagonista. Todos comparten el mismo esquema de puntos:
 * cuatro esquinas de Q puntos, en el mismo orden y desde el mismo lugar. Así, al
 * interpolar, cada esquina viaja hacia su esquina y la forma intermedia no se cruza.
 */
const Q = 61;

const toPath = (pts: [number, number][]) =>
  pts
    .map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(" ") + " Z";

const corners = (
  point: (quadrant: number, angle: number) => [number, number],
) => {
  const pts: [number, number][] = [];
  for (let q = 0; q < 4; q++) {
    for (let i = 0; i < Q; i++) {
      // Empieza en el extremo superior de la esquina superior derecha, sentido horario.
      pts.push(point(q, -Math.PI / 2 + ((q + i / (Q - 1)) * Math.PI) / 2));
    }
  }
  return toPath(pts);
};

const SX = [1, 1, -1, -1];
const SY = [-1, 1, 1, -1];

export const roundedRect = (w: number, h: number, r: number) =>
  corners((q, a) => [
    SX[q] * (w / 2 - r) + Math.cos(a) * r,
    SY[q] * (h / 2 - r) + Math.sin(a) * r,
  ]);

export type Pt = readonly [number, number];

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Reparte n puntos a lo largo de una línea sin perder sus esquinas. */
const resample = (line: Pt[], n: number): Pt[] => {
  const at = [0];
  for (let i = 1; i < line.length; i++)
    at.push(at[i - 1] + dist(line[i - 1], line[i]));
  const total = at[at.length - 1];
  const out: Pt[] = Array.from({ length: n }, (_, k) => {
    const d = (k / (n - 1)) * total;
    let i = 1;
    while (i < line.length - 1 && at[i] < d) i++;
    const t = at[i] === at[i - 1] ? 0 : (d - at[i - 1]) / (at[i] - at[i - 1]);
    return [
      line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t,
      line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t,
    ];
  });
  for (let i = 1; i < line.length - 1; i++) {
    const a = Math.atan2(
      line[i][1] - line[i - 1][1],
      line[i][0] - line[i - 1][0],
    );
    const b = Math.atan2(
      line[i + 1][1] - line[i][1],
      line[i + 1][0] - line[i][0],
    );
    if (Math.abs(Math.sin((b - a) / 2)) > 0.22)
      out[Math.round((at[i] / total) * (n - 1))] = line[i];
  }
  return out;
};

/** Pieza alargada definida por sus dos lados, recorridos en el mismo sentido. */
export const ribbon = (a: Pt[], b: Pt[], n = 90) =>
  toPath(
    [...resample(a, n), ...resample(b, n).reverse()].map(([x, y]) => [x, y]),
  );

type Sides = readonly [Pt[], Pt[]];

/** Ángulos seguidos a lo largo de la pieza, sin saltos de vuelta completa. */
const unwrap = (angles: number[]) => {
  const out = [angles[0]];
  for (let i = 1; i < angles.length; i++) {
    const turn = angles[i] - angles[i - 1];
    out.push(
      out[i - 1] + turn - Math.round(turn / (Math.PI * 2)) * Math.PI * 2,
    );
  }
  return out;
};

const spine = ([a, b]: Sides, n: number) => {
  const pa = resample(a, n);
  const pb = resample(b, n);
  const mid = pa.map(
    (p, i): Pt => [(p[0] + pb[i][0]) / 2, (p[1] + pb[i][1]) / 2],
  );
  const steps = mid
    .slice(1)
    .map((p, i) => [p[0] - mid[i][0], p[1] - mid[i][1]] as const);
  return {
    start: mid[0],
    length: steps.map(([x, y]) => Math.hypot(x, y)),
    heading: unwrap(steps.map(([x, y]) => Math.atan2(y, x))),
    half: pa.map((p, i) => dist(p, pb[i]) / 2),
    across: unwrap(
      pa.map((p, i) => Math.atan2(p[1] - pb[i][1], p[0] - pb[i][0])),
    ),
  };
};

/** Suma vueltas completas para que cada tramo gire lo menos posible. */
const nearest = (angles: number[], to: number[]) => {
  const gap = angles.reduce((sum, a, i) => sum + a - to[i], 0) / angles.length;
  const turns = Math.round(gap / (Math.PI * 2)) * Math.PI * 2;
  return angles.map((a) => a - turns);
};

/**
 * Dobla una pieza hasta otra girando cada tramo, como un alambre. Para giros en U,
 * donde ir en línea recta de punto a punto cruzaría los dos lados. `clearance` la
 * aparta hacia la derecha por el camino, sobre todo al final, para no tocar a su vecina.
 */
export const bend = (from: Sides, to: Sides, clearance = 0, n = 90) => {
  const f = spine(from, n);
  const end = spine(to, n);
  const t = {
    ...end,
    heading: nearest(end.heading, f.heading),
    across: nearest(end.across, f.across),
  };
  return (p: number) => {
    const at = (a: number, b: number) => a + (b - a) * p;
    let x = at(f.start[0], t.start[0]) + Math.sin(p * p * Math.PI) * clearance;
    let y = at(f.start[1], t.start[1]);
    const left: [number, number][] = [];
    const right: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const h = at(f.half[i], t.half[i]);
      const c = at(f.across[i], t.across[i]);
      left.push([x + Math.cos(c) * h, y + Math.sin(c) * h]);
      right.push([x - Math.cos(c) * h, y - Math.sin(c) * h]);
      if (i < n - 1) {
        const l = at(f.length[i], t.length[i]);
        const a = at(f.heading[i], t.heading[i]);
        x += Math.cos(a) * l;
        y += Math.sin(a) * l;
      }
    }
    return toPath([...left, ...right.reverse()]);
  };
};

/** Tajada vertical de un sello, entre dos ángulos medidos desde la izquierda. */
export const stampSlice = (
  r: number,
  waves: number,
  depth: number,
  from: number,
  to: number,
) => {
  const arc = (side: 1 | -1): Pt[] =>
    Array.from({ length: 60 }, (_, i) => {
      const a = from + ((to - from) * i) / 59;
      const rr = r - depth / 2 + (depth / 2) * Math.cos(a * waves);
      return [-Math.cos(a) * rr, side * Math.sin(a) * rr];
    });
  return ribbon(arc(-1), arc(1));
};

export const circle = (r: number) => roundedRect(r * 2, r * 2, r);

/** Círculo con borde ondulado, como un sello de oferta. */
export const stampShape = (r: number, waves: number, depth: number) =>
  corners((_, a) => {
    const rr = r - depth / 2 + (depth / 2) * Math.cos(a * waves);
    return [Math.cos(a) * rr, Math.sin(a) * rr];
  });

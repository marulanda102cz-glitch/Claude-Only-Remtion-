/**
 * Contornos del objeto protagonista. Todos comparten el mismo esquema de puntos:
 * cuatro esquinas de Q puntos, en el mismo orden y desde el mismo lugar. Así, al
 * interpolar, cada esquina viaja hacia su esquina y la forma intermedia no se cruza.
 */
const Q = 61;

const toPath = (pts: [number, number][]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`).join(" ") + " Z";

const corners = (point: (quadrant: number, angle: number) => [number, number]) => {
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

export const circle = (r: number) => roundedRect(r * 2, r * 2, r);

/** Círculo con borde ondulado, como un sello de oferta. */
export const stampShape = (r: number, waves: number, depth: number) =>
  corners((_, a) => {
    const rr = r - depth / 2 + (depth / 2) * Math.cos(a * waves);
    return [Math.cos(a) * rr, Math.sin(a) * rr];
  });

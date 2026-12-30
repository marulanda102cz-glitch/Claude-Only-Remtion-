/** Vida completa del objeto protagonista: disco → calendario → tarjeta → lista → tres causas → banco → MJS. */
import { CAP, LETTERS, LOGO_ADVANCE } from "../msj-promo/logoPlaceholder";
import { EASE_IN, EASE_OUT, mix, ramp } from "./kit/anim";
import { createMorph } from "./kit/morph";
import { bend, circle, ribbon, roundedRect, type Pt } from "./kit/shapes";
import { COBRO, LEVANTA, MORPH } from "./tiempos";

export const DISCO = { x: 570, y: 1139, r: 158, baja: 233 };
export const CALENDARIO = { x: 540, y: 858, w: 680, h: 424 };
export const TARJETA = { x: 540, y: 800, w: 480, h: 300 };
export const HOJA = { x: 540, y: 1040, w: 690, h: 780 };
export const CAUSA = {
  w: 820,
  h: 240,
  y: [-270, 0, 270],
  centro: { x: 540, y: 1075 },
};
export const BANCO = { x: 640, y: 1430, s: 0.92 };
export const LOGO = { x: 540, y: 1192, cap: 340 };

type Sides = [Pt[], Pt[]];
/** Mitad de la punta inicial, lado largo y mitad de la punta final. */
type Lado = [Pt[], Pt[], Pt[]];

const reparte = (linea: Pt[], n: number): Pt[] => {
  const largo = linea
    .slice(1)
    .map((q, i) => Math.hypot(q[0] - linea[i][0], q[1] - linea[i][1]));
  const total = largo.reduce((x, y) => x + y, 0);
  return Array.from({ length: n }, (_, k) => {
    let d = (k / (n - 1)) * total;
    let i = 0;
    while (i < largo.length - 1 && d > largo[i]) d -= largo[i++];
    const t = Math.min(1, d / (largo[i] || 1));
    return [
      mix(linea[i][0], linea[i + 1][0], t),
      mix(linea[i][1], linea[i + 1][1], t),
    ];
  });
};
/** Contorno con puntos fijos por tramo: cada esquina viaja a su esquina y nada queda en pico. */
const pieza = ([a, b]: [Lado, Lado]) => {
  const lado = ([p, l, q]: Lado) => [
    ...reparte(p, 16),
    ...reparte(l, 61),
    ...reparte(q, 16),
  ];
  return (
    [...lado(a), ...lado(b).reverse()]
      .map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`)
      .join(" ") + " Z"
  );
};
/** Pieza recta, sin esquinas redondeadas, a partir de sus dos lados largos. */
const recta = ([a, b]: Sides): [Lado, Lado] => {
  const medio = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const ini = medio(a[0], b[0]);
  const fin = medio(a[a.length - 1], b[b.length - 1]);
  return [a, b].map((l): Lado => [[ini, l[0]], l, [l[l.length - 1], fin]]) as [
    Lado,
    Lado,
  ];
};

/** Rectángulo de esquinas redondeadas partido en dos lados, de izquierda a derecha. */
const lados = (
  cy: number,
  w: number,
  h: number,
  rTop: number,
  rBot: number,
): [Lado, Lado] => {
  const lado = (sy: 1 | -1, r: number): Lado => {
    const arco = (sx: 1 | -1) =>
      Array.from({ length: 13 }, (_, i): Pt => {
        const a = (i / 12) * (Math.PI / 2);
        return [
          sx * (w / 2 - r + Math.cos(a) * r),
          cy + sy * (h / 2 - r + Math.sin(a) * r),
        ];
      });
    const x = w / 2 - r;
    const y = cy + sy * (h / 2);
    return [
      [[-w / 2, cy], ...arco(-1)],
      [
        [-x, y],
        [x, y],
      ],
      [...arco(1).reverse(), [w / 2, cy]],
    ];
  };
  return [lado(-1, rTop), lado(1, rBot)];
};
const alReves = ([a, b]: [Lado, Lado]) =>
  [a, b].map(
    ([p, l, q]): Lado => [[...q].reverse(), [...l].reverse(), [...p].reverse()],
  ) as [Lado, Lado];
/** El mismo rectángulo, partido en izquierda y derecha, de abajo hacia arriba. */
const parado = (cy: number, w: number, h: number, r: number) =>
  lados(0, h, w, r, r).map((l) =>
    l.map((t) => t.map(([x, y]): Pt => [y, cy - x])),
  ) as [Lado, Lado];

/** Banco de gimnasio de perfil, mirando a la izquierda, con la medida de `seated`. */
const banco = (pts: [number, number][]): Pt[] =>
  pts.map(([x, y]) => [-x * BANCO.s, y * BANCO.s]);
const PATA: Sides = [
  banco([
    [98, 0],
    [88, -145],
  ]),
  banco([
    [70, 0],
    [60, -145],
  ]),
];
const ASIENTO: Sides = [
  banco([
    [-150, -184],
    [124, -184],
  ]),
  banco([
    [-150, -136],
    [124, -136],
  ]),
];
const RESPALDO: Sides = [
  banco([
    [-188, -486],
    [-162, -160],
    [-168, 0],
  ]),
  banco([
    [-138, -486],
    [-114, -160],
    [-138, 0],
  ]),
];

const letras = LETTERS.map(({ x, sides }) => {
  const k = LOGO.cap / CAP;
  const lado = (s: string): Pt[] =>
    s.split(" ").map((p) => {
      const [px, py] = p.split(",").map(Number);
      return [(x + px - LOGO_ADVANCE / 2) * k, -py * k];
    });
  return [lado(sides[0]), lado(sides[1])] as const;
});
const A_J: Sides = [ASIENTO[1], ASIENTO[0]];
const A_S: Sides = [RESPALDO[1], RESPALDO[0]];

const tercio = HOJA.h / 3;
const R = 30;

const base = createMorph(
  ["gimnasio", "bici", "recepcion", "lista", "causas", "vuelta"],
  [
    {
      id: "disco",
      scene: "gimnasio",
      parts: [circle(DISCO.r)],
      x: DISCO.x,
      y: DISCO.y,
      window: [0, 0],
    },
    {
      id: "calendario",
      scene: "bici",
      parts: [roundedRect(CALENDARIO.w, CALENDARIO.h, R)],
      x: CALENDARIO.x,
      y: CALENDARIO.y,
      window: MORPH.discoACalendario,
    },
    {
      id: "tarjeta",
      scene: "recepcion",
      parts: [roundedRect(TARJETA.w, TARJETA.h, R)],
      x: TARJETA.x,
      y: TARJETA.y,
      window: MORPH.calendarioATarjeta,
    },
    {
      id: "lista",
      scene: "lista",
      parts: [roundedRect(HOJA.w, HOJA.h, R)],
      x: HOJA.x,
      y: HOJA.y,
      window: MORPH.tarjetaALista,
    },
    {
      id: "causas",
      scene: "causas",
      from: [
        pieza(lados(-tercio, HOJA.w, tercio, R, 1)),
        pieza(lados(0, HOJA.w, tercio, 1, 1)),
        pieza(lados(tercio, HOJA.w, tercio, 1, R)),
      ],
      parts: CAUSA.y.map((y) => pieza(lados(y, CAUSA.w, CAUSA.h, R, R))),
      ...CAUSA.centro,
      window: MORPH.listaACausas,
    },
    {
      id: "banco",
      scene: "vuelta",
      // La de abajo es la pata; la del medio, el asiento; la de arriba, el respaldo.
      from: [
        pieza(parado(CAUSA.y[2], CAUSA.w, CAUSA.h, R)),
        pieza(alReves(lados(CAUSA.y[1], CAUSA.w, CAUSA.h, R, R))),
        pieza(
          [...alReves(parado(CAUSA.y[0], CAUSA.w, CAUSA.h, R))].reverse() as [
            Lado,
            Lado,
          ],
        ),
      ],
      parts: [PATA, ASIENTO, RESPALDO].map((l) => pieza(recta(l))),
      x: BANCO.x,
      y: BANCO.y,
      window: MORPH.causasABanco,
    },
    {
      id: "logo",
      scene: "vuelta",
      from: [
        ribbon([PATA[0][1], PATA[1][1]], [PATA[0][0], PATA[1][0]]),
        ribbon(...A_J),
        ribbon(...A_S),
      ],
      bends: { 1: bend(A_J, letras[1], 105), 2: bend(A_S, letras[2], 165) },
      parts: letras.map(([a, b]) => ribbon(a, b)),
      x: LOGO.x,
      y: LOGO.y,
      window: MORPH.bancoALogo,
    },
  ],
);

/** 1 = de pie con la barra arriba; 0 = disco en el piso. */
export const arriba = (frame: number) =>
  frame >= LEVANTA.fin
    ? 1
    : (1 + Math.cos(((LEVANTA.fin - frame) / LEVANTA.ciclo) * Math.PI * 2)) / 2;

/** La tarjeta baja a tocar el datáfono y vuelve. */
const TOQUE = 128;
const toque = (frame: number) =>
  [...COBRO.toques, COBRO.falla].reduce(
    (y, at) =>
      y +
      TOQUE *
        (ramp(frame, [at - 8, at], EASE_IN) -
          ramp(frame, [at + 3, at + 13], EASE_OUT)),
    0,
  );
/** Cuando el cobro falla, la tarjeta tiembla. */
const niega = (frame: number) => {
  const t = frame - COBRO.falla;
  return t < 0 || t > 18 ? 0 : Math.sin(t * 1.5) * 24 * (1 - t / 18);
};

export const morph = {
  ...base,
  objectAt: (frame: number) => {
    const o = base.objectAt(frame);
    return {
      ...o,
      x: o.x + niega(frame),
      y: o.y + (1 - arriba(frame)) * DISCO.baja + toque(frame),
    };
  },
};

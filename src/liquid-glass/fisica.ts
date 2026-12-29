import { DURATION, ESCENAS, HEIGHT, SALTOS, WIDTH } from "./tiempos";

/**
 * Física de las ventanas. Se simula completa una sola vez, así que cada frame es
 * siempre igual sin importar en qué orden se renderice.
 *
 * Son tres resortes encadenados:
 * 1. la ventana persigue su destino y se pasa un poco;
 * 2. el estirón: se alarga en la dirección en que viaja y, al frenar, se aplasta;
 * 3. la panza: los bordes se quedan atrás del centro, como una gota.
 */
export const REBOTE = {
  /** Qué tan rápido llega y cuánto se pasa (menos amortiguación, más rebote). */
  viaje: { ritmo: 13, amortigua: 0.56 },
  tamano: { ritmo: 15, amortigua: 0.42 },
  /** El temblor de gelatina. */
  estiron: { ritmo: 23, amortigua: 0.2, fuerza: 0.000085, max: 0.28 },
  panza: { ritmo: 19, amortigua: 0.22, fuerza: 0.017, max: 78 },
};

export type Estado = {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Estirón: tensor simétrico sin traza (a = eje x/y, b = diagonal). */
  a: number;
  b: number;
  /** Panza: cuánto se atrasan los bordes. */
  lx: number;
  ly: number;
};
/** [x, y, ancho, alto] dentro de la pantalla de su escena. */
type Caja = readonly [number, number, number, number];

type Ventana = {
  /** Una caja por escena. */
  cajas: readonly [Caja, Caja, Caja, Caja];
  /** Retraso de salida por salto, para que no vayan todas pegadas. */
  retraso: readonly [number, number, number];
};

const GRANDE: Caja = [540, 850, 800, 860];
const ICONO: Caja = [540, 850, 540, 540];

/**
 * Las tres primeras viajan una encima de otra y se ven como una sola ventana,
 * hasta que en la escena 3 se separan. La cuarta es la pastilla de abajo.
 */
export const VENTANAS: Ventana[] = [
  { cajas: [GRANDE, GRANDE, [540, 900, 860, 280], ICONO], retraso: [0, 0, 0.05] },
  { cajas: [GRANDE, GRANDE, [540, 530, 860, 280], ICONO], retraso: [0, 0.07, 0.1] },
  { cajas: [GRANDE, GRANDE, [540, 1270, 860, 280], ICONO], retraso: [0, 0, 0] },
  {
    cajas: [
      [540, 1430, 400, 132],
      [540, 1430, 400, 132],
      [540, 1270, 300, 132],
      [540, 1270, 400, 132],
    ],
    retraso: [0.09, 0, 0.16],
  },
];

const PASOS = 960;
const N = Math.ceil((DURATION + 0.1) * PASOS);
const DT = 1 / PASOS;
const suave = (p: number) => {
  const c = Math.min(1, Math.max(0, p));
  return c * c * (3 - 2 * c);
};
const tope = (v: number, max: number) => max * Math.tanh(v / max);

const simular = ({ cajas, retraso }: Ventana, i: number): Float32Array => {
  const out = new Float32Array((N + 1) * 8);
  const mundo = cajas.map(([x, y, w, h], e) => [
    x + ESCENAS[e][0] * WIDTH,
    y + ESCENAS[e][1] * HEIGHT,
    w,
    h,
  ]);
  // Arranca ya en vuelo: el primer cuadro se ve en plena acción.
  const pos = [mundo[0][0] - 250, mundo[0][1] - 560, 620, 620];
  const vel = [1900, 5200, 0, 0];
  if (i === 3) {
    pos[2] = 300;
    pos[3] = 132;
  }
  const def = [0.12, 0, 0, -40];
  const dv = [0, 0, 0, 0];
  const { viaje, tamano, estiron, panza } = REBOTE;

  for (let n = 0; n <= N; n++) {
    const t = n * DT;
    out.set([pos[0], pos[1], pos[2], pos[3], ...def], n * 8);
    for (let k = 0; k < 4; k++) {
      let meta = mundo[0][k];
      SALTOS.forEach((s, e) => {
        const de = mundo[e][k];
        const a = mundo[e + 1][k];
        const t0 = s + retraso[e];
        // Coge impulso hacia atrás y sale.
        const impulso = k < 2 ? suave((t - t0 + 0.2) / 0.16) * (1 - suave((t - t0) / 0.06)) : 0;
        meta += (a - de) * suave((t - t0) / 0.13) - Math.sign(Math.round((a - de) / 500)) * 70 * impulso;
      });
      const r = k < 2 ? viaje : tamano;
      const acc = r.ritmo ** 2 * (meta - pos[k]) - 2 * r.amortigua * r.ritmo * vel[k];
      vel[k] += acc * DT;
      pos[k] += vel[k] * DT;
    }
    const [vx, vy] = vel;
    const v = Math.hypot(vx, vy) + 1e-6;
    const g = tope(v * estiron.fuerza, estiron.max) / (v * v);
    const metas = [
      (vx * vx - vy * vy) * g,
      2 * vx * vy * g,
      -tope(vx * panza.fuerza, panza.max),
      -tope(vy * panza.fuerza, panza.max),
    ];
    for (let k = 0; k < 4; k++) {
      const r = k < 2 ? estiron : panza;
      dv[k] += (r.ritmo ** 2 * (metas[k] - def[k]) - 2 * r.amortigua * r.ritmo * dv[k]) * DT;
      def[k] += dv[k] * DT;
    }
  }
  return out;
};

const pistas = VENTANAS.map(simular);

export const estadoEn = (ventana: number, t: number): Estado => {
  const n = Math.min(N, Math.max(0, Math.round(t * PASOS))) * 8;
  const [x, y, w, h, a, b, lx, ly] = pistas[ventana].subarray(n, n + 8);
  return { x, y, w, h, a, b, lx, ly };
};

/** Cámara: frena sin rebotar, para que el rebote sea solo del vidrio. */
const camara = (() => {
  const out = new Float32Array((N + 1) * 2);
  const p = [0, 0];
  const v = [0, 0];
  for (let n = 0; n <= N; n++) {
    const t = n * DT;
    out.set(p, n * 2);
    for (let k = 0; k < 2; k++) {
      let meta = 0;
      SALTOS.forEach((s, e) => {
        meta +=
          (ESCENAS[e + 1][k] - ESCENAS[e][k]) *
          (k ? HEIGHT : WIDTH) *
          suave((t - s - 0.02) / 0.16);
      });
      v[k] += (17 ** 2 * (meta - p[k]) - 2 * 17 * v[k]) * DT;
      p[k] += v[k] * DT;
    }
  }
  return out;
})();

export const camaraEn = (t: number): [number, number] => {
  const n = Math.min(N, Math.max(0, Math.round(t * PASOS))) * 2;
  // Deriva lenta: el fondo nunca se queda quieto y el vidrio lo va doblando.
  return [camara[n] + Math.sin(t * 1.1) * 14, camara[n + 1] + Math.cos(t * 0.9) * 18];
};

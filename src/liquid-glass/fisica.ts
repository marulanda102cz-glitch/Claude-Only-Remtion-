import {
  CAMARA,
  CAMARA_CORTE,
  DURATION,
  ENERO,
  GOTA,
  LOGO,
  MARZO,
  PUNTO1,
  PUNTO2,
  SERVICIOS,
  T,
} from "./tiempos";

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
  tamano: { ritmo: 14, amortigua: 0.42 },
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

/** [desde, x, y, ancho, alto, impulso]. Con impulso, retrocede un poco antes de salir. */
type Clave = readonly [number, number, number, number, number, boolean?];

/**
 * Las cuatro viajan una encima de otra y se ven como una sola gota, hasta que se
 * separan: la pastilla sale de la ventana grande y los servicios salen del punto.
 */
const ventana = (
  pastilla: boolean,
  servicio: readonly [number, number],
  [r1, r2, r3]: readonly [number, number, number],
): Clave[] => {
  const caja = (c: readonly [number, number]) =>
    pastilla
      ? ([c[0], c[1] + 585, 400, 136] as const)
      : ([c[0], c[1], 800, 860] as const);
  return [
    [T.gota1, ...PUNTO1, GOTA, GOTA],
    // La pastilla espera dentro de la ventana y se despega cuando ya abrió.
    ...(pastilla
      ? ([[T.abre1, ENERO[0], ENERO[1] + 150, 300, 136]] as Clave[])
      : []),
    [T.abre1 + (pastilla ? 0.22 : 0), ...caja(ENERO)],
    [T.salto + (pastilla ? 0.09 : 0), ...caja(MARZO), true],
    [T.gota2, ...PUNTO2, GOTA, GOTA],
    [T.abre2 + r1, SERVICIOS[0], SERVICIOS[1] + servicio[0], servicio[1], 290],
    pastilla
      ? [T.aleja + r2, LOGO[0], LOGO[1] + 100, 420, 150, true]
      : [T.aleja + r2, LOGO[0], LOGO[1], 740, 740, true],
    ...(pastilla
      ? ([[T.aleja + r3, LOGO[0], LOGO[1] + 570, 520, 168]] as Clave[])
      : []),
  ];
};

const CLAVES: Clave[][] = [
  ventana(false, [0, 860], [0, 0.05, 0]),
  ventana(false, [-375, 860], [0.05, 0.1, 0]),
  ventana(false, [375, 860], [0.1, 0, 0]),
  ventana(true, [375, 600], [0.1, 0, 0.42]),
];

const PASOS = 960;
const N = Math.ceil((DURATION + 0.1) * PASOS);
const DT = 1 / PASOS;
const suave = (p: number) => {
  const c = Math.min(1, Math.max(0, p));
  return c * c * (3 - 2 * c);
};
const tope = (v: number, max: number) => max * Math.tanh(v / max);

const simular = (claves: Clave[]): Float32Array => {
  const out = new Float32Array((N + 1) * 8);
  // Cada gota espera arriba, fuera de cuadro, y cae como el punto de la frase.
  const arriba1 = [PUNTO1[0], -1700, GOTA, GOTA];
  const arriba2 = [PUNTO2[0], -1700, GOTA, GOTA];
  const pos = [...arriba1];
  const vel = [0, 0, 0, 0];
  const def = [0, 0, 0, 0];
  const dv = [0, 0, 0, 0];
  const { viaje, tamano, estiron, panza } = REBOTE;
  let cortado = false;

  for (let n = 0; n <= N; n++) {
    const t = n * DT;
    if (!cortado && t >= T.corte) {
      cortado = true;
      for (let k = 0; k < 4; k++) {
        pos[k] = arriba2[k];
        vel[k] = def[k] = dv[k] = 0;
      }
    }
    out.set([pos[0], pos[1], pos[2], pos[3], ...def], n * 8);
    const base = cortado ? arriba2 : arriba1;
    for (let k = 0; k < 4; k++) {
      let meta = base[k];
      let de = base[k];
      for (const c of claves) {
        if (cortado !== c[0] > T.corte) continue;
        const a = c[k + 1] as number;
        const impulso =
          c[5] && k < 2
            ? suave((t - c[0] + 0.2) / 0.16) * (1 - suave((t - c[0]) / 0.06))
            : 0;
        const dir = Math.abs(a - de) > 500 ? Math.sign(a - de) : 0;
        meta += (a - de) * suave((t - c[0]) / 0.13) - dir * 80 * impulso;
        de = a;
      }
      const r = k < 2 ? viaje : tamano;
      vel[k] +=
        (r.ritmo ** 2 * (meta - pos[k]) - 2 * r.amortigua * r.ritmo * vel[k]) *
        DT;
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
      dv[k] +=
        (r.ritmo ** 2 * (metas[k] - def[k]) -
          2 * r.amortigua * r.ritmo * dv[k]) *
        DT;
      def[k] += dv[k] * DT;
    }
  }
  return out;
};

const pistas = CLAVES.map(simular);

export const estadoEn = (i: number, t: number): Estado => {
  const n = Math.min(N, Math.max(0, Math.round(t * PASOS))) * 8;
  const [x, y, w, h, a, b, lx, ly] = pistas[i].subarray(n, n + 8);
  return { x, y, w, h, a, b, lx, ly };
};

/** Cámara: frena sin rebotar, para que el rebote sea solo del vidrio. */
const camara = (() => {
  const out = new Float32Array((N + 1) * 3);
  const [, x0, y0, z0] = CAMARA[0];
  const p = [x0, y0 - 150, Math.log(z0)];
  const v = [0, 0, 0];
  let cortado = false;
  for (let n = 0; n <= N; n++) {
    const t = n * DT;
    if (!cortado && t >= T.corte) {
      cortado = true;
      p[0] = CAMARA_CORTE[0];
      p[1] = CAMARA_CORTE[1];
      p[2] = Math.log(CAMARA_CORTE[2]);
      v.fill(0);
      v[2] = 2.5;
    }
    out.set(p, n * 3);
    const c = [...CAMARA].reverse().find((k) => t >= k[0]) ?? CAMARA[0];
    const metas = [c[1], c[2], Math.log(c[3])];
    for (let k = 0; k < 3; k++) {
      v[k] += (c[4] ** 2 * (metas[k] - p[k]) - 2 * c[4] * v[k]) * DT;
      p[k] += v[k] * DT;
    }
  }
  return out;
})();

/** [x, y, acercamiento] del centro de la pantalla. */
export const camaraEn = (t: number): [number, number, number] => {
  const n = Math.min(N, Math.max(0, Math.round(t * PASOS))) * 3;
  const z = Math.exp(camara[n + 2]);
  // Deriva lenta: el fondo nunca se queda quieto y el vidrio lo va doblando.
  return [
    camara[n] + (Math.sin(t * 1.1) * 12) / z,
    camara[n + 1] + (Math.cos(t * 0.9) * 16) / z,
    z,
  ];
};

import type { Guion, Ventana } from "./guion";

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

const PASOS = 960;
const DT = 1 / PASOS;
const suave = (p: number) => {
  const c = Math.min(1, Math.max(0, p));
  return c * c * (3 - 2 * c);
};
const tope = (v: number, max: number) => max * Math.tanh(v / max);

export const crearFisica = ({
  duracion,
  ventanas,
  camara,
  cortes = [],
}: Guion) => {
  const N = Math.ceil((duracion + 0.1) * PASOS);
  const tramoDe = (t: number) => cortes.filter((c) => t >= c.t).length;

  const simular = (ventana: Ventana, i: number): Float32Array => {
    const out = new Float32Array((N + 1) * 8);
    let base = ventana.inicio;
    const pos = [...base];
    const vel = [0, 0, 0, 0];
    const def = [0, 0, 0, 0];
    const dv = [0, 0, 0, 0];
    const { viaje, tamano, estiron, panza } = REBOTE;
    let tramo = tramoDe(0);
    let claves = ventana.claves.filter((c) => tramoDe(c[0]) === tramo);

    for (let n = 0; n <= N; n++) {
      const t = n * DT;
      if (tramoDe(t) !== tramo) {
        tramo = tramoDe(t);
        claves = ventana.claves.filter((c) => tramoDe(c[0]) === tramo);
        base = cortes[tramo - 1].ventanas[i];
        for (let k = 0; k < 4; k++) {
          pos[k] = base[k];
          vel[k] = def[k] = dv[k] = 0;
        }
      }
      out.set([pos[0], pos[1], pos[2], pos[3], ...def], n * 8);
      for (let k = 0; k < 4; k++) {
        let meta = base[k];
        let de = base[k];
        for (const c of claves) {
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
          (r.ritmo ** 2 * (meta - pos[k]) -
            2 * r.amortigua * r.ritmo * vel[k]) *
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
  const pistas = ventanas.map(simular);

  // La cámara frena sin rebotar, para que el rebote sea solo del vidrio.
  const cam = new Float32Array((N + 1) * 3);
  const p = [camara[0][1], camara[0][2], Math.log(camara[0][3])];
  const v = [0, 0, 0];
  let tramo = tramoDe(0);
  for (let n = 0; n <= N; n++) {
    const t = n * DT;
    if (tramoDe(t) !== tramo) {
      tramo = tramoDe(t);
      const [x, y, z] = cortes[tramo - 1].camara;
      p.splice(0, 3, x, y, Math.log(z));
      // Sale con impulso, para que el acercamiento se sienta continuo.
      v.splice(0, 3, 0, 0, cortes[tramo - 1].empuje ?? 2.5);
    }
    cam.set(p, n * 3);
    let c = camara[0];
    for (const k of camara) if (t >= k[0]) c = k;
    const metas = [c[1], c[2], Math.log(c[3])];
    for (let k = 0; k < 3; k++) {
      v[k] += (c[4] ** 2 * (metas[k] - p[k]) - 2 * c[4] * v[k]) * DT;
      p[k] += v[k] * DT;
    }
  }

  const paso = (t: number) => Math.min(N, Math.max(0, Math.round(t * PASOS)));
  return {
    estadoEn: (i: number, t: number): Estado => {
      const n = paso(t) * 8;
      const [x, y, w, h, a, b, lx, ly] = pistas[i].subarray(n, n + 8);
      return { x, y, w, h, a, b, lx, ly };
    },
    /** [x, y, acercamiento] del centro de la pantalla, con una deriva lenta para que nada se congele. */
    camaraEn: (t: number): [number, number, number] => {
      const n = paso(t) * 3;
      const z = Math.exp(cam[n + 2]);
      return [
        cam[n] + (Math.sin(t * 1.1) * 12) / z,
        cam[n + 1] + (Math.cos(t * 0.9) * 16) / z,
        z,
      ];
    },
  };
};

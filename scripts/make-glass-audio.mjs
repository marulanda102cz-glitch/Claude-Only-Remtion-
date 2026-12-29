/** Sonido del clip Liquid Glass: base suave y los sonidos del vidrio. */
import { DURATION, LINEAS, T } from "../src/liquid-glass/tiempos.ts";
import { crearSonidos } from "./sonidos-vidrio.mjs";

const { TAU, toca, aire, gota, cristal, pulso, letras, guardar } =
  crearSonidos(DURATION);

// Base: acordes suaves que cambian con cada escena y un pulso grave.
const cortes = [
  0,
  T.abre1,
  T.salto + 0.2,
  T.corte,
  T.abre2,
  T.aleja + 0.2,
  DURATION,
];
[
  [36, 60, 64, 67],
  [41, 60, 64, 69],
  [38, 57, 60, 65],
  [43, 59, 62, 67],
  [41, 60, 64, 69],
  [36, 60, 64, 67],
].forEach((ch, i) => {
  const dur = cortes[i + 1] - cortes[i] + 0.25;
  ch.forEach((m, k) => {
    const f = 440 * 2 ** ((m - 69) / 12);
    toca(
      cortes[i],
      dur,
      (s) =>
        (Math.sin(TAU * f * s) + 0.35 * Math.sin(TAU * f * 2.003 * s)) *
        Math.min(1, s / 0.2) *
        Math.min(1, (dur - s) / 0.5),
      k ? 0.035 : 0.09,
      (k - 1.5) * 0.3,
    );
  });
});
LINEAS.forEach((l, i) => letras(l.texto, l.t, i));
const cae = (at, abre) => {
  gota(at + 0.2, 0.3, 480);
  aire(abre - 0.12, 0.4, 0); // acercamiento
  pulso(abre + 0.1, 0.65);
  gota(abre + 0.06, 0.34, 240);
};
cae(T.gota1, T.abre1);
gota(T.abre1 + 0.36, 0.18, 420, 0.3);
aire(T.salto + 0.06, 0.6, -0.3);
pulso(T.salto + 0.24, 0.65);
gota(T.salto + 0.26, 0.3, 260);
aire(T.zambulle + 0.22, 0.7, 0);
pulso(T.corte, 0.6);
cae(T.gota2, T.abre2);
gota(T.abre2 + 0.16, 0.2, 380, 0.4);
gota(T.abre2 + 0.24, 0.18, 460, -0.4);
aire(T.aleja + 0.08, 0.7, 0);
pulso(T.aleja + 0.26, 0.7);
gota(T.aleja + 0.28, 0.32, 300);
gota(T.aleja + 0.56, 0.18, 420);
cristal(T.aleja + 0.62, 0.08);

guardar("public/liquid-glass/audio");

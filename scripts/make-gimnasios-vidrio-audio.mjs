/** Efectos del video de gimnasios en vidrio. La voz y la música son las de mjs-gimnasios. */
import { execFileSync } from "node:child_process";
import { DURATION, LINEAS, T } from "../src/mjs-gimnasios-vidrio/tiempos.ts";
import { crearSonidos } from "./sonidos-vidrio.mjs";

const { TAU, toca, aire, gota, cristal, pulso, letras, guardar } =
  crearSonidos(DURATION);

LINEAS.filter((l) => l.t > 0).forEach((l, i) => letras(l.texto, l.t, i, 0.034));
/** La gota cae y se abre en ventana. */
const cae = (at, abre) => {
  gota(at + 0.24, 0.3, 480);
  aire(abre - 0.12, 0.4, 0);
  pulso(abre + 0.1, 0.65);
  gota(abre + 0.06, 0.34, 240);
};
/** Latigazo: aire al salir, golpe y gota al frenar. */
const latigazo = (at) => {
  aire(at + 0.06, 0.6, -0.3);
  pulso(at + 0.24, 0.65);
  gota(at + 0.26, 0.3, 260);
};
const zambulle = (at, corte) => {
  aire(at + 0.22, 0.7, 0);
  pulso(corte, 0.6);
};
const tecla = (at, gain, f = 900) =>
  toca(
    at,
    0.05,
    (s) => Math.sin(TAU * f * s) * Math.min(1, s * 900) * Math.exp(-s * 90),
    gain,
  );

cae(T.gota1, T.abre1);
gota(T.lleno + 0.08, 0.24, 420, 0.3);
latigazo(T.salto1);
gota(T.vacio, 0.2, 200);
zambulle(T.zambulle1, T.corte1);
aire(T.abre2 + 0.04, 0.6, 0);
pulso(T.abre2 + 0.22, 0.65);
gota(T.abre2 + 0.24, 0.34, 240);
for (let i = 0; i < 20; i++)
  tecla(T.escribe + (i * 1.15) / 20, 0.16, 900 + (i % 4) * 110);
gota(T.crece + 0.06, 0.34, 260);
aire(T.crece + 0.04, 0.3, 0);
gota(T.parte + 0.08, 0.36, 320);
pulso(T.parte + 0.12, 0.4);
latigazo(T.salto2);
aire(T.cambia + 0.04, 0.35, 0.3);
gota(T.cambia + 0.2, 0.32, 380);
gota(T.atraer + 0.08, 0.32, 420, -0.4);
gota(T.mantener + 0.08, 0.32, 480, 0.4);
for (let i = 0; i < 7; i++)
  tecla(T.mantener + 0.16 + i * 0.075, 0.2, 700 * 2 ** (i / 7));
// El mapa se encoge a un punto, y el punto salta a su lugar.
aire(T.encoge + 0.2, 0.6, 0);
gota(T.corte2 - 0.02, 0.36, 520);
[-0.5, 0.5, 0.5].forEach((lado, i) => {
  const en = T.abre3 + i * 0.07;
  aire(en + 0.02, 0.3, lado);
  gota(en + 0.2, 0.26, 260 + i * 70, lado / 2);
});
pulso(T.abre3 + 0.2, 0.6);
gota(T.elige + 0.06, 0.34, 300);
cristal(T.elige + 0.14, 0.09);
aire(T.fuera + 0.06, 0.55, 0.5);
aire(T.fuera + 0.2, 0.55, -0.5);
aire(T.aleja + 0.08, 0.7, 0);
pulso(T.aleja + 0.28, 0.7);
gota(T.aleja + 0.3, 0.32, 300);
gota(T.lema + 0.1, 0.3, 420);
gota(T.detalle + 0.06, 0.2, 500);
cristal(T.detalle + 0.14, 0.07);
guardar("public/mjs-gimnasios-vidrio/efectos");

// Mezcla final: la voz manda, la música se aparta un poco y nada satura.
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-loglevel",
    "error",
    ...[
      "mjs-gimnasios/voz",
      "mjs-gimnasios/musica",
      "mjs-gimnasios-vidrio/efectos",
    ].flatMap((f) => ["-i", `public/${f}.mp3`]),
    "-filter_complex",
    "[0]aformat=channel_layouts=stereo,volume=1.35,asplit[voz][llave];" +
      "[1]aformat=channel_layouts=stereo,volume=.3[mus];" +
      "[mus][llave]sidechaincompress=threshold=.06:ratio=2.5:attack=20:release=300[fondo];" +
      "[2]aformat=channel_layouts=stereo,volume=.42[efe];" +
      `[voz][fondo][efe]amix=3:normalize=0,alimiter=limit=.8:level=0,atrim=0:${DURATION}[m]`,
    "-map",
    "[m]",
    "-b:a",
    "256k",
    "public/mjs-gimnasios-vidrio/mezcla.mp3",
  ],
  { stdio: "inherit" },
);

import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { dibujarContenido, dibujarFondo } from "./dibujos";
import { camaraEn, estadoEn } from "./fisica";
import { type Escena, LienzoVidrio, mezclaTintes } from "./LienzoVidrio";
import { FPS, PORTAL, T } from "./tiempos";

/** Tinte del vidrio: [desde, rojo, verde, azul, cuánto tapa]. */
const TINTES = [
  [-1, 1, 1, 1, 0.97],
  [T.abre1, 0.36, 0, 0, 0.62],
  [T.salto + 0.08, 0.32, 0.15, 0.14, 0.5],
  [T.corte - 0.3, 0.69, 0.02, 0, 0.97],
  [T.abre2, 0.6, 0.02, 0, 0.72],
  [T.aleja, 0.72, 0.03, 0, 0.7],
];

/** El día vacío de marzo crece hasta tapar la pantalla. */
const radio = (t: number) => {
  const p = Math.min(
    1,
    Math.max(0, (t - T.zambulle - 0.04) / (T.corte - T.zambulle - 0.08)),
  );
  return t >= T.corte ? 0 : 36 * Math.min(1, p * 4) + 230 * p ** 3;
};

const ESCENA: Escena = {
  fps: FPS,
  camaraEn,
  estadoEn,
  tinteEn: mezclaTintes(TINTES),
  portalEn: (t) => ({
    x: PORTAL[0],
    y: PORTAL[1],
    r: radio(t),
    color: [1, 0.957, 0.925],
  }),
  cortes: [T.corte],
  dibujarFondo,
  dibujarContenido,
};

/** Prueba de ventanas Liquid Glass que se estiran al viajar y rebotan al frenar. */
export const LiquidGlass: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#B00500" }}>
    <LienzoVidrio escena={ESCENA} />
    <Audio src={staticFile("liquid-glass/audio.mp3")} />
  </AbsoluteFill>
);

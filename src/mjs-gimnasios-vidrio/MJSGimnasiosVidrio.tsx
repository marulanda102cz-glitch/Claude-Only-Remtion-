import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  type Escena,
  LienzoVidrio,
  mezclaTintes,
} from "../liquid-glass/LienzoVidrio";
import { SANS } from "../promo/fonts";
import { dibujarContenido, dibujarFondo } from "./dibujos";
import { camaraEn, estadoEn } from "./fisica";
import { FPS, PORTAL1, PORTAL2, SUBTITULOS, T } from "./tiempos";

const ROJO_VIVO = [0.36, 0, 0, 0.62];
const HUMO = [0.32, 0.15, 0.14, 0.5];
const BLANCO = [1, 1, 1, 0.97];
const tinteEn = mezclaTintes([
  [-1, ...BLANCO],
  [T.abre1, ...ROJO_VIVO],
  [T.salto1 + 0.08, ...HUMO],
  [T.corte1 - 0.3, 0.69, 0.02, 0, 0.97],
  [T.abre2, 0.6, 0.02, 0, 0.72],
  [T.salto2 + 0.08, ...ROJO_VIVO],
  [T.corte2, ...BLANCO],
  [T.abre3, ...HUMO],
  [T.aleja + 0.1, 0.72, 0.03, 0, 0.72],
]);

const portalEn: Escena["portalEn"] = (t) => {
  const primero = t < T.corte1;
  const [a, b] = primero ? [T.zambulle1, T.corte1] : [T.zambulle2, T.corte2];
  const p = interpolate(t, [a + 0.04, b - 0.04], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const [x, y] = primero ? PORTAL1 : PORTAL2;
  return {
    x,
    y,
    r: t >= b ? 0 : 36 * Math.min(1, p * 4) + 230 * p ** 3,
    // El día vacío lleva a la escena crema; el pin, a la negra.
    color: primero ? [1, 0.957, 0.925] : [0.078, 0.008, 0.008],
  };
};

const ESCENA: Escena = {
  fps: FPS,
  camaraEn,
  estadoEn,
  tinteEn,
  portalEn,
  cortes: [T.corte1, T.corte2],
  dibujarFondo,
  dibujarContenido,
};

const fija = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Cada palabra cae desde arriba con un rebote corto, igual que el texto de las escenas. */
const Subtitulos: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const actual = SUBTITULOS.find(([a, z]) => t >= a && t < z);
  if (!actual) return null;
  const [desde, hasta, frase, color] = actual;
  const sale = interpolate(t, [hasta - 0.1, hasta], [0, 1], fija);
  return (
    <div
      style={{
        position: "absolute",
        top: 236,
        left: 110,
        right: 110,
        height: 230,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: `"${SANS}"`,
        fontWeight: 700,
        fontSize: 96,
        lineHeight: 1.08,
        letterSpacing: -2.5,
        color: color === "claro" ? "#FFFFFF" : "#B00500",
        opacity: 1 - sale,
        transform: `translateY(${-30 * sale}px)`,
      }}
    >
      {frase.split("\n").map((renglon, r, todos) => {
        const antes = todos.slice(0, r).join(" ").split(" ").filter(Boolean);
        return (
          <div key={renglon} style={{ display: "flex", columnGap: 24 }}>
            {renglon.split(" ").map((palabra, i) => {
              const a = desde + (antes.length + i) * 0.05;
              const p = interpolate(t, [a, a + 0.4], [0, 1], {
                ...fija,
                easing: Easing.out(Easing.back(1.9)),
              });
              return (
                <span
                  key={i}
                  style={{
                    opacity: interpolate(t, [a, a + 0.1], [0, 1], fija),
                    transform: `translateY(${-80 * (1 - p)}px)`,
                  }}
                >
                  {palabra}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** El video de gimnasios con ventanas Liquid Glass, rebotes y texto minimalista. */
export const MJSGimnasiosVidrio: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#B00500" }}>
    <LienzoVidrio escena={ESCENA} />
    <Subtitulos />
    <Audio src={staticFile("mjs-gimnasios-vidrio/mezcla.mp3")} />
  </AbsoluteFill>
);

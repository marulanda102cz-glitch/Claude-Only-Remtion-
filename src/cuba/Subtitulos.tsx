import React from "react";
import { useCurrentFrame } from "remotion";
import { ANCHO, COLOR, ESCENAS, PIE, frameDe } from "../data/guion";
import { SANS } from "./fuente";

/** Palabra por palabra: la que suena va en rojo. Va dentro de la <Sequence> de su escena. */
export const Subtitulos: React.FC<{ id: number }> = ({ id }) => {
  const frame = useCurrentFrame();
  // En la escena 1 el primer bloque ya es el título grande.
  if (id === 1 && frame < frameDe(1, ESCENAS[0].subtitulos[1][0][1])) return null;
  const bloques = ESCENAS[id - 1].subtitulos;
  const actual = bloques.filter((b, i) => i === 0 || frame >= frameDe(id, b[0][1])).pop();
  if (!actual) return null;
  const activa = actual.filter(([, s]) => frame >= frameDe(id, s)).length - 1;
  return (
    <div
      style={{
        position: "absolute",
        left: 150,
        width: ANCHO - 300,
        top: 1270,
        height: 180,
        display: "flex",
        flexWrap: "wrap",
        alignContent: "center",
        justifyContent: "center",
        columnGap: 20,
        fontFamily: SANS,
        fontSize: 76,
        lineHeight: "88px",
        fontWeight: 800,
      }}
    >
      {actual.map(([palabra, s], i) => (
        <span key={s} style={{ color: i === activa ? COLOR.acento : COLOR.texto, opacity: i <= activa ? 1 : 0.4 }}>
          {palabra}
        </span>
      ))}
    </div>
  );
};

/** Pie fijo con la hora de la última verificación de datos. */
export const Pie: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 1474,
      width: ANCHO,
      textAlign: "center",
      fontFamily: SANS,
      fontSize: 32,
      fontWeight: 600,
      color: COLOR.texto,
      opacity: 0.8,
    }}
  >
    {PIE}
  </div>
);

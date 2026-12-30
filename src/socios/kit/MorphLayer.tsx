import React from "react";
import { useCurrentFrame } from "remotion";
import { BG, FG, WIDTH } from "./config";
import type { Morph } from "./morph";

/** El mundo entero, movido por la cámara. Adentro van las escenas y MorphLayer. */
export const World = <S extends string>({
  morph,
  children,
}: {
  morph: Morph<S>;
  children: React.ReactNode;
}) => (
  <g transform={`translate(${-morph.cameraX(useCurrentFrame())} 0)`}>
    {children}
  </g>
);

/** Pone una escena en su lugar y solo la dibuja si está en cuadro. */
export const Stage = <S extends string>({
  morph,
  scene,
  children,
}: {
  morph: Morph<S>;
  scene: S;
  children: React.ReactNode;
}) => {
  const x = morph.stageX(scene);
  if (Math.abs(x - morph.cameraX(useCurrentFrame())) > WIDTH + 100) return null;
  return <g transform={`translate(${x} 0)`}>{children}</g>;
};

/**
 * El objeto protagonista. Vive todo el video y nunca se desmonta: si se montara
 * dentro de cada escena, la transformación se rompería. `children` son los detalles
 * dibujados sobre él (números, textos, íconos), en sus propias coordenadas.
 */
export const MorphLayer = <S extends string>({
  morph,
  children,
}: {
  morph: Morph<S>;
  children?: React.ReactNode;
}) => {
  const o = morph.objectAt(useCurrentFrame());
  return (
    <g
      transform={`translate(${o.x} ${o.y}) rotate(${o.rotation}) scale(${o.scale})`}
    >
      {/* Borde del color de fondo que lo separa de cualquier forma clara que cruce */}
      {o.parts.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={BG}
          stroke={BG}
          strokeWidth={18}
          strokeLinejoin="round"
        />
      ))}
      {o.parts.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={FG}
          stroke={o.edge > 0.5 ? BG : "none"}
          strokeWidth={o.edge}
          style={{ paintOrder: "stroke" }}
        />
      ))}
      {children}
    </g>
  );
};

import React from "react";
import { interpolate, random } from "remotion";
import { EASE_IN, popIn, ramp } from "./anim";
import { PLATE_R, SCREEN, SHEET, STAMP } from "./morphStates";
import { roundedRect } from "./shapes";
import { ANTON, BLACK, WHITE } from "./theme";
import { S2, S3 } from "./timing";

const SHEET_PATH = roundedRect(SHEET.w, SHEET.h, 22);

/** Del 4 al 4 del mes siguiente. */
const DAYS = [...Array.from({ length: 28 }, (_, i) => i + 4), 1, 2, 3, 4];
const dayAt = (frame: number) =>
  DAYS[Math.floor(interpolate(frame, [S2.tear[0], S2.tear[1]], [0, DAYS.length - 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))];

const SheetFace: React.FC<{ day: number; s?: number }> = ({ day, s = 1 }) => (
  <>
    <rect x={-SHEET.w / 2 + 34} y={-SHEET.h / 2 + 92} width={(SHEET.w - 68) * s} height={9} fill={BLACK} />
    {[-1, 1].map((k) => (
      <circle key={k} cx={k * 105} cy={-SHEET.h / 2 + 46} r={17 * s} fill={BLACK} />
    ))}
    <g transform={`translate(0 62) scale(${s})`}>
      <text fontFamily={ANTON} fontSize={270} textAnchor="middle" y={100} fill={BLACK}>
        {day}
      </text>
    </g>
  </>
);

const FlyingSheets: React.FC<{ frame: number }> = ({ frame }) => {
  const sheets: React.ReactNode[] = [];
  for (let at: number = S2.tear[0], i = 0; at <= S2.tear[1]; at += S2.tearEvery, i++) {
    const t = frame - at;
    if (t < 0 || t > 30) continue;
    const side = i % 2 ? 1 : -1;
    const vx = side * (30 + random(`vx${i}`) * 14);
    const vy = -7 + random(`vy${i}`) * 9;
    // Gira sobre su eje mientras cae, como papel.
    const flip = Math.cos(t * (0.15 + random(`f${i}`) * 0.08));
    sheets.push(
      <g
        key={i}
        transform={`translate(${vx * t} ${vy * t + 0.5 * t * t}) rotate(${side * t * (2.2 + random(`r${i}`) * 2)}) scale(${flip} 1)`}
      >
        <path d={SHEET_PATH} fill={WHITE} stroke={BLACK} strokeWidth={14} />
        {/* Por detrás la hoja está en blanco */}
        {flip > 0 ? <SheetFace day={dayAt(at)} /> : null}
      </g>,
    );
  }
  return <>{sheets.reverse()}</>;
};

const PlateFace: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`} fill="none" stroke={BLACK}>
    <circle r={PLATE_R + 5} strokeWidth={10} />
    <circle r={PLATE_R - 34} strokeWidth={6} />
    {/* Comida: presa, arroz y hoja */}
    <g fill={BLACK} stroke="none">
      <path d="M -52 8 C -58 -38 -8 -58 8 -30 C 20 -6 -8 12 -18 30 C -30 46 -50 34 -52 8 Z" />
      <circle cx={34} cy={-20} r={19} />
      <path d="M 2 46 C 14 12 48 12 60 22 C 54 50 26 60 2 46 Z" />
    </g>
  </g>
);

const Finder: React.FC<{ s: number }> = ({ s }) => {
  const x = SCREEN.w / 2 - 36;
  const y = SCREEN.h / 2 - 40;
  const l = 52 * s;
  if (s <= 0.01) return null;
  return (
    <g fill="none" stroke={BLACK} strokeWidth={10} strokeLinecap="square">
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => (
        <path key={`${a}${b}`} d={`M ${a * x} ${b * (y - l)} L ${a * x} ${b * y} L ${a * (x - l)} ${b * y}`} />
      ))}
      {/* Botón de grabar */}
      <circle cx={0} cy={y - 22} r={26 * s} strokeWidth={8} />
      <circle cx={0} cy={y - 22} r={14 * s} fill={BLACK} stroke="none" />
    </g>
  );
};

/**
 * Lo que va dibujado sobre el objeto. Siempre sale antes de que el contorno
 * empiece a cambiar y entra cuando ya llegó.
 */
export const ObjectDetails: React.FC<{ frame: number }> = ({ frame }) => {
  const sheet = popIn(frame, S2.detailsIn, 7) * (1 - ramp(frame, S2.detailsOut, EASE_IN));
  const plate = popIn(frame, S3.plateIn, 9) * (1 - ramp(frame, S3.plateOut, EASE_IN));
  const finder = popIn(frame, S3.plateIn + 2, 8) * (1 - ramp(frame, S3.finderOut, EASE_IN));
  const stamp = popIn(frame, S3.stampTextIn, 9);
  return (
    <>
      {sheet > 0 ? <SheetFace day={dayAt(frame)} s={sheet} /> : null}
      <FlyingSheets frame={frame} />
      <Finder s={finder} />
      {plate > 0 ? <PlateFace s={plate} /> : null}
      {stamp > 0 ? (
        <g transform={`scale(${stamp})`}>
          <circle r={STAMP.r - 40} fill="none" stroke={BLACK} strokeWidth={8} />
          <text fontFamily={ANTON} fontSize={196} textAnchor="middle" y={74} fill={BLACK}>
            2x1
          </text>
        </g>
      ) : null}
    </>
  );
};

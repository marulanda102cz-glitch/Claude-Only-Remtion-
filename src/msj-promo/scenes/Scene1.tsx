import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_IN, mix, ramp } from "../anim";
import { TABLE } from "../morphStates";
import { BLACK, INTER, WHITE } from "../theme";
import { MORPH, S1, WIDTH } from "../timing";
import { FLOOR_1 } from "./cast";

/** Lo que rodea al tablero. El tablero mismo es el objeto protagonista. */
export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame > MORPH.tableToSheet[1]) return null;
  const top = TABLE.y - TABLE.h / 2;
  const legTop = TABLE.y + TABLE.h / 2 - 6 - FLOOR_1;
  const clear = 1 - ramp(frame, S1.clearTable, EASE_IN);
  const leg = 1 - ramp(frame, [S1.clearTable[0] + 2, MORPH.tableToSheet[0] + 5], EASE_IN);
  const label = ramp(frame, S1.labelOut, EASE_IN);
  const steam = (x: number, phase: number) =>
    Array.from(
      { length: 9 },
      (_, i) => `${i ? "L" : "M"} ${x + Math.sin(i * 0.8 - frame * 0.22 + phase) * 8} ${-58 - i * 10}`,
    ).join(" ");
  return (
    <g>
      {/* Pata central: se recoge hacia el piso */}
      <path
        transform={`translate(${TABLE.x} ${FLOOR_1}) scale(1 ${leg})`}
        d={`M -17 ${legTop} L 17 ${legTop} L 24 -26 L 104 -10 L 104 0 L -104 0 L -104 -10 L -24 -26 Z`}
        fill={WHITE}
      />
      {/* Plato hondo con vapor */}
      <g transform={`translate(${TABLE.x - 60} ${top + 2}) scale(${mix(0.6, 1, clear)} ${clear})`}>
        <path d="M -92 -40 L 92 -40 C 86 -6 54 0 34 0 L -34 0 C -54 0 -86 -6 -92 -40 Z" fill={WHITE} stroke={BLACK} strokeWidth={6} />
        <path d={`${steam(-10, 0)} ${steam(34, 1.7)}`} fill="none" stroke={WHITE} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* Vaso */}
      <g transform={`translate(${TABLE.x + 150} ${top + 2}) scale(1 ${clear})`}>
        <path d="M -34 -104 L 34 -104 L 27 0 L -27 0 Z" fill={WHITE} stroke={BLACK} strokeWidth={6} />
        <path d="M -24 -70 L 24 -70" stroke={BLACK} strokeWidth={6} />
      </g>
      <clipPath id="label1">
        <rect x={0} y={1440} width={WIDTH} height={56} />
      </clipPath>
      <g clipPath="url(#label1)">
        <text x={WIDTH / 2} y={1480 + label * 60} textAnchor="middle" fontFamily={INTER} fontWeight={500} fontSize={34} fill={WHITE}>
          Historia ilustrativa
        </text>
      </g>
    </g>
  );
};

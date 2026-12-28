import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_IN, mix, ramp } from "../anim";
import { TABLE } from "../morphStates";
import { Disclaimer } from "../props/Disclaimer";
import { RED, WHITE } from "../theme";
import { MORPH, S1 } from "../timing";
import { JulianSeat } from "./JulianSeat";

const FLOOR = 1400;

/** Lo que rodea al tablero. El tablero mismo es el objeto protagonista. */
export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const top = TABLE.y - TABLE.h / 2;
  const legTop = TABLE.y + TABLE.h / 2 - 6 - FLOOR;
  const clear = 1 - ramp(frame, S1.clearTable, EASE_IN);
  const leg = 1 - ramp(frame, [S1.clearTable[0] + 2, MORPH.tableToSheet[0] + 5], EASE_IN);
  const steam = (x: number, phase: number) =>
    Array.from(
      { length: 9 },
      (_, i) => `${i ? "L" : "M"} ${x + Math.sin(i * 0.8 - frame * 0.22 + phase) * 8} ${-58 - i * 10}`,
    ).join(" ");
  return (
    <g>
      <JulianSeat x={268} floor={FLOOR} scale={1.12} gone={ramp(frame, S1.leave)} />
      {/* Pata central: se recoge hacia el piso */}
      <path
        transform={`translate(${TABLE.x} ${FLOOR}) scale(1 ${leg})`}
        d={`M -17 ${legTop} L 17 ${legTop} L 24 -26 L 104 -10 L 104 0 L -104 0 L -104 -10 L -24 -26 Z`}
        fill={WHITE}
      />
      {/* Plato hondo con vapor */}
      <g transform={`translate(${TABLE.x - 60} ${top + 2}) scale(${mix(0.6, 1, clear)} ${clear})`}>
        <path
          d="M -92 -40 L 92 -40 C 86 -6 54 0 34 0 L -34 0 C -54 0 -86 -6 -92 -40 Z"
          fill={WHITE}
          stroke={RED}
          strokeWidth={6}
        />
        <path
          d={`${steam(-10, 0)} ${steam(34, 1.7)}`}
          fill="none"
          stroke={WHITE}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {/* Vaso */}
      <g transform={`translate(${TABLE.x + 150} ${top + 2}) scale(1 ${clear})`}>
        <path d="M -34 -104 L 34 -104 L 27 0 L -27 0 Z" fill={WHITE} stroke={RED} strokeWidth={6} />
        <path d="M -24 -70 L 24 -70" stroke={RED} strokeWidth={6} />
      </g>
      <Disclaimer id="label1" y={1480} hide={0} />
    </g>
  );
};

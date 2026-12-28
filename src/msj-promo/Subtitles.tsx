import { measureText } from "@remotion/layout-utils";
import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_OUT, ramp } from "./anim";
import { ANTON, WHITE } from "./theme";
import { SUBTITLES, WIDTH } from "./timing";

/** Zona segura: 250 px arriba y 120 px a cada lado. */
const TOP = 262;
const MAX_W = WIDTH - 240;
const MAX_SIZE = 146;

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const chunk = SUBTITLES.find((s) => frame >= s.from && frame < s.to);
  if (!chunk) return null;
  const lines = chunk.lines.map((l) => l.toUpperCase());
  const widest = Math.max(
    ...lines.map((text) => measureText({ text, fontFamily: ANTON, fontSize: 100, validateFontIsLoaded: true }).width),
  );
  const size = Math.min(lines.length === 1 ? MAX_SIZE * 1.15 : MAX_SIZE, (MAX_W / widest) * 100);
  const lineH = size * 1.22;
  // Centrado en el mismo bloque, tenga uno o dos renglones.
  const block = MAX_SIZE * 1.22 * 2;
  const y0 = TOP + (block - lineH * lines.length) / 2;
  return (
    <g>
      {lines.map((line, i) => {
        // El primer subtítulo ya está puesto en el frame 0.
        const p = chunk.from === 0 ? 1 : ramp(frame, [chunk.from - 1 + i * 2, chunk.from + 4 + i * 2], EASE_OUT);
        const id = `sub-${chunk.from}-${i}`;
        const top = y0 + i * lineH;
        return (
          <g key={id}>
            <clipPath id={id}>
              <rect x={0} y={top - 4} width={WIDTH} height={lineH + 4} />
            </clipPath>
            <g clipPath={`url(#${id})`}>
              <text
                x={WIDTH / 2}
                y={top + size * 1.1 + (1 - p) * lineH}
                textAnchor="middle"
                fontFamily={ANTON}
                fontSize={size}
                fill={WHITE}
              >
                {line}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
};

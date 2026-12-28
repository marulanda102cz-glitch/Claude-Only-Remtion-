import { measureText } from "@remotion/layout-utils";
import React, { useEffect, useState } from "react";
import { useCurrentFrame, useDelayRender } from "remotion";
import { EASE_OUT, ramp } from "./anim";
import { FG, WIDTH } from "./config";
import { FONT_BIG, fontsReady } from "./fonts";

/** Cada bloque dura hasta el siguiente. `lines` son los renglones, uno o dos. */
export type Subtitle = { from: number; to: number; lines: string[] };

/** Zona segura en 1080x1920: 250 px arriba y 120 px a cada lado. */
const TOP = 262;
const MAX_W = WIDTH - 240;
const MAX_SIZE = 146;

/** Espera las fuentes antes de medir: si no, el tamaño sale mal en el render. */
export const useFonts = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Cargando fuentes"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fontsReady
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle, continueRender, cancelRender]);
  return ready;
};

/** Va dentro del <svg>, fuera del mundo que mueve la cámara. */
export const Subtitles: React.FC<{ items: Subtitle[]; top?: number }> = ({
  items,
  top: blockTop = TOP,
}) => {
  const frame = useCurrentFrame();
  const ready = useFonts();
  const chunk = items.find((s) => frame >= s.from && frame < s.to);
  if (!ready || !chunk) return null;
  const lines = chunk.lines.map((l) => l.toUpperCase());
  const widest = Math.max(
    ...lines.map(
      (text) =>
        measureText({
          text,
          fontFamily: FONT_BIG,
          fontSize: 100,
          validateFontIsLoaded: true,
        }).width,
    ),
  );
  const size = Math.min(
    lines.length === 1 ? MAX_SIZE * 1.15 : MAX_SIZE,
    (MAX_W / widest) * 100,
  );
  const lineH = size * 1.22;
  // Centrado en el mismo bloque, tenga uno o dos renglones.
  const y0 = blockTop + (MAX_SIZE * 1.22 * 2 - lineH * lines.length) / 2;
  return (
    <g>
      {lines.map((line, i) => {
        // El primer subtítulo ya está puesto en el frame 0: es la portada del video.
        const p =
          chunk.from === 0
            ? 1
            : ramp(
                frame,
                [chunk.from - 1 + i * 2, chunk.from + 4 + i * 2],
                EASE_OUT,
              );
        const id = `sub-${chunk.from}-${i}`;
        const y = y0 + i * lineH;
        return (
          <g key={id}>
            <clipPath id={id}>
              <rect x={0} y={y - 4} width={WIDTH} height={lineH + 4} />
            </clipPath>
            <g clipPath={`url(#${id})`}>
              <text
                x={WIDTH / 2}
                y={y + size * 1.1 + (1 - p) * lineH}
                textAnchor="middle"
                fontFamily={FONT_BIG}
                fontSize={size}
                fill={FG}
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

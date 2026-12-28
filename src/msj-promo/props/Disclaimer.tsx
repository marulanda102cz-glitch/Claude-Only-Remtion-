import React from "react";
import { INTER, WHITE } from "../theme";
import { WIDTH } from "../timing";

/** "Historia ilustrativa". `y` es la línea base; `hide` va de 0 (visible) a 1. */
export const Disclaimer: React.FC<{ y: number; hide: number; id: string }> = ({ y, hide, id }) => (
  <>
    <clipPath id={id}>
      <rect x={0} y={y - 40} width={WIDTH} height={56} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      <text
        x={WIDTH / 2}
        y={y + hide * 60}
        textAnchor="middle"
        fontFamily={INTER}
        fontWeight={500}
        fontSize={34}
        fill={WHITE}
      >
        Historia ilustrativa
      </text>
    </g>
  </>
);

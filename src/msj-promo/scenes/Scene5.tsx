import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_IN, EASE_OUT, mix, popIn, ramp } from "../anim";
import { ROUTE } from "../morphStates";
import { ANTON, BLACK, RED, WHITE } from "../theme";
import { S5, S6 } from "../timing";

const LABELS = ["Llega", "Pide", "Espera", "Paga"];
const ESPERA = 2;
const SIZE = 112;
const LEFT = ROUTE.x + 92;

/** El color nuevo entra de izquierda a derecha, sin tonos intermedios. */
const Label: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const show = ramp(frame, [S5.labelsIn[i], S5.labelsIn[i] + 9], EASE_OUT);
  const hide = ramp(frame, S5.out, EASE_IN);
  const y = ROUTE.y[i];
  const red = i === ESPERA ? ramp(frame, S5.red) : 0;
  const white = i === ESPERA ? ramp(frame, S6.white) : 0;
  const text = (fill: string) => (
    <text x={LEFT - (1 - show) * 560 - hide * 620} y={y + SIZE * 0.43} fontFamily={ANTON} fontSize={SIZE} fill={fill}>
      {LABELS[i].toUpperCase()}
    </text>
  );
  return (
    <>
      <clipPath id={`label-${i}`}>
        <rect x={LEFT - 6} y={y - 90} width={600} height={180} />
      </clipPath>
      <clipPath id={`label-red-${i}`}>
        <rect x={LEFT + 480 * white} y={y - 90} width={Math.max(0, 480 * (red - white))} height={180} />
      </clipPath>
      <g clipPath={`url(#label-${i})`}>
        {text(WHITE)}
        {red > 0 && white < 1 ? (
          <g clipPath={`url(#label-red-${i})`}>
            {/* Tapa el blanco de abajo para que no asome en los bordes */}
            <rect x={LEFT - 6} y={y - 90} width={600} height={180} fill={BLACK} />
            {text(RED)}
          </g>
        ) : null}
      </g>
    </>
  );
};

/** Dónde va el punto de luz. */
const lightY = (frame: number) => {
  const [llega, pide, espera, paga] = ROUTE.y;
  if (frame < S5.searchUp[0]) return mix(llega, paga, ramp(frame, S5.searchDown));
  if (frame < S5.toPide[0]) return mix(paga, llega, ramp(frame, S5.searchUp));
  if (frame < S5.toEspera[0]) return mix(llega, pide, ramp(frame, S5.toPide));
  return mix(pide, espera, ramp(frame, S5.toEspera));
};

/** Los tres puntos que rodean a "Espera", los nombres y la luz que los recorre. */
export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < S5.pointsIn[1] || frame > S5.out[1]) return null;
  // Se cierran antes de que la línea termine de recogerse, para no quedar sueltos.
  const out = 1 - ramp(frame, [S5.out[0], S5.out[0] + 7]);
  const visited = [S5.arrive, S5.toPide[1] - 2];
  const light = popIn(frame, S5.lightIn, 8) * (1 - ramp(frame, [S5.red[0], S5.red[0] + 6]));
  return (
    <g>
      {LABELS.map((name, i) => (
        <Label key={name} i={i} />
      ))}
      {ROUTE.y.map((y, i) => {
        if (i === ESPERA) return null;
        const s = popIn(frame, S5.pointsIn[i], 9) * out;
        const hit = visited[i] === undefined ? 0 : ramp(frame, [visited[i], visited[i] + 7], EASE_OUT);
        const bump = visited[i] === undefined ? 0 : Math.sin(ramp(frame, [visited[i], visited[i] + 16]) * Math.PI) * 0.3;
        return (
          <g key={y} transform={`translate(${ROUTE.x} ${y}) scale(${s * (1 + bump)})`}>
            <circle r={ROUTE.r} fill={WHITE} />
            <circle r={ROUTE.hollow * (1 - hit)} fill={BLACK} />
          </g>
        );
      })}
      {light > 0 ? (
        <circle
          cx={ROUTE.x}
          cy={lightY(frame)}
          r={18 * light * (1 + Math.sin(frame * 0.35) * 0.08)}
          fill={WHITE}
          stroke={BLACK}
          strokeWidth={9 * light}
          style={{ paintOrder: "stroke" }}
        />
      ) : null}
    </g>
  );
};

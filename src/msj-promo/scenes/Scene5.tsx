import React from "react";
import { useCurrentFrame } from "remotion";
import { mix, popIn, ramp } from "../anim";
import { ROUTE } from "../morphStates";
import { ANTON, RED, WHITE } from "../theme";
import { S5, S6 } from "../timing";

const LABELS = ["Llega", "Pide", "Espera", "Paga"];
const ESPERA = 2;
const SIZE = 112;
const LEFT = ROUTE.x + 92;

/** "Espera" se vacía a contorno y se vuelve a llenar, de izquierda a derecha. */
const Label: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const y = ROUTE.y[i];
  const empty = i === ESPERA ? ramp(frame, S5.empty) : 0;
  const fill = i === ESPERA ? ramp(frame, S6.fill) : 0;
  const text = (color: string, stroke = "none") => (
    <text stroke={stroke} strokeWidth={5} x={LEFT} y={y + SIZE * 0.43} fontFamily={ANTON} fontSize={SIZE} fill={color}>
      {LABELS[i].toUpperCase()}
    </text>
  );
  return (
    <>
      {text(WHITE)}
      {empty > 0 && fill < 1 ? (
        <>
          <clipPath id="espera-empty">
            <rect x={LEFT - 6 + 480 * fill} y={y - 90} width={Math.max(0, 480 * (empty - fill))} height={180} />
          </clipPath>
          <g clipPath="url(#espera-empty)">
            <rect x={LEFT - 6} y={y - 90} width={600} height={180} fill={RED} />
            {text(RED, WHITE)}
          </g>
        </>
      ) : null}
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

/** Los tres puntos que rodean a "Espera" y los nombres. La línea llega con el objeto. */
export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const touched = [S5.arrive, S5.toPide[1] - 2];
  const bump = (at?: number) => (at === undefined ? 0 : Math.sin(ramp(frame, [at, at + 16]) * Math.PI) * 0.3);
  return (
    <g>
      {LABELS.map((name, i) => (
        <Label key={name} i={i} />
      ))}
      {ROUTE.y.map((y, i) =>
        i === ESPERA ? null : (
          <circle key={y} cx={ROUTE.x} cy={y} r={ROUTE.r * (1 + bump(S5.connect) + bump(touched[i]))} fill={WHITE} />
        ),
      )}
    </g>
  );
};

/** El punto de luz va por delante del objeto. */
export const RouteLight: React.FC = () => {
  const frame = useCurrentFrame();
  const light = popIn(frame, S5.lightIn, 8) * (1 - ramp(frame, [S5.empty[0], S5.empty[0] + 6]));
  if (light <= 0) return null;
  return (
    <circle
      cx={ROUTE.x}
      cy={lightY(frame)}
      r={18 * light * (1 + Math.sin(frame * 0.35) * 0.08)}
      fill={WHITE}
      stroke={RED}
      strokeWidth={9 * light}
      style={{ paintOrder: "stroke" }}
    />
  );
};

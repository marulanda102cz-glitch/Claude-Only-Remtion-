import { evolvePath } from "@remotion/paths";
import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_IN, mix, popIn, ramp, solid } from "../anim";
import { Extra } from "../characters/Extra";
import { MartaBack } from "../characters/Marta";
import { breathAt, walking } from "../characters/Person";
import { Silhouette } from "../characters/rig";
import { SCREEN } from "../morphStates";
import { roundedRect } from "../shapes";
import { BLACK, WHITE } from "../theme";
import { S3, S4, WIDTH } from "../timing";

const PHONE_PATH = roundedRect(SCREEN.w + 56, SCREEN.h + 56, 54);
const MARTA = { hipY: 1990, scale: 1.55 };

const PhoneAndMarta: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame > S3.phoneOut[1]) return null;
  const rise = (1 - solid(frame, S3.martaIn)) * 900;
  const leave = ramp(frame, S3.phoneOut, EASE_IN) * 1300;
  const draw = ramp(frame, S3.phoneFrame);
  // Las manos sujetan las esquinas de abajo del celular.
  const hand = (side: 1 | -1) => ({
    x: (side * (SCREEN.w / 2 + 34)) / MARTA.scale,
    y: (SCREEN.y + SCREEN.h / 2 + 4 - MARTA.hipY) / MARTA.scale,
  });
  return (
    <g transform={`translate(0 ${leave})`}>
      <g transform={`translate(${SCREEN.x} ${SCREEN.y})`}>
        <path d={PHONE_PATH} fill={BLACK} stroke={WHITE} strokeWidth={11} {...evolvePath(draw, PHONE_PATH)} />
      </g>
      <g transform={`translate(${SCREEN.x} ${MARTA.hipY + 330 * MARTA.scale + rise}) scale(${MARTA.scale})`}>
        <MartaBack left={hand(-1)} right={hand(1)} breath={breathAt(frame)} />
      </g>
    </g>
  );
};

const FLOOR = 1660;
const DOOR = { w: 190, h: 500 };
const IN_X = 212;
const OUT_X = WIDTH - 212;
const WALK_SCALE = 0.52;

/** Marco blanco con la hoja abierta hacia afuera. */
const Door: React.FC<{ x: number; side: 1 | -1; at: number }> = ({ x, side, at }) => {
  const frame = useCurrentFrame();
  const grow = popIn(frame, at, 12);
  const open = solid(frame, [at + 8, at + 20]);
  if (grow <= 0) return null;
  const w = DOOR.w / 2;
  const leaf = 92 * open;
  return (
    <g transform={`translate(${x} ${FLOOR}) scale(${side} ${grow})`}>
      <path d={`M ${-w} 0 L ${-w} ${-DOOR.h} L ${w} ${-DOOR.h} L ${w} 0`} fill="none" stroke={WHITE} strokeWidth={16} />
      {open > 0 ? (
        <>
          <path
            d={`M ${w} ${-DOOR.h} L ${w + leaf} ${-DOOR.h + 34 * open} L ${w + leaf} ${26 * open} L ${w} 0 Z`}
            fill={WHITE}
            stroke={BLACK}
            strokeWidth={6}
          />
          <circle cx={w + leaf * 0.78} cy={-DOOR.h * 0.44} r={8 * open} fill={BLACK} />
        </>
      ) : null}
    </g>
  );
};

const Walkers: React.FC = () => {
  const frame = useCurrentFrame();
  const x0 = IN_X - DOOR.w / 2 - 90;
  const x1 = OUT_X + DOOR.w / 2 + 90;
  /** Al cruzar esta línea el cliente deja de ser blanco: se perdió. */
  const line = OUT_X - DOOR.w / 2;
  return (
    <>
      <clipPath id="between-doors">
        <rect x={IN_X - DOOR.w / 2 + 8} y={1000} width={OUT_X - IN_X + DOOR.w - 16} height={FLOOR - 960} />
      </clipPath>
      <g clipPath="url(#between-doors)">
        {S3.walkers.map((start, i) => {
          const p = (frame - start) / S3.walkFrames;
          if (p <= 0 || p >= 1) return null;
          const scale = WALK_SCALE * [1, 0.93, 1.04, 0.97, 1.01][i];
          const x = mix(x0, x1, p);
          return (
            <g key={start} transform={`translate(${x} ${FLOOR}) scale(${scale})`}>
              <Silhouette outline={8 / scale} cut={{ axis: "x", at: (line - x) / scale }}>
                <Extra pose={walking((x - x0) / scale, i * 0.37)} build={[1, 1.12, 0.94, 1.06, 1][i]} />
              </Silhouette>
            </g>
          );
        })}
      </g>
    </>
  );
};

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < S3.martaIn[0] || frame > S4.pan[1]) return null;
  return (
    // La cámara sigue de largo hacia la derecha, detrás del último cliente.
    <g transform={`translate(${-solid(frame, S4.pan) * WIDTH * 1.1} 0)`}>
      <Door x={IN_X} side={-1} at={S3.doorsIn} />
      <Door x={OUT_X} side={1} at={S3.doorsIn + 4} />
      <Walkers />
      <PhoneAndMarta />
    </g>
  );
};

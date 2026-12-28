import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_IN, mix, popIn, ramp, solid } from "../anim";
import { Extra } from "../characters/Extra";
import { MartaSide } from "../characters/Marta";
import { breathAt, seated } from "../characters/Person";
import { objectAt } from "../MorphObject";
import { TRAY } from "../morphStates";
import { Chair } from "../props/Chair";
import { Table } from "../props/Table";
import { RED, WHITE } from "../theme";
import { MORPH, S6 } from "../timing";
import { stageX } from "../world";

const FLOOR = 1560;
const SCALE = 0.92;
const GUEST_X = 196;
const MARTA_X = 872;

/** Esta vez Marta llega cuando el cliente levanta la mano. La bandeja es el objeto. */
export const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < S6.peopleIn[0] || frame > S6.floorOut[1]) return null;
  const arrive = 1 - solid(frame, S6.peopleIn);
  const drop = ramp(frame, S6.floorOut, EASE_IN) * 1100;
  const object = objectAt(Math.min(frame, MORPH.trayServed[1]));
  const tray = { x: object.x - stageX("s6"), y: object.y };
  const formed = solid(frame, MORPH.pointToTray);
  const left = ramp(frame, [MORPH.trayServed[1] - 2, MORPH.trayServed[1] + 7]);
  const breath = breathAt(frame, 1);

  const up = solid(frame, S6.handUp) * (1 - ramp(frame, S6.handDown));
  const guest = seated(frame, 0.8);
  // La mano de Marta va pegada al borde de la bandeja, en coordenadas de su cadera.
  const target = formed > 0.6 ? tray : { x: TRAY.carry.x, y: TRAY.carry.y };
  const hold = {
    x: (MARTA_X - (target.x + TRAY.w / 2 - 26)) / SCALE,
    y: (target.y + 24 - (FLOOR - 330 * SCALE)) / SCALE,
  };
  const near = { x: mix(hold.x, 118, left), y: mix(hold.y, -60, left) };
  const bowl = popIn(frame, S6.bowlIn, 8);
  // Cuando la bandeja se va, el plato se asienta en la mesa.
  const settle = ramp(frame, [MORPH.trayToTarget[0], MORPH.trayToTarget[0] + 4], EASE_IN) * TRAY.h;
  return (
    <g transform={`translate(0 ${drop})`}>
      <g transform={`translate(${GUEST_X - arrive * 760} ${FLOOR}) scale(${SCALE})`}>
        <Chair />
        <Extra
          pose={{
            ...guest,
            near: { x: 172, y: -150 },
            far: { x: mix(164, 108, up), y: mix(-146, -434, up) },
            headTilt: guest.headTilt - up * 6,
          }}
        />
        <Table />
      </g>
      <g transform={`translate(${MARTA_X + arrive * 620} ${FLOOR}) scale(${-SCALE} ${SCALE})`}>
        <MartaSide breath={breath} lean={4} headTilt={4 + breath} near={near} far={{ x: near.x - 14, y: near.y + 8 }} />
      </g>
      {bowl > 0 ? (
        <path
          transform={`translate(${tray.x - 20} ${tray.y - TRAY.h / 2 + 2 + settle}) scale(${bowl})`}
          d="M -78 -36 L 78 -36 C 74 -6 46 0 30 0 L -30 0 C -46 0 -74 -6 -78 -36 Z"
          fill={WHITE}
          stroke={RED}
          strokeWidth={6}
        />
      ) : null}
    </g>
  );
};

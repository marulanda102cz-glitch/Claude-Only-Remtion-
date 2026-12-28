import React from "react";
import { useCurrentFrame } from "remotion";
import { hop, mix, ramp, solid } from "../anim";
import { Extra } from "../characters/Extra";
import { MartaSide } from "../characters/Marta";
import { breathAt, seated } from "../characters/Person";
import { Silhouette } from "../characters/rig";
import { Chair } from "../props/Chair";
import { S2 } from "../timing";
import { JulianSeat } from "./JulianSeat";

const FLOOR = 1610;
const SCALE = 0.59;
const MARTA_SCALE = 0.74;

const SeatedExtra: React.FC<{ x: number; seed: number; leaves: readonly [number, number]; build: number }> = ({
  x,
  seed,
  leaves,
  build,
}) => {
  const frame = useCurrentFrame();
  const gone = ramp(frame, leaves);
  // Cada uno hace algo mínimo con la mano hasta que se va.
  const gesture = Math.sin(frame * 0.16 + seed * 2) * (1 - gone);
  const pose = {
    ...seated(frame, seed),
    near: { x: 120 + gesture * 14, y: -92 - gesture * 26 },
    headTilt: gesture * 4,
  };
  return (
    <g transform={`translate(${x} ${FLOOR}) scale(${SCALE})`}>
      <Chair />
      <Silhouette outline={10 / SCALE} cut={gone > 0 ? { axis: "y", at: -700 + gone * 730 } : undefined}>
        <Extra pose={pose} build={build} />
      </Silhouette>
    </g>
  );
};

/** El mismo local, un mes después. */
export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const notice = solid(frame, [S2.martaNotices, S2.martaNotices + 14]);
  const breath = breathAt(frame, 1);
  return (
    <g>
      <JulianSeat x={132} floor={FLOOR} scale={SCALE} gone={1} />
      <SeatedExtra x={388} seed={1.4} leaves={S2.extra1Leaves} build={1.02} />
      <SeatedExtra x={644} seed={3.1} leaves={S2.extra2Leaves} build={1.1} />
      <g transform={`translate(930 ${FLOOR})`}>
        <g transform={hop(frame, S2.martaHop)}>
          <g transform={`scale(${-MARTA_SCALE} ${MARTA_SCALE})`}>
            <MartaSide
              breath={breath}
              lean={notice * 5}
              headTilt={mix(-4, 14, notice) + breath}
              // Se lleva la mano a la cara cuando ve la silla.
              near={{ x: mix(96, 92, notice), y: mix(-60, -272, notice) }}
              far={{ x: mix(70, 118, notice), y: mix(-20, -96, notice) }}
            />
          </g>
        </g>
      </g>
    </g>
  );
};

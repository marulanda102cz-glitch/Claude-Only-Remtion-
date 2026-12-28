import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_IN, mix, ramp, solid } from "../anim";
import { Extra } from "../characters/Extra";
import { MartaSide } from "../characters/Marta";
import { breathAt, seated } from "../characters/Person";
import { Silhouette } from "../characters/rig";
import { Chair } from "../props/Chair";
import { MORPH, S2 } from "../timing";
import { FLOOR_2, SCALE_2 } from "./cast";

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
    <g transform={`translate(${x} ${FLOOR_2}) scale(${SCALE_2})`}>
      <Chair />
      <Silhouette outline={8 / SCALE_2} cut={gone > 0 ? { axis: "y", at: -700 + gone * 730 } : undefined}>
        <Extra pose={pose} build={build} />
      </Silhouette>
    </g>
  );
};

/** Marta y los demás clientes llegan desde la derecha mientras la cámara se aleja. */
export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < MORPH.tableToSheet[0]) return null;
  const arrive = 1 - solid(frame, [MORPH.tableToSheet[0], MORPH.tableToSheet[1] + 4]);
  const notice = solid(frame, [S2.martaNotices, S2.martaNotices + 14]);
  const breath = breathAt(frame, 1);
  return (
    <g>
      <g transform={`translate(${arrive * 900} 0)`}>
        <SeatedExtra x={388} seed={1.4} leaves={S2.extra1Leaves} build={1.02} />
        <SeatedExtra x={644} seed={3.1} leaves={S2.extra2Leaves} build={1.1} />
      </g>
      <g transform={`translate(${930 + arrive * 1100} ${FLOOR_2}) scale(${-MARTA_SCALE} ${MARTA_SCALE})`}>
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
  );
};

/** La escena 2 sale hacia abajo, como si la cámara subiera al celular. */
export const floorExit = (frame: number) => ramp(frame, S2.floorOut, EASE_IN) * 1000;

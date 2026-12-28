import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_IN, mix, ramp, solid } from "../anim";
import { Julian } from "../characters/Julian";
import { MartaBack } from "../characters/Marta";
import { breathAt, mixPose, seated, standing, walking, type Pose } from "../characters/Person";
import { Silhouette } from "../characters/rig";
import { Chair } from "../props/Chair";
import { Table } from "../props/Table";
import { S4, WIDTH } from "../timing";

const FLOOR = 1610;
const SCALE = 0.66;
const JULIAN_X = 196;
const STEP = 19;

const waiting = (frame: number): Pose => ({
  ...seated(frame),
  near: { x: 176, y: -150 },
  far: { x: 168, y: -146 },
});

/** Julián espera, levanta la mano, la baja y se va. Donde estaba queda su contorno. */
const JulianWaits: React.FC = () => {
  const frame = useCurrentFrame();
  const rest = waiting(frame);
  const up = solid(frame, S4.handUp) * (1 - ramp(frame, S4.handDown));
  const wave = Math.sin((frame - S4.handUp[1]) * 0.42) * 16 * up;
  const asking: Pose = {
    ...rest,
    // El brazo de atrás: así la mano sube sin tapar la cara ni la gorra.
    far: { x: mix(rest.far.x, 108 + wave, up), y: mix(rest.far.y, -434, up) },
    headTilt: rest.headTilt - up * 7,
  };
  const stand = solid(frame, S4.standUp);
  const turn = ramp(frame, S4.turn);
  const steps = Math.max(0, frame - S4.walkOut[0]) * STEP;
  const upright = mixPose(asking, standing(frame), stand);
  const pose = mixPose(upright, walking(steps, 0.12), ramp(frame, [S4.walkOut[0], S4.walkOut[0] + 6]));
  return (
    <g transform={`translate(${JULIAN_X} ${FLOOR}) scale(${SCALE})`}>
      <Chair />
      {frame >= S4.standUp[0] ? (
        <Silhouette outline={10 / SCALE} cut={{ axis: "y", at: 100 }}>
          <Julian pose={rest} />
        </Silhouette>
      ) : null}
      {frame < S4.walkOut[1] ? (
        <g transform={`translate(${-steps} 0) scale(${Math.cos(turn * Math.PI)} 1)`}>
          <Julian pose={pose} />
        </g>
      ) : null}
      <Table />
    </g>
  );
};

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < S4.pan[0] || frame > S4.floorOut[1]) return null;
  const pan = (1 - solid(frame, S4.pan)) * WIDTH * 1.1;
  const drop = ramp(frame, S4.floorOut, EASE_IN) * 1000;
  // Marta no para de trabajar: por eso no lo ve.
  const work = Math.sin(frame * 0.3);
  return (
    <g transform={`translate(${pan} ${drop})`}>
      <JulianWaits />
      <g transform={`translate(${846 + work * 3} ${FLOOR}) scale(0.72)`}>
        <MartaBack
          busy
          breath={breathAt(frame, 2)}
          left={{ x: -60 + work * 26, y: -60 - work * 10 }}
          right={{ x: 60 + work * 26, y: -60 + work * 10 }}
        />
      </g>
    </g>
  );
};

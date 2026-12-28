import { measureText } from "@remotion/layout-utils";
import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_OUT, mix, ramp, solid } from "../anim";
import { Julian } from "../characters/Julian";
import { breathAt, mixPose, seated, standing, walking, type Pose } from "../characters/Person";
import { CHAIR, LOGO } from "../morphStates";
import { Disclaimer } from "../props/Disclaimer";
import { ANTON, WHITE } from "../theme";
import { MORPH, S7, WIDTH } from "../timing";

/** Se para delante de la silla, da la vuelta y se sienta. */
const FRONT = 158 * CHAIR.s;
const START = -190;
/** Sobre la J, con los pies en la S. */
const ON_LOGO = { x: LOGO.x + 280, y: LOGO.y - LOGO.cap };

const onLogo = (frame: number): Pose => ({
  hipY: 34,
  lean: -5 + breathAt(frame) * 0.8,
  headTilt: 4 + breathAt(frame) * 1.4,
  near: { x: 128, y: -110 },
  far: { x: 150, y: -112 },
  nearFoot: { x: 226, y: -22 },
  farFoot: { x: 272, y: -22 },
  breath: breathAt(frame),
});

const JulianReturns: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < S7.walkIn[0]) return null;
  const walk = Math.min(1, (frame - S7.walkIn[0]) / (S7.walkIn[1] - S7.walkIn[0]));
  const spot = CHAIR.x - FRONT;
  const distance = ((spot - START) / CHAIR.s) * walk;
  const stop = ramp(frame, [S7.walkIn[1] - 5, S7.walkIn[1] + 1]);
  const turn = ramp(frame, S7.turn);
  const sit = solid(frame, S7.sit);
  const rise = solid(frame, MORPH.chairToLogo);
  const upright = mixPose(walking(distance, 0.3), standing(frame), stop);
  const pose = mixPose(mixPose(upright, seated(frame), sit), onLogo(frame), rise);
  const x = mix(mix(START, spot, walk), CHAIR.x, sit);
  return (
    <g
      transform={`translate(${mix(x, ON_LOGO.x, rise)} ${mix(CHAIR.y, ON_LOGO.y, rise)}) scale(${CHAIR.s * Math.cos(turn * Math.PI)} ${CHAIR.s})`}
    >
      <Julian pose={pose} />
    </g>
  );
};

const EndLine: React.FC<{ text: string; at: number; y: number; max: number }> = ({ text, at, y, max }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, [at, at + 8], EASE_OUT);
  if (p <= 0) return null;
  const caps = text.toUpperCase();
  const { width } = measureText({ text: caps, fontFamily: ANTON, fontSize: 100, validateFontIsLoaded: true });
  const size = Math.min(max, (840 / width) * 100);
  return (
    <>
      <clipPath id={`end-${at}`}>
        <rect x={0} y={y - size * 1.12} width={WIDTH} height={size * 1.3} />
      </clipPath>
      <g clipPath={`url(#end-${at})`}>
        <text
          x={WIDTH / 2}
          y={y + (1 - p) * size * 1.3}
          textAnchor="middle"
          fontFamily={ANTON}
          fontSize={size}
          fill={WHITE}
        >
          {caps}
        </text>
      </g>
    </>
  );
};

/** Va por delante del objeto: Julián se sienta en él y se queda. */
export const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < S7.labelIn) return null;
  return (
    <g>
      <JulianReturns />
      <EndLine text="Que lleguen y se queden." at={S7.taglineIn} y={1330} max={100} />
      <EndLine text="Síguenos" at={S7.followIn} y={1440} max={84} />
      <Disclaimer id="label7" y={1512} hide={1 - ramp(frame, [S7.labelIn, S7.labelIn + 8], EASE_OUT)} />
    </g>
  );
};

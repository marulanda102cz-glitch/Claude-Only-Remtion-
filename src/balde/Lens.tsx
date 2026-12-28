import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { EASE_IN, bump, glide, mix, ramp } from "./kit/anim";
import { BG, FG } from "./kit/config";
import { T } from "./timing";
import { HOLE } from "./world";

const R = 112;
const ZOOM = 1.75;

/** Lupa que recorre el balde y se detiene en el hueco. Lo de adentro se ve ampliado de verdad. */
export const Lens: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  if (frame < T.lensIn[0] || frame > T.lensOut[1]) return null;
  const [a, b] = T.lensIn;
  const scan = glide(frame, [a, a + 13]);
  const land = glide(frame, [a + 11, b]);
  const out = ramp(frame, T.lensOut, EASE_IN);
  const drift = Math.sin((frame - b) * 0.16) * 3 * land;
  const x = mix(mix(mix(300, 560, scan), HOLE.x, land), 330, out) + drift;
  const y =
    mix(mix(mix(-760, -300, scan), HOLE.y, land), -900, out) + drift * 0.6;
  const s = 1 + bump(frame, b - 2, 12, 0.07);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform="rotate(-135)" strokeLinecap="round">
        <path d={`M ${R + 14} 0 H ${R + 150}`} stroke={BG} strokeWidth={56} />
        <path d={`M ${R + 8} 0 H ${R + 40}`} stroke={FG} strokeWidth={18} />
        <path d={`M ${R + 52} 0 H ${R + 150}`} stroke={FG} strokeWidth={34} />
      </g>
      <clipPath id={id}>
        <circle r={R} />
      </clipPath>
      <circle r={R + 22} fill={BG} />
      <g clipPath={`url(#${id})`}>
        <g transform={`scale(${ZOOM}) translate(${-x} ${-y})`}>{children}</g>
      </g>
      <circle r={R} fill="none" stroke={FG} strokeWidth={20} />
    </g>
  );
};

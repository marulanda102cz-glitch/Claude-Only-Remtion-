import { measureText } from "@remotion/layout-utils";
import React, { useId } from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLOR, typeTimes } from "./config";
import { SANS } from "./fonts";

/** Scene-local time in seconds. */
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const IN = Easing.bezier(0.7, 0, 0.84, 0);
export const INOUT = Easing.bezier(0.76, 0, 0.24, 1);

export const tween = (
  t: number,
  start: number,
  dur: number,
  from = 0,
  to = 1,
  easing: (n: number) => number = OUT,
) =>
  interpolate(t, [start, start + dur], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Springy ease-out, 0 to 1 with a small overshoot. */
export const pop = (t: number, start: number, damping = 15, stiffness = 190) =>
  t < start
    ? 0
    : spring({
        frame: (t - start) * 60,
        fps: 60,
        config: { damping, stiffness, mass: 0.8 },
      });

/** Press-and-release scale for a button clicked at `at`. */
export const press = (t: number, at: number) =>
  1 -
  0.09 * tween(t, at - 0.07, 0.07, 0, 1) +
  0.09 * pop(t, at + 0.02, 11, 260);

export const Caret: React.FC<{ color?: string; on?: boolean }> = ({
  color = COLOR.accent,
  on = true,
}) => (
  // Absolutely positioned, so it never creates a line break inside a word.
  <span style={{ position: "relative" }}>
    <span
      style={{
        position: "absolute",
        left: "0.05em",
        top: "0.1em",
        width: "0.075em",
        height: "1em",
        borderRadius: "0.04em",
        background: color,
        opacity: on ? 1 : 0,
      }}
    />
  </span>
);

export const typedCount = (
  t: number,
  text: string,
  start: number,
  cps: number,
) => typeTimes(text, start, cps).filter((x) => t >= x).length;

/** Solid while typing, blinking on the beat afterwards. */
export const caretOn = (t: number, typing: boolean) => typing || t % 0.5 < 0.28;

/**
 * Words that replace each other vertically. The blur is directional and follows
 * the speed of the word, like a camera shutter would.
 */
export const WordSwap: React.FC<{
  words: string[];
  times: number[];
  t: number;
  size: number;
  align?: "left" | "center";
}> = ({ words, times, t, size, align = "center" }) => {
  const id = useId().replace(/:/g, "");
  const DUR = 0.34;
  return (
    <>
      {words.map((word, i) => {
        const inAt = times[i] - 0.05;
        const outAt = i + 1 < words.length ? times[i + 1] - 0.05 : Infinity;
        if (t < inAt || t > outAt + DUR) return null;
        const pos = (time: number) =>
          tween(time, inAt, DUR, 0.85, 0) +
          (outAt === Infinity ? 0 : tween(time, outAt, DUR, 0, -0.6));
        const y = pos(t) * size;
        const speed = Math.abs(pos(t + 1 / 120) - pos(t - 1 / 120)) * size;
        const opacity =
          tween(t, inAt, 0.09, 0, 1, Easing.linear) *
          (outAt === Infinity ? 1 : tween(t, outAt, 0.07, 1, 0, Easing.linear));
        return (
          <span
            key={word}
            style={{
              position: "absolute",
              top: 0,
              left: align === "left" ? 0 : "50%",
              whiteSpace: "nowrap",
              opacity,
              transform: `translate(${align === "left" ? "0" : "-50%"}, ${y}px)`,
              filter: speed > 0.6 ? `url(#${id}${i})` : undefined,
            }}
          >
            <svg width={0} height={0} style={{ position: "absolute" }}>
              <filter
                id={`${id}${i}`}
                x="-10%"
                y="-60%"
                width="120%"
                height="220%"
              >
                <feGaussianBlur
                  stdDeviation={`0 ${Math.min(speed * 0.5, 34)}`}
                />
              </filter>
            </svg>
            {word}
          </span>
        );
      })}
    </>
  );
};

export const TIGHT = -0.044;
/** Extra room between words, since the tracking is so tight. */
const WORD = 0.07;

export const textWidth = (text: string, size: number, weight = 800) =>
  measureText({
    text,
    fontFamily: SANS,
    fontSize: size,
    fontWeight: weight,
    letterSpacing: `${TIGHT * size}px`,
    validateFontIsLoaded: true,
  }).width +
  (text.split(" ").length - 1) * WORD * size;

export const display = (
  size: number,
  color: string = COLOR.ink,
): React.CSSProperties => ({
  fontFamily: SANS,
  fontWeight: 800,
  fontSize: size,
  letterSpacing: TIGHT * size,
  wordSpacing: WORD * size,
  lineHeight: 1.04,
  color,
  whiteSpace: "pre",
});

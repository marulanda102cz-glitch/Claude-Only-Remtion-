import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Caret,
  IN,
  OUT,
  WordSwap,
  caretOn,
  display,
  tween,
  typedCount,
  useT,
} from "../anim";
import { COLOR, COPY, CPS, HEIGHT, T, WIDTH } from "../config";
import { COMPOSER, EmptyComposer } from "../ui";

// World position (z grows away from the camera), rotation in degrees. The cards
// keep to the edges so the white type in the middle always sits on plain orange.
const CARDS = [
  { x: -800, y: -400, z: 420, rx: 14, ry: 26, rz: -9, l: "j", tint: 0 },
  { x: 900, y: -440, z: 480, rx: 16, ry: -24, rz: 8, l: "m", tint: 2 },
  { x: -160, y: -640, z: 800, rx: 24, ry: 4, rz: -3, l: "r", tint: 3 },
  { x: -800, y: 330, z: 240, rx: -16, ry: 22, rz: 10, l: "s", tint: 1 },
  { x: 260, y: 640, z: 640, rx: -22, ry: -8, rz: -4, l: "k", tint: 0 },
  { x: 880, y: 400, z: 420, rx: -14, ry: -28, rz: -8, l: "a", tint: 3 },
  { x: -1750, y: 20, z: 1050, rx: 4, ry: 34, rz: 5, l: "t", tint: 2 },
  { x: 1750, y: -30, z: 1000, rx: -4, ry: -34, rz: -6, l: "d", tint: 1 },
  { x: -330, y: 600, z: -420, rx: -26, ry: 14, rz: -14, l: "n", tint: 2 },
  { x: 390, y: -610, z: -430, rx: 24, ry: -16, rz: 15, l: "e", tint: 0 },
];
const FOCAL = 1100;

export const Hook: React.FC = () => {
  const t = useT();
  const { hook } = COPY;
  const size = 196;

  const typed =
    hook.typed.slice(0, typedCount(t, hook.typed, T.hook.type, CPS.hook)) +
    hook.rest.slice(0, typedCount(t, hook.rest, T.hook.rest, CPS.hook));
  const lineTwo = tween(t, T.hook.swaps[0] - 0.12, 0.45);

  // Dolly: arrive fast, drift, then dive.
  const dive = tween(t, T.hook.dive, 4 - T.hook.dive, 0, 1, IN);
  const cam = tween(t, -0.25, 1.3, -900, 0) + t * 26 + dive * 900;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 40%, ${COLOR.accent} 45%, #DE4804 100%)`,
        overflow: "hidden",
      }}
    >
      {[...CARDS]
        .sort((a, b) => b.z - a.z)
        .map((c, i) => {
          const depth = FOCAL + c.z - cam;
          if (depth < 130) return null;
          const s = FOCAL / depth;
          const float = Math.sin(t * 1.5 + i * 1.7);
          // Focus sits on the mid-distance cards.
          const blur = Math.min(
            16,
            Math.max(0, Math.abs(depth - 1300) - 260) * 0.014,
          );
          return (
            <div
              key={c.l}
              style={{
                position: "absolute",
                left: WIDTH / 2 - COMPOSER.w / 2,
                top: HEIGHT / 2 - COMPOSER.h / 2,
                transform: [
                  `translate(${c.x * s}px, ${(c.y + float * 14) * s}px)`,
                  `scale(${s})`,
                  "perspective(1400px)",
                  `rotateX(${c.rx + float * 2.5}deg)`,
                  `rotateY(${c.ry + Math.cos(t * 1.2 + i) * 4}deg)`,
                  `rotateZ(${c.rz}deg)`,
                ].join(" "),
                filter:
                  blur > 0.4 ? `blur(${blur / Math.max(s, 0.6)}px)` : undefined,
              }}
            >
              <EmptyComposer letter={c.l} tint={c.tint} />
            </div>
          );
        })}

      <AbsoluteFill
        style={{
          transform: `scale(${1 + dive * 0.5})`,
          opacity: 1 - tween(t, 3.56, 0.18, 0, 1),
        }}
      >
        <div
          style={{
            ...display(size, "#fff"),
            position: "absolute",
            left: 0,
            right: 0,
            textAlign: "center",
            top: HEIGHT / 2 - size * 0.55 - lineTwo * size * 0.52,
          }}
        >
          {typed}
          <Caret
            color="#fff"
            on={
              t < T.hook.swaps[0] - 0.1 &&
              caretOn(t, t > T.hook.type && t < 0.9)
            }
          />
        </div>
        <div
          style={{
            ...display(size, "#fff"),
            position: "absolute",
            left: 0,
            right: 0,
            height: size,
            top: HEIGHT / 2 - size * 0.55 + size * 0.5,
          }}
        >
          <WordSwap words={hook.swaps} times={T.hook.swaps} t={t} size={size} />
        </div>
      </AbsoluteFill>

      {/* One blank composer rushes in and becomes the white of the next scene. */}
      {t > T.hook.dive ? (
        <div
          style={{
            position: "absolute",
            left: WIDTH / 2 - COMPOSER.w / 2,
            top: HEIGHT / 2 - COMPOSER.h / 2,
            opacity: tween(t, 3.46, 0.08),
            transform: `scale(${0.04 + 11 * tween(t, T.hook.dive, 0.62, 0, 1, (n) => n ** 4)}) rotate(${tween(t, T.hook.dive, 0.62, -16, 0, OUT)}deg)`,
          }}
        >
          <EmptyComposer letter="y" tint={0} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 30,
              background: COLOR.bg,
              opacity: tween(t, 3.72, 0.16),
            }}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

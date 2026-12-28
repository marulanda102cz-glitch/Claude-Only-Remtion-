import React from "react";
import { AbsoluteFill } from "remotion";
import { INOUT, press, tween } from "./anim";
import { COLOR, COPY, DURATION, FPS, SCENES } from "./config";
import { MONO, SANS } from "./fonts";

export const SHADOW = {
  soft: "0 1px 2px rgba(17,17,17,0.05), 0 18px 40px -12px rgba(17,17,17,0.14)",
  lifted:
    "0 2px 4px rgba(17,17,17,0.05), 0 24px 48px -12px rgba(17,17,17,0.16), 0 70px 110px -40px rgba(17,17,17,0.22)",
};

type IconName =
  | "image"
  | "poll"
  | "smile"
  | "calendar"
  | "pin"
  | "clock"
  | "check"
  | "plus"
  | "drafts"
  | "queue"
  | "replies"
  | "heart";

const PATHS: Record<IconName, React.ReactNode> = {
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="8.5" cy="9.5" r="1.6" />
      <path d="M4 18l5.5-5 4 3.5 3-2.5 4 3.5" />
    </>
  ),
  poll: <path d="M5 6h10M5 12h14M5 18h7" />,
  smile: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14.5c1.8 2.2 5.2 2.2 7 0M9 9.5v.5M15 9.5v.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6 7-11.5a7 7 0 10-14 0C5 15 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.2l3.4 2" />
    </>
  ),
  check: <path d="M4.5 12.5l5 5L19.5 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  drafts: <path d="M4 20h4L19.5 8.5a2.1 2.1 0 00-3-3L5 17z" />,
  queue: <path d="M4 6h16M4 12h16M4 18h10" />,
  replies: <path d="M4 5h16v11H11l-5 4v-4H4z" />,
  heart: (
    <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z" />
  ),
};

export const Icon: React.FC<{
  name: IconName;
  size?: number;
  color?: string;
  stroke?: number;
  fill?: string;
}> = ({
  name,
  size = 28,
  color = "currentColor",
  stroke = 2,
  fill = "none",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ display: "block", flexShrink: 0 }}
  >
    {PATHS[name]}
  </svg>
);

/** Placeholder mark: a page corner tucked into a speech tile. Swap for your own SVG. */
export const Logo: React.FC<{ size: number }> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    style={{ display: "block", flexShrink: 0 }}
  >
    <rect width="48" height="48" rx="13" fill={COLOR.accent} />
    <path d="M13 38V22a11 11 0 1111 11h-3.5z" fill="#fff" />
    <circle cx="24" cy="22" r="4.4" fill={COLOR.accent} />
  </svg>
);

const TINTS = ["#1F1F23", "#F2570F", "#8B8B92", "#C9B8A6"];
export const Avatar: React.FC<{
  size: number;
  letter: string;
  tint?: number;
}> = ({ size, letter, tint = 0 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: TINTS[tint % TINTS.length],
      color: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: SANS,
      fontWeight: 700,
      fontSize: size * 0.44,
      lineHeight: 1,
      flexShrink: 0,
    }}
  >
    {letter}
  </div>
);

export const ToolIcons: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ display: "flex", gap: size * 0.62, color: COLOR.accent }}>
    {(["image", "poll", "smile", "calendar", "pin"] as const).map((n) => (
      <Icon key={n} name={n} size={size} />
    ))}
  </div>
);

export const COMPOSER = { w: 620, h: 250 };

/** The empty composer that floats around in the opening. */
export const EmptyComposer: React.FC<{ letter: string; tint: number }> = ({
  letter,
  tint,
}) => (
  <div
    style={{
      width: COMPOSER.w,
      height: COMPOSER.h,
      boxSizing: "border-box",
      background: "#fff",
      borderRadius: 30,
      padding: "30px 32px 26px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      boxShadow:
        "0 40px 70px -20px rgba(110,30,0,0.42), 0 8px 18px rgba(110,30,0,0.14)",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <Avatar size={62} letter={letter} tint={tint} />
      <div
        style={{
          fontFamily: SANS,
          fontSize: 38,
          fontWeight: 450,
          color: "#7A7A7A",
          letterSpacing: -0.8,
        }}
      >
        {COPY.composerPlaceholder}
      </div>
    </div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderTop: `2px solid ${COLOR.line}`,
        paddingTop: 22,
      }}
    >
      <ToolIcons size={32} />
      <div
        style={{
          background: "#A3A3A3",
          color: "#fff",
          borderRadius: 99,
          padding: "12px 28px",
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 26,
          lineHeight: 1.1,
        }}
      >
        {COPY.studio.post_}
      </div>
    </div>
  </div>
);

export const Cursor: React.FC<{
  t: number;
  /** Keyframes; the pointer eases between them. */
  path: { at: number; x: number; y: number }[];
  clicks?: number[];
  scale?: number;
}> = ({ t, path, clicks = [], scale = 1 }) => {
  if (t < path[0].at) return null;
  let { x, y } = path[0];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    if (t >= a.at) {
      const p = tween(t, a.at, b.at - a.at, 0, 1, INOUT);
      x = a.x + (b.x - a.x) * p;
      // A slight arc: hands don't move in straight lines.
      y =
        a.y +
        (b.y - a.y) * p -
        Math.sin(p * Math.PI) * Math.abs(b.x - a.x) * 0.08;
    }
  }
  const s = clicks.reduce((acc, c) => acc * press(t, c) ** 2, 1);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale})`,
        transformOrigin: "0 0",
      }}
    >
      {clicks.map((c) =>
        t >= c && t < c + 0.5 ? (
          <div
            key={c}
            style={{
              position: "absolute",
              width: 110,
              height: 110,
              left: -55,
              top: -55,
              borderRadius: "50%",
              border: `${tween(t, c, 0.5, 8, 0)}px solid ${COLOR.accent}`,
              boxSizing: "border-box",
              transform: `scale(${tween(t, c, 0.5, 0.2, 1)})`,
            }}
          />
        ) : null,
      )}
      <svg
        width={54}
        height={54}
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          left: -7,
          top: -5,
          transform: `scale(${s})`,
          transformOrigin: "7px 5px",
          filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.28))",
        }}
      >
        <path
          d="M3 2l17.5 9.2-7.6 2-3.6 7.3z"
          fill={COLOR.ink}
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

const two = (n: number) => String(Math.floor(n)).padStart(2, "0");

/** Monospace labels in the four corners. Lives above every scene. */
export const CornerLabels: React.FC<{ t: number }> = ({ t }) => {
  const i = Math.max(
    0,
    SCENES.findIndex((s) => t >= s.from && t < s.to),
  );
  const scene = SCENES[i];
  const tc = (sec: number) =>
    `${two(sec / 60)}:${two(sec % 60)}:${two(Math.round((sec % 1) * FPS) % FPS)}`;
  // The hook ends on a card that turns the frame white.
  const dark = scene.id === "hook" ? t < 3.83 : scene.dark;
  const base: React.CSSProperties = {
    position: "absolute",
    fontFamily: MONO,
    fontSize: 21,
    fontWeight: 500,
    lineHeight: 1,
    letterSpacing: -0.2,
    fontVariantNumeric: "tabular-nums",
    color: dark ? "rgba(255,255,255,0.92)" : "rgba(17,17,17,0.62)",
    // Scenes where cards travel behind the labels get a plate in the scene color.
    background:
      scene.id === "hook" && dark
        ? COLOR.accent
        : scene.id === "app"
          ? COLOR.bg
          : undefined,
    padding: "7px 10px",
    margin: "-7px -10px",
    borderRadius: 8,
  };
  return (
    <AbsoluteFill>
      <div style={{ ...base, left: 48, top: 44 }}>{COPY.brand}</div>
      <div style={{ ...base, right: 48, top: 44 }}>{tc(t)}</div>
      <div style={{ ...base, left: 48, bottom: 44 }}>
        {two(i + 1)} {scene.label}
      </div>
      <div style={{ ...base, right: 48, bottom: 44 }}>
        {tc(scene.from)} / {tc(DURATION)}
      </div>
    </AbsoluteFill>
  );
};

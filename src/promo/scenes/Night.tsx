import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import {
  Caret,
  INOUT,
  OUT,
  caretOn,
  display,
  pop,
  press,
  tween,
  typedCount,
  useT,
} from "../anim";
import { COLOR, COPY, CPS, T } from "../config";
import { SANS } from "../fonts";
import { Avatar, Cursor, Icon } from "../ui";

const rnd = (n: number) => Math.abs(Math.sin(n * 91.345) * 47453.5453) % 1;

// Constellation points, kept clear of the thread in the middle.
const LINKS: [number, number][][] = [
  [
    [130, 230],
    [300, 370],
    [190, 590],
    [320, 780],
    [150, 910],
  ],
  [
    [1780, 220],
    [1630, 390],
    [1740, 580],
    [1600, 770],
    [1780, 900],
  ],
];

const Stars: React.FC<{ t: number; speed: number }> = ({ t, speed }) => {
  const stars = useMemo(
    () =>
      Array.from({ length: 340 }, (_, i) => ({
        a: rnd(i + 1) * Math.PI * 2,
        r: 200 + rnd(i + 500) * 1500,
        z: rnd(i + 900),
      })),
    [],
  );
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {stars.map((s, i) => {
        const at = (extra: number) => {
          const z = 1 - ((s.z + t * 0.035 + speed + extra) % 1);
          const k = 0.42 / (z + 0.12);
          return {
            x: 960 + Math.cos(s.a) * s.r * k,
            y: 540 + Math.sin(s.a) * s.r * k,
            z,
          };
        };
        const p = at(0);
        const o =
          Math.min(1, (1 - p.z) * 1.7) *
          Math.min(1, p.z * 8) *
          (0.65 + 0.35 * Math.sin(t * 3 + i));
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={1.3 + (1 - p.z) * 2.6}
            fill={i % 13 === 0 ? COLOR.accent : "#fff"}
            opacity={o}
          />
        );
      })}
    </svg>
  );
};

const CARD_W = 1040;
const CARD_X = (1920 - CARD_W) / 2;

const Message: React.FC<{
  letter: string;
  tint: number;
  name: string;
  text: React.ReactNode;
  children?: React.ReactNode;
}> = ({ letter, tint, name, text, children }) => (
  <div
    style={{
      display: "flex",
      gap: 26,
      alignItems: "flex-start",
      fontFamily: SANS,
      color: "#fff",
    }}
  >
    <Avatar size={76} letter={letter} tint={tint} />
    <div style={{ flex: 1 }}>
      <div
        style={{
          fontWeight: 600,
          fontSize: 28,
          lineHeight: 1.1,
          letterSpacing: -0.5,
          color: "#A9A9B0",
        }}
      >
        {name}
      </div>
      <div
        style={{
          marginTop: 6,
          fontWeight: 550,
          fontSize: 44,
          lineHeight: 1.2,
          letterSpacing: -1.3,
        }}
      >
        {text}
      </div>
    </div>
    {children}
  </div>
);

export const Night: React.FC = () => {
  const t = useT();
  const { night } = COPY;
  const shrink = tween(t, T.night.shrink, 0.55, 0, 1, INOUT);
  const post = pop(t, T.night.post, 16, 150);
  const sent = tween(t, T.night.send, 0.4, 0, 1, OUT);
  const isSent = t >= T.night.send;
  const answer = pop(t, T.night.answer, 15, 170);
  const like = pop(t, T.night.like, 9, 260);
  const n = typedCount(t, night.reply, T.night.type, CPS.reply);
  const punch = isSent
    ? 0.07 * tween(t, T.night.send, 0.5) + (t - T.night.send) * 0.008
    : 0;

  const row: React.CSSProperties = {
    position: "absolute",
    left: 0,
    width: CARD_W,
    boxSizing: "border-box",
    padding: "30px 34px",
    borderRadius: 32,
    background: COLOR.nightCard,
    boxShadow:
      "0 0 0 1px rgba(255,255,255,0.12), 0 40px 80px -20px rgba(0,0,0,0.9)",
  };
  // Thread rows; the reply box collapses into a sent message.
  const Y = { post: 0, reply: 178, answer: 356 };

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(90% 80% at 50% 55%, #18181D 0%, ${COLOR.night} 70%)`,
        overflow: "hidden",
      }}
    >
      <Stars
        t={t}
        speed={
          tween(t, -0.1, 0.9, -0.22, 0) + tween(t, T.night.send, 1.2, 0, 0.12)
        }
      />
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        {LINKS.map((pts, g) =>
          pts.map(([x, y], i) => {
            const p = tween(t, T.night.send + 0.1 + i * 0.14, 0.4);
            const next = pts[i + 1];
            return (
              <g key={`${g}-${i}`} opacity={p}>
                {next ? (
                  <line
                    x1={x}
                    y1={y}
                    x2={x + (next[0] - x) * p}
                    y2={y + (next[1] - y) * p}
                    stroke={COLOR.accent}
                    strokeWidth={2.5}
                    opacity={0.75}
                  />
                ) : null}
                <circle cx={x} cy={y} r={5 + 2 * p} fill="#fff" />
              </g>
            );
          }),
        )}
      </svg>

      <AbsoluteFill style={{ transform: `scale(${1 + punch})` }}>
        <div
          style={{
            ...display(190, "#fff"),
            position: "absolute",
            left: 0,
            right: 0,
            top: 540 - 198 - shrink * 238,
            textAlign: "center",
            transform: `scale(${1 - shrink * 0.56})`,
            transformOrigin: "50% 0",
          }}
        >
          {night.title.map((line, i) => {
            const at = i * 0.5 - 0.04;
            const p = tween(t, at, 0.5);
            const v = tween(t + 1 / 60, at, 0.5) - p;
            return (
              <div
                key={line}
                style={{
                  transform: `translateY(${(1 - p) * 120}px)`,
                  opacity: Math.min(1, p * 2),
                  filter: v > 0.004 ? `blur(${v * 90}px)` : undefined,
                  color: i === 0 ? "#fff" : "#9A9AA2",
                }}
              >
                {line}
              </div>
            );
          })}
        </div>

        {post > 0 ? (
          <div
            style={{
              position: "absolute",
              left: CARD_X,
              top: 372,
              width: CARD_W,
              transform: `translateY(${(1 - post) * 500 - answer * 14}px)`,
              opacity: Math.min(1, post * 2),
            }}
          >
            {/* The thread: one segment between each pair of avatars. */}
            {[sent, answer].map((p, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 70,
                  top: 112 + i * 178,
                  width: 4,
                  height: 90 * Math.min(1, p),
                  background: COLOR.accent,
                  borderRadius: 2,
                  zIndex: 2,
                }}
              />
            ))}
            <div style={{ ...row, top: Y.post }}>
              <Message
                letter="m"
                tint={3}
                name={night.author}
                text={night.post}
              >
                <div style={{ position: "relative", alignSelf: "center" }}>
                  <Icon
                    name="heart"
                    size={46}
                    color={like > 0 ? COLOR.accent : "#7D7D85"}
                    fill={like > 0 ? COLOR.accent : "none"}
                  />
                  {like > 0 ? (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        transform: `scale(${0.5 + like * 0.5 + 0.35 * tween(t, T.night.like, 0.35, 1, 0)})`,
                      }}
                    >
                      <Icon
                        name="heart"
                        size={46}
                        color={COLOR.accent}
                        fill={COLOR.accent}
                      />
                    </div>
                  ) : null}
                </div>
              </Message>
            </div>
            <div
              style={{
                ...row,
                top: Y.reply,
                transform: isSent
                  ? `translateY(${(1 - pop(t, T.night.send, 11, 200)) * 34}px)`
                  : undefined,
                boxShadow: isSent
                  ? row.boxShadow
                  : `0 0 0 3px ${COLOR.accent}, 0 40px 80px -20px rgba(0,0,0,0.9)`,
              }}
            >
              <Message
                letter="y"
                tint={1}
                name="you"
                text={
                  <>
                    {night.reply.slice(0, n)}
                    {isSent ? null : (
                      <Caret on={caretOn(t, n > 0 && n < night.reply.length)} />
                    )}
                    {n === 0 ? " " : ""}
                  </>
                }
              >
                <div
                  style={{
                    alignSelf: "center",
                    borderRadius: 99,
                    padding: "18px 34px",
                    background: COLOR.accent,
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 32,
                    lineHeight: 1.1,
                    letterSpacing: -0.6,
                    transform: `scale(${press(t, T.night.send) * (1 - sent)})`,
                    opacity: 1 - sent,
                  }}
                >
                  {night.send}
                </div>
              </Message>
            </div>
            {answer > 0 ? (
              <div
                style={{
                  ...row,
                  top: Y.answer,
                  transform: `translateY(${(1 - answer) * 90}px) scale(${0.94 + 0.06 * answer})`,
                  opacity: Math.min(1, answer * 2),
                }}
              >
                <Message
                  letter="m"
                  tint={3}
                  name={night.author}
                  text={night.answer}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {t < T.night.send + 0.5 ? (
          <div style={{ opacity: 1 - tween(t, T.night.send + 0.25, 0.25) }}>
            <Cursor
              t={t}
              path={[
                { at: 3.0, x: 1700, y: 1130 },
                {
                  at: T.night.send - 0.1,
                  x: CARD_X + CARD_W - 84,
                  y: 372 + Y.reply + 84,
                },
              ]}
              clicks={[T.night.send]}
            />
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

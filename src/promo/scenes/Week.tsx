import React from "react";
import { AbsoluteFill } from "remotion";
import { display, pop, tween, useT } from "../anim";
import { COLOR, COPY, T } from "../config";
import { MONO, SANS } from "../fonts";
import { Icon, SHADOW } from "../ui";

const GRID = { x: 250, y: 330, w: 1500, h: 640 };
const GAP = 22;
const COL = (GRID.w - GAP * 3) / 4;
const HEAD = 66;
const [H0, H1] = [8.4, 18];
const yOf = (hour: number) =>
  HEAD + ((hour - H0) / (H1 - H0)) * (GRID.h - HEAD);

export const Week: React.FC = () => {
  const t = useT();
  const { week } = COPY;
  const last = week.posts.length - 1;
  const heroHit =
    t >= T.week.hero
      ? Math.exp(-(t - T.week.hero) * 9) * Math.sin((t - T.week.hero) * 42)
      : 0;

  return (
    <AbsoluteFill style={{ background: COLOR.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translateY(${heroHit * 7}px) scale(${1 + t * 0.007})`,
        }}
      >
        <div
          style={{
            ...display(168),
            position: "absolute",
            left: GRID.x - 8,
            top: 112,
            display: "flex",
            gap: 168 * 0.2,
          }}
        >
          {week.title.map((word, i) => {
            const at = T.week.title + i * 0.13 - 0.05;
            const p = pop(t, at, 16, 200);
            const v = Math.abs(p - pop(t - 1 / 60, at, 16, 200)) * 150;
            return (
              <span
                key={word}
                style={{
                  display: "inline-block",
                  transform: `translateY(${(1 - p) * 130}px)`,
                  opacity: Math.min(1, p * 2),
                  filter:
                    v > 1 ? `blur(${Math.min(v * 0.4, 12)}px)` : undefined,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        <div
          style={{
            position: "absolute",
            left: GRID.x,
            top: GRID.y,
            width: GRID.w,
            height: GRID.h,
          }}
        >
          {[9, 12, 15, 18].map((h) => (
            <div
              key={h}
              style={{
                position: "absolute",
                right: "100%",
                marginRight: 26,
                top: yOf(h) - 11,
                fontFamily: MONO,
                fontSize: 22,
                lineHeight: 1,
                whiteSpace: "nowrap",
                color: COLOR.muted,
                opacity: h === 18 ? 0 : tween(t, 0.2, 0.3),
              }}
            >
              {h > 12 ? h - 12 : h} {h >= 12 ? "pm" : "am"}
            </div>
          ))}
          {week.days.map((day, c) => {
            const p = pop(t, 0.12 + c * 0.07, 17, 170);
            return (
              <div
                key={day}
                style={{
                  position: "absolute",
                  left: c * (COL + GAP),
                  top: 0,
                  width: COL,
                  height: GRID.h,
                  boxSizing: "border-box",
                  borderRadius: 28,
                  background: "#fff",
                  boxShadow: `0 0 0 1px ${COLOR.line}, ${SHADOW.soft}`,
                  transform: `translateY(${(1 - p) * 260}px)`,
                  opacity: Math.min(1, p * 2),
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 24,
                    top: 19,
                    fontFamily: SANS,
                    fontWeight: 750,
                    fontSize: 32,
                    lineHeight: 1,
                    letterSpacing: -0.8,
                    color: COLOR.ink,
                  }}
                >
                  {day}
                </div>
                {[9, 12, 15].map((h) => (
                  <div
                    key={h}
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: yOf(h),
                      height: 1,
                      background: COLOR.line,
                    }}
                  />
                ))}
              </div>
            );
          })}

          {week.posts.map((post, i) => {
            const hero = i === last;
            const at = hero
              ? T.week.hero - 0.2
              : T.week.posts + i * T.week.step;
            // The hero drops onto the page and lands exactly on the beat.
            const p = hero
              ? tween(t, at, 0.2, 0, 1, (n) => n * n)
              : pop(t, at, 13, 200);
            if (p <= 0) return null;
            const tick = pop(t, T.week.ticks + i * 0.06, 12, 260);
            return (
              <div
                key={post.text}
                style={{
                  position: "absolute",
                  left: post.day * (COL + GAP) + 12,
                  top: yOf(post.hour),
                  width: COL - 24,
                  height: 164,
                  boxSizing: "border-box",
                  padding: "18px 20px",
                  borderRadius: 20,
                  background: hero ? COLOR.accent : "#F4F4F3",
                  color: hero ? "#fff" : COLOR.ink,
                  boxShadow: hero
                    ? `0 ${20 + (1 - p) * 80}px ${36 + (1 - p) * 70}px -12px rgba(242,87,15,0.55)`
                    : "0 0 0 1px rgba(17,17,17,0.06), 0 12px 22px -12px rgba(17,17,17,0.2)",
                  opacity: Math.min(1, p * (hero ? 4 : 2)),
                  transform: hero
                    ? `scale(${2.1 - 1.1 * p}) rotate(${(1 - p) * -9}deg)`
                    : `translateY(${(1 - p) * 60}px) scale(${0.82 + 0.18 * p})`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    height: 30,
                  }}
                >
                  <span
                    style={{
                      fontFamily: MONO,
                      fontWeight: 500,
                      fontSize: 23,
                      letterSpacing: -0.6,
                      color: hero ? "#fff" : COLOR.muted,
                    }}
                  >
                    {post.time}
                  </span>
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 15,
                      background: hero ? "#fff" : COLOR.ink,
                      color: hero ? COLOR.accent : "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: `scale(${tick})`,
                    }}
                  >
                    <Icon name="check" size={20} stroke={3.4} />
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 12,
                    fontFamily: SANS,
                    fontWeight: 600,
                    fontSize: 28,
                    lineHeight: 1.2,
                    letterSpacing: -0.7,
                  }}
                >
                  {post.text}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

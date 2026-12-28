import React from "react";
import { AbsoluteFill } from "remotion";
import { display, pop, press, tween, useT } from "../anim";
import { COLOR, COPY, T } from "../config";
import { MONO, SANS } from "../fonts";
import { Cursor, Logo, SHADOW } from "../ui";

const CARD = { x: 210, y: 116, w: 1500, h: 848 };
const PAD = 72;
const CTA = { w: 420, h: 100 };

export const EndCard: React.FC = () => {
  const t = useT();
  const { end } = COPY;
  const card = pop(t, -0.08, 17, 150);
  const logo = pop(t, T.end.logo - 0.04, 11, 190);
  const cta = pop(t, T.end.cta, 13, 190);
  const url = tween(t, T.end.cta - 0.1, 0.5);

  return (
    <AbsoluteFill style={{ background: COLOR.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${1 + tween(t, 0, 6, 0, 0.022, (n) => n)})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: CARD.x,
            top: CARD.y,
            width: CARD.w,
            height: CARD.h,
            borderRadius: 48,
            background: "#fff",
            boxShadow: `0 0 0 1px ${COLOR.line}, ${SHADOW.lifted}`,
            transform: `perspective(2000px) translateY(${(1 - card) * 520}px) rotateX(${(1 - card) * -24}deg)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: PAD,
              top: 64,
              display: "flex",
              alignItems: "center",
              gap: 24,
            }}
          >
            <div
              style={{
                transform: `scale(${logo}) rotate(${(1 - logo) * -50}deg)`,
              }}
            >
              <Logo size={88} />
            </div>
            <span
              style={{
                ...display(68),
                fontWeight: 750,
                opacity: tween(t, 0.08, 0.25),
                transform: `translateX(${tween(t, 0.08, 0.5, -36, 0)}px)`,
              }}
            >
              {COPY.brand}
            </span>
          </div>

          <div
            style={{
              ...display(124),
              position: "absolute",
              left: PAD - 6,
              top: 196,
            }}
          >
            {end.tagline.map((line, i) => {
              const at = T.end.tagline[i] - 0.05;
              const p = pop(t, at, 17, 190);
              const v = Math.abs(p - pop(t - 1 / 60, at, 17, 190)) * 110;
              return (
                <div
                  key={line}
                  style={{
                    color: i === 0 ? "#8A8A8A" : COLOR.ink,
                    transform: `translateY(${(1 - p) * 90}px)`,
                    opacity: Math.min(1, p * 2),
                    filter:
                      v > 1 ? `blur(${Math.min(10, v * 0.4)}px)` : undefined,
                  }}
                >
                  {line}
                </div>
              );
            })}
          </div>

          <div
            style={{
              position: "absolute",
              left: PAD,
              right: PAD,
              top: 498,
              display: "flex",
              gap: 24,
            }}
          >
            {end.stats.map((s, i) => {
              const at = T.end.tiles + i * 0.25;
              const p = pop(t, at, 14, 190);
              return (
                <div
                  key={s.label}
                  style={{
                    flex: 1,
                    height: 146,
                    boxSizing: "border-box",
                    borderRadius: 28,
                    padding: "0 32px",
                    background: COLOR.bg,
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    opacity: Math.min(1, p * 2),
                    transform: `translateY(${(1 - p) * 90}px) scale(${0.9 + 0.1 * p})`,
                  }}
                >
                  <span
                    style={{ ...display(100, COLOR.accent), lineHeight: 1 }}
                  >
                    {Math.round(tween(t, at, 0.6, 0, s.value))}
                  </span>
                  <span
                    style={{
                      fontFamily: SANS,
                      fontWeight: 600,
                      fontSize: 32,
                      lineHeight: 1.1,
                      letterSpacing: -0.8,
                      color: COLOR.ink,
                    }}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div
            style={{
              position: "absolute",
              left: PAD,
              top: CARD.h - 64 - CTA.h,
              height: CTA.h,
              display: "flex",
              alignItems: "center",
              fontFamily: MONO,
              fontWeight: 500,
              fontSize: 38,
              letterSpacing: -1.2,
              color: COLOR.ink,
              opacity: url,
              transform: `translateX(${(1 - url) * -40}px)`,
            }}
          >
            {COPY.url}
          </div>
          <div
            style={{
              position: "absolute",
              right: PAD,
              bottom: 64,
              width: CTA.w,
              height: CTA.h,
              borderRadius: 99,
              background: COLOR.accent,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 42,
              letterSpacing: -1.2,
              boxShadow: "0 22px 36px -14px rgba(242,87,15,0.65)",
              transform: `scale(${cta * press(t, T.end.click)})`,
            }}
          >
            {COPY.cta}
          </div>
        </div>
        <Cursor
          t={t}
          path={[
            { at: 3.15, x: 1900, y: 1130 },
            {
              at: T.end.click - 0.1,
              x: CARD.x + CARD.w - PAD - 70,
              y: CARD.y + CARD.h - 64 - 34,
            },
          ]}
          clicks={[T.end.click]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

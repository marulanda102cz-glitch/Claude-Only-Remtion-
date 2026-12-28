import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { IN, pop, press, tween, useT } from "../anim";
import { COLOR, COPY, T } from "../config";
import { SANS } from "../fonts";
import { Cursor, Icon, Logo, SHADOW } from "../ui";

const WIN = { x: 170, y: 120, w: 1580, h: 840 };
const SIDE = 350;
const RES = 2.5;
const COLS = 4;
const ROWS = 2;
const NAV_ICONS = ["calendar", "drafts", "queue", "replies"] as const;
const BTN = { x: 28, y: 122, w: SIDE - 56, h: 72 };

const Skeleton: React.FC<{
  t: number;
  x: number;
  style: React.CSSProperties;
}> = ({ t, x, style }) => {
  // One highlight sweeps across the whole window, so neighbours stay in phase.
  const sweep = ((t * 1500) % 2400) - 500 - x;
  return (
    <div
      style={{
        borderRadius: 14,
        backgroundColor: COLOR.skeleton,
        backgroundImage:
          "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%)",
        backgroundSize: "420px 100%",
        backgroundRepeat: "no-repeat",
        backgroundPosition: `${sweep}px 0`,
        ...style,
      }}
    />
  );
};

export const AppShell: React.FC = () => {
  const t = useT();
  const { app } = COPY;
  const enter = pop(t, -0.05, 19, 110);
  const zoom = 1.45 - 0.45 * enter;
  const push = tween(t, T.app.click + 0.05, 0.95, 0, 1, IN);
  const titleIn = tween(t, T.app.title, 0.4);

  const gridX = SIDE + 44;
  const gridW = WIN.w - SIDE - 88;
  const gap = 20;
  const colW = (gridW - gap * (COLS - 1)) / COLS;
  const btnCenter = { x: BTN.x + BTN.w / 2, y: BTN.y + BTN.h / 2 };

  return (
    <AbsoluteFill style={{ background: COLOR.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          // Pushes into the button that was just clicked.
          transform: `translate(${push * (960 - WIN.x - btnCenter.x)}px, ${push * (540 - WIN.y - btnCenter.y)}px) scale(${1 + push * 2.4})`,
          transformOrigin: `${WIN.x + btnCenter.x}px ${WIN.y + btnCenter.y}px`,
        }}
      >
        {/* Laid out at RES times the size and scaled back, so the 3D layer stays sharp when the camera pushes in. */}
        <div
          style={{
            position: "absolute",
            left: WIN.x - (WIN.w * (RES - 1)) / 2,
            top: WIN.y - (WIN.h * (RES - 1)) / 2,
            width: WIN.w * RES,
            height: WIN.h * RES,
            transform: `perspective(2200px) scale3d(${zoom / RES}, ${zoom / RES}, ${1 / RES}) rotateX(${(1 - enter) * 16 + 3 - t}deg) rotateY(${(1 - enter) * -18 - 4 + t * 1.3}deg)`,
          }}
        >
          <div
            style={{
              position: "relative",
              zoom: RES,
              width: WIN.w,
              height: WIN.h,
              borderRadius: 30,
              background: "#fff",
              boxShadow: `0 0 0 1px ${COLOR.line}, ${SHADOW.lifted}`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                width: SIDE,
                background: "#FAFAF9",
                borderRight: `1px solid ${COLOR.line}`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 32,
                  top: 36,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  opacity: tween(t, -0.1, 0.2),
                }}
              >
                <Logo size={50} />
                <span
                  style={{
                    fontFamily: SANS,
                    fontWeight: 750,
                    fontSize: 34,
                    letterSpacing: -1.2,
                    color: COLOR.ink,
                  }}
                >
                  {COPY.brand}
                </span>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: BTN.x,
                  top: BTN.y,
                  width: BTN.w,
                  height: BTN.h,
                  borderRadius: 18,
                  background: COLOR.accent,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  fontFamily: SANS,
                  fontWeight: 700,
                  fontSize: 30,
                  letterSpacing: -0.6,
                  boxShadow: "0 14px 26px -10px rgba(242,87,15,0.6)",
                  transform: `scale(${pop(t, 0.04) * press(t, T.app.click)})`,
                }}
              >
                <Icon name="plus" size={30} stroke={2.8} />
                {app.newPost}
              </div>
              {app.nav.map((label, i) => {
                const p = pop(t, T.app.nav + i * 0.09);
                return (
                  <div
                    key={label}
                    style={{
                      position: "absolute",
                      left: 28,
                      width: SIDE - 56,
                      top: 226 + i * 72,
                      height: 62,
                      boxSizing: "border-box",
                      borderRadius: 16,
                      padding: "0 20px",
                      display: "flex",
                      alignItems: "center",
                      gap: 18,
                      background: i === 0 ? "#EFEFED" : "transparent",
                      color: i === 0 ? COLOR.ink : COLOR.muted,
                      fontFamily: SANS,
                      fontWeight: i === 0 ? 650 : 550,
                      fontSize: 29,
                      letterSpacing: -0.5,
                      opacity: Math.min(1, p),
                      transform: `translateX(${(1 - p) * -60}px)`,
                    }}
                  >
                    <Icon name={NAV_ICONS[i]} size={29} />
                    {label}
                  </div>
                );
              })}
              <div
                style={{
                  position: "absolute",
                  left: 32,
                  bottom: 32,
                  display: "flex",
                  gap: 16,
                  alignItems: "center",
                  opacity: tween(t, 0.7, 0.3),
                }}
              >
                <Skeleton
                  t={t}
                  x={32}
                  style={{ width: 52, height: 52, borderRadius: 26 }}
                />
                <Skeleton
                  t={t}
                  x={100}
                  style={{ width: 150, height: 20, borderRadius: 10 }}
                />
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                left: gridX,
                top: 40,
                right: 44,
                height: 64,
              }}
            >
              <Skeleton
                t={t}
                x={gridX}
                style={{
                  position: "absolute",
                  top: 8,
                  width: 260,
                  height: 44,
                  opacity: tween(t, 0.5, 0.2) * (1 - titleIn),
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontFamily: SANS,
                  opacity: titleIn,
                  transform: `translateY(${(1 - titleIn) * 18}px)`,
                }}
              >
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: 52,
                    letterSpacing: -2.4,
                    color: COLOR.ink,
                  }}
                >
                  {app.title}
                </span>
                <span
                  style={{
                    fontWeight: 550,
                    fontSize: 28,
                    letterSpacing: -0.5,
                    color: COLOR.muted,
                  }}
                >
                  {app.empty}
                </span>
              </div>
            </div>

            {Array.from({ length: COLS }, (_, c) => {
              const x = gridX + c * (colW + gap);
              const day = tween(t, T.app.title + 0.1 + c * 0.07, 0.35);
              return (
                <React.Fragment key={c}>
                  <Skeleton
                    t={t}
                    x={x}
                    style={{
                      position: "absolute",
                      left: x,
                      top: 142,
                      width: 84,
                      height: 24,
                      opacity:
                        tween(t, 0.6 + c * 0.06, 0.2, 0, 1, Easing.linear) *
                        (1 - day),
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: x,
                      top: 134,
                      fontFamily: SANS,
                      fontWeight: 650,
                      fontSize: 29,
                      letterSpacing: -0.5,
                      color: COLOR.ink,
                      opacity: day,
                    }}
                  >
                    {COPY.week.days[c]}
                  </div>
                  {Array.from({ length: ROWS }, (_, r) => {
                    const p = pop(t, T.app.cells + (r * COLS + c) * 0.125);
                    const h = 292;
                    return (
                      <div
                        key={r}
                        style={{
                          position: "absolute",
                          left: x,
                          top: 188 + r * (h + gap),
                          width: colW,
                          height: h,
                          boxSizing: "border-box",
                          padding: 22,
                          borderRadius: 22,
                          border: `2px solid ${COLOR.line}`,
                          opacity: Math.min(1, p * 1.5),
                          transform: `translateY(${(1 - p) * 70}px) scale(${0.9 + 0.1 * p})`,
                        }}
                      >
                        <Skeleton
                          t={t}
                          x={x + 22}
                          style={{ width: 88, height: 22 }}
                        />
                        <Skeleton
                          t={t}
                          x={x + 22}
                          style={{ width: "100%", height: 22, marginTop: 26 }}
                        />
                        <Skeleton
                          t={t}
                          x={x + 22}
                          style={{
                            width: `${62 + ((c * 3 + r * 5) % 4) * 9}%`,
                            height: 22,
                            marginTop: 14,
                          }}
                        />
                        <Skeleton
                          t={t}
                          x={x + 22}
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: 21,
                            position: "absolute",
                            left: 22,
                            bottom: 22,
                          }}
                        />
                      </div>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
        <Cursor
          t={t}
          path={[
            { at: T.app.cursor, x: 1500, y: 1120 },
            {
              at: T.app.click - 0.12,
              x: WIN.x + btnCenter.x + 62,
              y: WIN.y + btnCenter.y + 10,
            },
          ]}
          clicks={[T.app.click]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

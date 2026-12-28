import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Caret,
  INOUT,
  OUT,
  WordSwap,
  caretOn,
  display,
  pop,
  press,
  textWidth,
  tween,
  typedCount,
  useT,
} from "../anim";
import { COLOR, COPY, CPS, T } from "../config";
import { SANS } from "../fonts";
import { Avatar, Cursor, Icon, SHADOW, ToolIcons } from "../ui";

const CARD = { x: 340, y: 452, w: 1240, h: 430 };
const SCHED = {
  x: CARD.x + CARD.w - 40 - 170 - 20 - 270,
  y: CARD.y + CARD.h - 34 - 78,
  w: 270,
  h: 78,
};
const POPOVER = {
  w: 350,
  h: 262,
  x: SCHED.x - 350 - 20,
  y: SCHED.y + SCHED.h / 2 - 131,
};

export const Studio: React.FC = () => {
  const t = useT();
  const { studio } = COPY;
  const size = 250;

  // The headline re-centers as each word lands.
  const leadW = textWidth(studio.lead, size);
  const space = size * 0.2;
  const widths = studio.swaps.map((w) => textWidth(w, size) + space);
  const slot = widths.reduce(
    (acc, w, i) =>
      acc +
      (w - (i ? widths[i - 1] : 0)) * tween(t, T.studio.swaps[i] - 0.08, 0.4),
    0,
  );
  const headX = 960 - (leadW + slot) / 2;
  const slam = pop(t, -0.06, 16, 220);

  const full = studio.post.join("");
  const n = typedCount(t, full, T.studio.type, CPS.post);
  const typing = n > 0 && n < full.length;
  const hl = tween(t, T.studio.highlight, 0.45, 0, 1, INOUT);
  let offset = 0;
  const parts = studio.post.map((text) => {
    const shown = Math.max(0, Math.min(text.length, n - offset));
    offset += text.length;
    return {
      shown: text.slice(0, shown),
      rest: text.slice(shown),
      isLast: n <= offset && n > offset - text.length,
    };
  });

  const card = pop(t, 0.1, 15, 130);
  const open = pop(t, T.studio.click + 0.03, 17, 260);
  const picked = t >= T.studio.pick;
  const done = pop(t, T.studio.pick + 0.04, 12, 240);

  // Hard cut to a close-up, then a slow drift.
  const close = t >= T.studio.closeUp;
  const drift = t - T.studio.closeUp;
  const scale = close
    ? 1.86 + drift * 0.045 + tween(t, T.studio.closeUp, 0.35, 0.22, 0)
    : 1 + t * 0.008;
  const focus = close
    ? { x: SCHED.x + 20, y: SCHED.y - 46 }
    : { x: 960, y: 540 };

  return (
    <AbsoluteFill
      style={{
        // Studio sweep: lit backdrop curving into the floor.
        background:
          "radial-gradient(75% 60% at 50% 34%, #FFFFFF 0%, #F5F5F5 58%, #E9E9E7 100%)",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          transform: `translate(${960 - focus.x}px, ${540 - focus.y}px) scale(${scale})`,
          transformOrigin: `${focus.x}px ${focus.y}px`,
        }}
      >
        <div
          style={{
            ...display(size),
            position: "absolute",
            left: headX,
            top: 128,
            transform: `scale(${1.5 - 0.5 * slam})`,
            opacity: tween(t, 0, 0.06, 0.2, 1),
          }}
        >
          {studio.lead}
          <span style={{ position: "absolute", left: leadW + space, top: 0 }}>
            <WordSwap
              words={studio.swaps}
              times={T.studio.swaps}
              t={t}
              size={size}
              align="left"
            />
          </span>
        </div>

        {/* Contact shadow on the studio floor */}
        <div
          style={{
            position: "absolute",
            left: CARD.x + 40,
            top: CARD.y + CARD.h + 28,
            width: CARD.w - 80,
            height: 56,
            borderRadius: "50%",
            background: "rgba(17,17,17,0.26)",
            filter: "blur(30px)",
            opacity: card,
            transform: `scaleX(${0.7 + 0.3 * card})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: CARD.x,
            top: CARD.y,
            width: CARD.w,
            height: CARD.h,
            boxSizing: "border-box",
            borderRadius: 38,
            background: "#fff",
            boxShadow: `0 0 0 1px ${COLOR.line}, ${SHADOW.lifted}`,
            transform: `translateY(${(1 - card) * 420}px) perspective(1800px) rotateX(${(1 - card) * -28}deg)`,
          }}
        >
          <div style={{ position: "absolute", left: 40, top: 40 }}>
            <Avatar size={84} letter="y" tint={0} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 152,
              right: 48,
              top: 44,
              fontFamily: SANS,
              fontWeight: 500,
              fontSize: 56,
              lineHeight: 1.32,
              letterSpacing: -1.7,
              color: COLOR.ink,
            }}
          >
            {n === 0 ? (
              <span style={{ position: "absolute", color: "#8A8A8A" }}>
                <Caret on={caretOn(t, false)} />
                <span style={{ marginLeft: 8 }}>
                  {COPY.composerPlaceholder}
                </span>
              </span>
            ) : null}
            {parts.map((p, i) => (
              <span
                key={i}
                style={
                  i === 1
                    ? {
                        backgroundImage:
                          "linear-gradient(rgba(242,87,15,0.24), rgba(242,87,15,0.24))",
                        backgroundRepeat: "no-repeat",
                        backgroundSize: `${hl * 100}% 100%`,
                        borderRadius: 8,
                      }
                    : undefined
                }
              >
                {p.shown}
                {p.isLast ? <Caret on={!hl && caretOn(t, typing)} /> : null}
                <span style={{ opacity: 0 }}>{p.rest}</span>
              </span>
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              left: 40,
              right: 40,
              bottom: 140,
              height: 2,
              background: COLOR.line,
            }}
          />
          <div style={{ position: "absolute", left: 44, bottom: 52 }}>
            <ToolIcons size={42} />
          </div>
          <div
            style={{
              position: "absolute",
              left: SCHED.x - CARD.x,
              top: SCHED.y - CARD.y,
              width: SCHED.w,
              height: SCHED.h,
              borderRadius: 99,
              background: COLOR.accent,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 34,
              letterSpacing: -0.8,
              boxShadow: "0 16px 28px -12px rgba(242,87,15,0.65)",
              transform: `scale(${press(t, T.studio.click) * (picked ? 1.12 - 0.12 * done : 1)})`,
            }}
          >
            <div style={{ transform: picked ? `scale(${done})` : undefined }}>
              <Icon
                name={picked ? "check" : "clock"}
                size={34}
                stroke={picked ? 3.2 : 2.4}
              />
            </div>
            {picked ? studio.scheduled : studio.schedule}
          </div>
          <div
            style={{
              position: "absolute",
              right: 40,
              top: SCHED.y - CARD.y,
              width: 170,
              height: SCHED.h,
              borderRadius: 99,
              background: COLOR.ink,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 34,
              letterSpacing: -0.8,
            }}
          >
            {studio.post_}
          </div>
        </div>

        {open > 0 ? (
          <div
            style={{
              position: "absolute",
              left: POPOVER.x,
              top: POPOVER.y,
              width: POPOVER.w,
              height: POPOVER.h,
              boxSizing: "border-box",
              padding: 14,
              borderRadius: 28,
              background: "#fff",
              boxShadow: `0 0 0 1px ${COLOR.line}, ${SHADOW.lifted}`,
              transformOrigin: "106% 50%",
              transform: `scale(${0.6 + 0.4 * open})`,
              opacity: Math.min(1, open * 2),
            }}
          >
            {studio.slots.map((slotLabel, i) => {
              const on = i === 1 ? tween(t, T.studio.pick - 0.5, 0.15) : 0;
              const hit = i === 1 && picked;
              return (
                <div
                  key={slotLabel}
                  style={{
                    height: 78,
                    borderRadius: 18,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 22px",
                    fontFamily: SANS,
                    fontWeight: 600,
                    fontSize: 33,
                    letterSpacing: -0.8,
                    color: hit ? "#fff" : COLOR.ink,
                    background: hit ? COLOR.ink : `rgba(17,17,17,${0.06 * on})`,
                    transform:
                      i === 1 ? `scale(${press(t, T.studio.pick)})` : undefined,
                  }}
                >
                  {slotLabel}
                  {hit ? <Icon name="check" size={30} stroke={3} /> : null}
                </div>
              );
            })}
          </div>
        ) : null}

        <Cursor
          t={t}
          scale={close ? 0.7 : 1}
          path={[
            { at: T.studio.cursor, x: 1750, y: 1130 },
            { at: T.studio.click - 0.1, x: SCHED.x + 196, y: SCHED.y + 46 },
            { at: T.studio.closeUp + 0.2, x: SCHED.x + 196, y: SCHED.y + 46 },
            {
              at: T.studio.pick - 0.12,
              x: POPOVER.x + 236,
              y: POPOVER.y + 142,
            },
          ]}
          clicks={[T.studio.click, T.studio.pick]}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{ background: "#fff", opacity: tween(t, 0, 0.12, 0.6, 0, OUT) }}
      />
    </AbsoluteFill>
  );
};

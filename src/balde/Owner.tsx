import React from "react";
import { useCurrentFrame } from "remotion";
import { Plug } from "./Bucket";
import { Person, mixPose, standing, walking, type Pose } from "./kit/Person";
import { EASE_IN, breathAt, glide, hop, mix, ramp, solid } from "./kit/anim";
import { BG, FG } from "./kit/config";
import type { Point } from "./kit/rig";
import { T } from "./timing";
import { BUCKET, HOLE, level, pouring } from "./world";

const S = 0.92;
const LEFT = 128;
/** Se agacha con aire para que la rodilla no tape el hueco, y al pararse se arrima al balde. */
const KNEEL = 1004;
const RIGHT = 940;

/** Mano al vaciar, al ir por otra jarra (fuera de cuadro) y al esperar. */
const POUR: Point = { x: 214, y: -240 };
const FETCH: Point = { x: -205, y: -130 };
const HOLD: Point = { x: 128, y: -96 };
const TILT = 78;

const toward = (a: Point, b: Point, p: number): Point => ({
  x: mix(a.x, b.x, p),
  y: mix(a.y, b.y, p),
});

/** Pasa un punto del mundo local (origen en el piso) al sistema del torso inclinado. */
const toTorso = (p: Point, pose: Pose): Point => {
  const a = (-pose.lean * Math.PI) / 180;
  const y = p.y + pose.hipY;
  return {
    x: p.x * Math.cos(a) - y * Math.sin(a),
    y: p.x * Math.sin(a) + y * Math.cos(a),
  };
};

/** Mano y giro de la jarra en cada frame. */
const jugAt = (frame: number) => {
  let hand = HOLD;
  let tilt = 0;
  T.pours.forEach(([a, b], i) => {
    // Sube a vaciar antes de la ventana.
    const lead = i === 0 ? 16 : Math.min(9, (a - T.pours[i - 1][1]) / 2);
    const up = glide(frame, [a - lead, a + 1]);
    hand = toward(hand, POUR, up);
    tilt = mix(tilt, TILT, glide(frame, [a - lead * 0.6, a + 3]));
    const next = T.pours[i + 1];
    if (next) {
      const mid = b + (next[0] - b) / 2;
      const back = glide(frame, [b, Math.min(mid, b + 12)]);
      hand = toward(hand, FETCH, back);
      tilt = mix(tilt, -12, back);
    } else {
      const down = glide(frame, [b, b + 6]);
      hand = toward(hand, HOLD, down);
      tilt = mix(tilt, 20, down);
    }
  });
  return { hand, tilt };
};

const Jug: React.FC<{ tilt: number }> = ({ tilt }) => (
  <g transform={`rotate(${tilt})`}>
    <path
      d="M 40 -46 C -14 -58 -14 58 40 40"
      fill="none"
      stroke={BG}
      strokeWidth={36}
    />
    <path
      d="M 30 -72 L 142 -84 L 128 -52 C 122 -30 148 10 146 52 C 145 74 134 82 118 82 L 54 82 C 38 82 27 74 26 52 C 24 12 46 -28 30 -72 Z"
      fill={FG}
      stroke={BG}
      strokeWidth={20}
      strokeLinejoin="round"
      paintOrder="stroke"
    />
    <path
      d="M 40 -46 C -14 -58 -14 58 40 40"
      fill="none"
      stroke={FG}
      strokeWidth={16}
    />
  </g>
);

const holdPose = (frame: number): Pose => {
  const { hand } = jugAt(frame);
  const reach = (hand.x - HOLD.x) / 100;
  return {
    ...standing(frame),
    near: hand,
    // El otro brazo compensa el peso.
    far: { x: 30 - reach * 26, y: 12 - Math.abs(reach) * 5 },
    lean: 1 + reach * 3,
    headTilt: 5 + pouring(frame) * 6,
    nearFoot: { x: -26, y: -22 },
    farFoot: { x: 44, y: -22 },
  };
};

/** Chorro de la jarra hasta la superficie. Se calcula desde la boca de la jarra. */
export const PourStream: React.FC = () => {
  const frame = useCurrentFrame();
  const force = pouring(frame);
  if (force <= 0.02 || frame > T.dry[1]) return null;
  const pose = holdPose(frame);
  const { tilt } = jugAt(frame);
  const spin = (deg: number, p: Point): Point => {
    const a = (deg * Math.PI) / 180;
    return {
      x: p.x * Math.cos(a) - p.y * Math.sin(a),
      y: p.x * Math.sin(a) + p.y * Math.cos(a),
    };
  };
  const mouth = spin(
    pose.lean,
    toward(
      pose.near,
      {
        x: pose.near.x + spin(tilt, { x: 136, y: -76 }).x,
        y: pose.near.y + spin(tilt, { x: 136, y: -76 }).y,
      },
      1,
    ),
  );
  const x = LEFT + mouth.x * S;
  const y = (mouth.y - pose.hipY) * S;
  const end = level(frame) + 14;
  const [a, b] =
    T.pours.find(([, to]) => frame <= to + 1) ?? T.pours[T.pours.length - 1];
  // Cae al empezar y se despega de la jarra al terminar.
  const head = mix(y, end, ramp(frame, [a, a + 6], EASE_IN));
  const tail = mix(y, end, ramp(frame, [b - 5, b + 1], EASE_IN));
  if (head - tail < 4) return null;
  const n = 14;
  const pts = Array.from({ length: n + 1 }, (_, i) => mix(tail, head, i / n));
  const at = (yy: number) => {
    const u = (yy - y) / (end - y);
    return {
      cx: x + 44 * Math.sqrt(Math.max(0, u)),
      w: mix(21, 14, u) + Math.sin(yy * 0.05 - frame * 0.8) * 2.5,
    };
  };
  const right = pts.map((yy) => `${at(yy).cx + at(yy).w} ${yy}`);
  const left = pts.map((yy) => `${at(yy).cx - at(yy).w} ${yy}`).reverse();
  return (
    <g strokeLinejoin="round">
      <path
        d={`M ${right.join(" L ")} L ${left.join(" L ")} Z`}
        fill={FG}
        stroke={BG}
        strokeWidth={16}
        paintOrder="stroke"
      />
      <path
        d={`M ${pts.map((yy) => `${at(yy).cx} ${yy}`).join(" L ")}`}
        fill="none"
        stroke={BG}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeDasharray="30 62"
        strokeDashoffset={-frame * 17}
      />
    </g>
  );
};

/** Agachado frente al hueco. Se dibuja volteado, así que mira hacia el balde. */
const crouched = (frame: number, push: number): Pose => {
  const breath = breathAt(frame, 1);
  const pose: Pose = {
    hipY: 142,
    lean: 24 + breath * 0.8 + push * 9,
    headTilt: -8 + breath * 1.4,
    near: { x: 0, y: 0 },
    far: { x: 0, y: 0 },
    nearFoot: { x: 34, y: -22 },
    farFoot: { x: -34, y: -22 },
    breath,
  };
  return {
    ...pose,
    near: toTorso({ x: 128, y: -196 }, pose),
    far: toTorso({ x: 150, y: -190 }, pose),
  };
};

const Left: React.FC = () => {
  const frame = useCurrentFrame();
  const walk = ramp(frame, T.walk, (t) => t);
  const x = mix(LEFT, KNEEL, walk);
  const distance = (x - LEFT) / S;
  const down = glide(frame, T.jugDown);
  const start = holdPose(frame);
  const go = ramp(frame, [T.walk[0], T.walk[0] + 6]);
  const stop = ramp(frame, [T.walk[1] - 5, T.walk[1]]);
  const free: Pose = {
    ...start,
    near: toward(start.near, { x: 24, y: 6 }, down),
  };
  const pose = mixPose(
    mixPose(free, walking(distance, 0.12), go),
    standing(frame),
    stop,
  );
  const { tilt } = jugAt(frame);
  const held = frame < T.jugDown[0] + 3;
  // Suelta la jarra vacía: cae junto a sus pies y sale de cuadro cuando la cámara se acerca.
  const fall = ramp(frame, [T.jugDown[0] + 3, T.jugDown[0] + 13], EASE_IN);
  return (
    <>
      <g transform={`translate(${x} 0) scale(${S})`}>
        <Person
          pose={{
            ...pose,
            nearHandItem: held ? <Jug tilt={tilt} /> : undefined,
          }}
        />
      </g>
      {!held && frame < 400 ? (
        <g
          transform={`translate(${mix(LEFT + 118, LEFT + 34, fall)} ${mix(-458, -72, fall)}) ${hop(frame, T.jugDown[0] + 13, 14)} scale(${S}) rotate(${mix(20, 0, fall)})`}
        >
          <Jug tilt={0} />
        </g>
      ) : null}
    </>
  );
};

const Right: React.FC = () => {
  const frame = useCurrentFrame();
  const spin = Math.cos(ramp(frame, T.turn) * Math.PI);
  // Nunca llega a verse de canto.
  const turn = Math.sign(spin || 1) * Math.max(0.3, Math.abs(spin));
  const sit = solid(frame, T.crouch);
  const up = solid(frame, T.standUp);
  const push = ramp(frame, T.plug, EASE_IN);
  const down = crouched(frame, push);
  const x = mix(KNEEL, RIGHT, up);

  // Lleva el parche del bolsillo al hueco y lo empuja.
  const target = { x: (KNEEL - HOLE.x - 30) / S, y: HOLE.y / S };
  const grab = glide(frame, [T.plug[0] - 10, T.plug[0]]);
  const pocket = { x: 96, y: -120 };
  const wait = { x: 128, y: -196 };
  const hand = toward(toward(wait, pocket, grab), target, push);
  const busy: Pose = { ...down, near: toTorso(hand, down) };

  // Al final queda de pie, con la mano en el borde del balde lleno.
  const rest: Pose = { ...standing(frame), lean: 2, headTilt: 5 };
  rest.near = toTorso(
    { x: (RIGHT - BUCKET.x - BUCKET.top - 2) / S, y: (-BUCKET.h - 24) / S },
    rest,
  );
  rest.far = { x: 26, y: 13 };

  const pose = mixPose(mixPose(standing(frame), busy, sit), rest, up);
  const carrying = frame >= T.plug[0] - 2 && frame < T.plug[1];
  return (
    <g
      transform={`translate(${x} 0) ${hop(frame, T.standUp[0] + 6, 26)} scale(${S * turn} ${S})`}
    >
      <Person
        pose={{
          ...pose,
          nearHandItem: carrying ? (
            <g
              transform={`translate(24 0) scale(${-1 / S} ${1 / S}) rotate(${-pose.lean})`}
            >
              <Plug />
            </g>
          ) : undefined,
        }}
      />
    </g>
  );
};

/** Va detrás del balde mientras camina y delante cuando trabaja en el hueco. */
export const Owner: React.FC<{ layer: "back" | "front" }> = ({ layer }) => {
  const frame = useCurrentFrame();
  const crossing = frame >= T.walk[0] && frame < T.turn[0] + 1;
  if (frame < T.pullOut[0] - 4) return null;
  if (frame < T.turn[0] + 1)
    return (layer === "back") === crossing ? <Left /> : null;
  return layer === "front" ? <Right /> : null;
};

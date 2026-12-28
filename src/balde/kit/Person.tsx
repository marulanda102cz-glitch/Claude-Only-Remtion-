import React from "react";
import { breathAt, mix } from "./anim";
import { Ink, Limb, Piece, type Point, capsule } from "./rig";

/** Postura de perfil, mirando a la derecha. El origen es el piso, bajo la cadera. */
export type Pose = {
  hipY: number;
  /** Inclinación del torso en grados; positivo es hacia adelante. */
  lean: number;
  headTilt: number;
  /** Manos, relativas a la cadera y dentro del torso. */
  near: Point;
  far: Point;
  /** Tobillos, relativos al piso. */
  nearFoot: Point;
  farFoot: Point;
  /** -1 a 1 */
  breath: number;
  nearHandItem?: React.ReactNode;
};

const Shoe = <path d="M -22 -16 L 14 -16 C 34 -10 58 -2 60 22 L -22 22 Z" />;

/** Cuerpo neutro. Los clientes extra son exactamente esto, sin accesorios. */
export const Person: React.FC<{
  pose: Pose;
  build?: number;
  /** Detrás del torso, por ejemplo un morral. */
  back?: React.ReactNode;
  /** Sobre la cabeza, por ejemplo una gorra. Origen en el centro de la cabeza. */
  hat?: React.ReactNode;
  strap?: boolean;
}> = ({ pose, build = 1, back, hat, strap }) => {
  const r = (n: number) => n * build;
  const shoulder = { x: 4, y: -222 - pose.breath * 2.5 };
  const hip = { x: 0, y: -pose.hipY };
  const leg = (foot: Point, dx: number) => (
    <Limb
      at={{ x: hip.x + dx, y: hip.y }}
      to={foot}
      l1={200}
      l2={196}
      r={[r(38), r(29), r(20)]}
      bend={-1}
      end={Shoe}
    />
  );
  const arm = (to: Point, end?: React.ReactNode) => (
    <Limb
      at={shoulder}
      to={to}
      l1={122}
      l2={116}
      r={[r(24), r(20), r(15)]}
      bend={1}
      end={
        <>
          {end}
          <circle r={r(20)} />
        </>
      }
    />
  );
  return (
    <>
      {leg(pose.farFoot, 0)}
      <g transform={`translate(${hip.x} ${hip.y}) rotate(${pose.lean})`}>
        {arm(pose.far)}
      </g>
      {leg(pose.nearFoot, 0)}
      <g transform={`translate(${hip.x} ${hip.y}) rotate(${pose.lean})`}>
        {back}
        <Piece>
          <g transform={`translate(0 ${-232 - pose.breath * 2.5})`}>
            <path d={capsule(232, r(50) + pose.breath * 1.5, r(40))} />
            <path d={capsule(40, r(22), r(24))} transform="translate(8 -44)" />
          </g>
        </Piece>
        {strap ? <Ink d="M -22 -262 C 34 -226 34 -130 -30 -76" w={8} /> : null}
        <g
          transform={`translate(8 ${-274 - pose.breath * 3}) rotate(${pose.headTilt})`}
        >
          <g transform="translate(6 -52)">
            <Piece>
              <path d="M -52 -10 C -54 -48 -28 -68 4 -68 C 38 -68 56 -44 56 -8 C 56 34 36 62 10 62 C -22 62 -50 34 -52 -10 Z" />
            </Piece>
            {hat}
          </g>
        </g>
        {arm(pose.near, pose.nearHandItem)}
      </g>
    </>
  );
};

/** Sentado, con los pies adelante. */
export const seated = (frame: number, seed = 0): Pose => {
  const breath = breathAt(frame, seed);
  return {
    hipY: 222,
    lean: 4 + breath * 0.8,
    headTilt: breath * 1.4,
    near: { x: 118, y: -66 },
    far: { x: 146, y: -70 },
    nearFoot: { x: 196, y: -22 },
    farFoot: { x: 236, y: -22 },
    breath,
  };
};

/** De pie, con los brazos sueltos. */
export const standing = (frame: number, seed = 0): Pose => ({
  hipY: 404,
  lean: 1,
  headTilt: 0,
  near: { x: 22, y: 8 },
  far: { x: 34, y: 6 },
  nearFoot: { x: 6, y: -22 },
  farFoot: { x: 30, y: -22 },
  breath: breathAt(frame, seed),
});

const mixPoint = (a: Point, b: Point, p: number): Point => ({
  x: mix(a.x, b.x, p),
  y: mix(a.y, b.y, p),
});

/** Pasa de una postura a otra moviendo cada articulación. */
export const mixPose = (a: Pose, b: Pose, p: number): Pose => ({
  hipY: mix(a.hipY, b.hipY, p),
  lean: mix(a.lean, b.lean, p),
  headTilt: mix(a.headTilt, b.headTilt, p),
  near: mixPoint(a.near, b.near, p),
  far: mixPoint(a.far, b.far, p),
  nearFoot: mixPoint(a.nearFoot, b.nearFoot, p),
  farFoot: mixPoint(a.farFoot, b.farFoot, p),
  breath: mix(a.breath, b.breath, p),
});

/** Avance por ciclo de caminata, en unidades del personaje. */
export const STRIDE = 460;

/** Caminata ligada a la distancia recorrida, para que los pies no patinen. */
export const walking = (distance: number, seed = 0): Pose => {
  const phase = (((distance / STRIDE + seed) % 1) + 1) % 1;
  const reach = STRIDE / 4;
  const foot = (p: number): Point =>
    p < 0.5
      ? { x: reach - p * 4 * reach, y: -22 }
      : {
          x: -reach + (p - 0.5) * 4 * reach,
          y: -22 - Math.sin((p - 0.5) * 2 * Math.PI) * 62,
        };
  const swing = Math.cos(phase * Math.PI * 2);
  return {
    hipY: 407 - Math.cos(phase * Math.PI * 4) * 6,
    lean: 3,
    headTilt: -3,
    near: { x: 20 - swing * 86, y: 6 - Math.abs(swing) * 22 },
    far: { x: 20 + swing * 86, y: 6 - Math.abs(swing) * 22 },
    nearFoot: foot(phase),
    farFoot: foot((phase + 0.5) % 1),
    breath: 0,
  };
};

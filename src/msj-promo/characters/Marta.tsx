import React from "react";
import { Ink, Limb, Piece, type Point } from "./rig";

/** La dueña: moño alto, cuerpo redondeado y delantal. Origen en el piso. */
const HIP = 330;

const Shoe = <path d="M -24 -16 L 14 -16 C 34 -10 52 -2 54 22 L -24 22 Z" />;

/** Moño alto y cabeza, con el cuello en 0,0. */
const Head: React.FC<{ back?: boolean }> = ({ back }) => (
  <>
    <Piece>
      <circle cx={back ? 0 : -14} cy={-158} r={43} />
    </Piece>
    <Piece>
      <path d="M -60 -62 C -60 -106 -32 -128 2 -128 C 38 -128 62 -104 62 -62 C 62 -22 38 4 6 4 C -30 4 -60 -20 -60 -62 Z" />
    </Piece>
    <Ink d={back ? "M -30 -112 C -12 -100 12 -100 30 -112" : "M -46 -112 C -26 -102 -4 -104 14 -122"} />
  </>
);

export const MartaSide: React.FC<{
  near: Point;
  far: Point;
  headTilt: number;
  lean?: number;
  breath: number;
}> = ({ near, far, headTilt, lean = 0, breath }) => {
  const arm = (to: Point) => (
    <Limb
      at={{ x: 4, y: -196 - breath * 2.5 }}
      to={to}
      l1={116}
      l2={110}
      r={[30, 25, 18]}
      bend={1}
      end={<circle r={22} />}
    />
  );
  return (
    <>
      {[34, -30].map((x) => (
        <Limb
          key={x}
          at={{ x: x * 0.8, y: -HIP + 60 }}
          to={{ x, y: -22 }}
          l1={126}
          l2={124}
          r={[34, 27, 21]}
          bend={-1}
          end={Shoe}
        />
      ))}
      <g transform={`translate(0 ${-HIP}) rotate(${lean})`}>
        {arm(far)}
        {/* Lazo del delantal, a la espalda */}
        <Piece>
          <path d="M -96 -88 C -150 -134 -172 -96 -160 -74 C -150 -58 -116 -70 -96 -82 Z" />
          <path d="M -98 -80 C -142 -44 -150 -6 -138 18 L -116 8 C -122 -18 -108 -46 -88 -74 Z" />
        </Piece>
        <Piece>
          <path
            transform={`scale(${1 + breath * 0.008} 1)`}
            d="M -34 -254 C -84 -244 -106 -186 -98 -112 C -142 -66 -152 60 -130 176 L 128 176 C 154 60 146 -62 104 -112 C 116 -180 92 -244 40 -254 Z"
          />
          <path d="M -24 -286 L 30 -286 L 34 -240 L -28 -240 Z" />
        </Piece>
        {/* Delantal: peto, falda y bolsillo */}
        <Piece>
          <path d="M 18 -196 L 98 -196 C 116 -160 114 -126 106 -108 C 158 -58 166 48 146 148 L 0 148 C -14 50 -10 -44 14 -108 Z" />
        </Piece>
        <Ink d="M 22 -196 L 8 -246 M -96 -84 C -56 -70 -20 -74 12 -92" w={8} />
        <Ink d="M 38 -4 L 118 -4 L 114 60 C 92 70 60 70 42 60 Z" />
        <g transform={`translate(6 ${-272 - breath * 3}) rotate(${headTilt})`}>
          <Head />
        </g>
        {arm(near)}
      </g>
    </>
  );
};

/**
 * De espaldas. Manos relativas a la cadera. Con `busy` trabaja de frente a algo que
 * no vemos: los brazos quedan delante del cuerpo y se le ven las piernas.
 */
export const MartaBack: React.FC<{ left: Point; right: Point; breath: number; busy?: boolean }> = ({
  left,
  right,
  breath,
  busy,
}) => {
  const arms = (
    <>
      <Limb
        at={{ x: -104, y: -212 }}
        to={left}
        l1={146}
        l2={142}
        r={[32, 27, 20]}
        bend={1}
        end={<circle r={25} />}
      />
      <Limb
        at={{ x: 104, y: -212 }}
        to={right}
        l1={146}
        l2={142}
        r={[32, 27, 20]}
        bend={-1}
        end={<circle r={25} />}
      />
    </>
  );
  return (
    <g transform={`translate(0 ${-HIP})`}>
      {busy
        ? [-1, 1].map((k) => (
            <Limb
              key={k}
              at={{ x: k * 48, y: 60 }}
              to={{ x: k * 50, y: HIP - 24 }}
              l1={124}
              l2={124}
              r={[34, 28, 22]}
              bend={k as 1 | -1}
              end={<path d="M -28 -14 L 28 -14 C 36 0 36 24 30 24 L -30 24 C -36 24 -36 0 -28 -14 Z" />}
            />
          ))
        : null}
      {busy ? arms : null}
      <g transform={`translate(0 ${-272 - breath * 3})`}>
        <Head back />
      </g>
      <Piece>
        <path
          transform={`scale(${1 + breath * 0.008} 1)`}
          d="M -30 -290 L 30 -290 L 34 -262 C 96 -256 132 -224 130 -170 C 130 -140 122 -124 116 -108 C 160 -56 170 60 150 176 L -150 176 C -170 60 -160 -56 -116 -108 C -122 -124 -130 -140 -130 -170 C -132 -224 -96 -256 -34 -262 Z"
        />
      </Piece>
      {/* Tiras cruzadas y lazo del delantal */}
      <Ink d="M -62 -252 L 40 -104 M 62 -252 L -40 -104 M -118 -100 C -70 -86 70 -86 118 -100" w={9} />
      <Piece>
        <path d="M -6 -92 C -60 -136 -92 -112 -84 -84 C -78 -62 -36 -72 -6 -84 Z M 6 -92 C 60 -136 92 -112 84 -84 C 78 -62 36 -72 6 -84 Z" />
        <path d="M -8 -84 C -34 -42 -44 -10 -42 22 L -18 18 C -18 -16 -6 -46 6 -78 Z M 8 -84 C 34 -42 44 -10 42 22 L 18 18 C 18 -16 6 -46 -6 -78 Z" />
      </Piece>
      {busy ? null : arms}
    </g>
  );
};

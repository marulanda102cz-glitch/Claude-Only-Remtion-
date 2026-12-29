import React, { useLayoutEffect, useRef, useState } from "react";
import {
  cancelRender,
  continueRender,
  delayRender,
  useCurrentFrame,
} from "remotion";
import { fontsReady } from "../promo/fonts";
import type { Estado } from "./motor";
import { HEIGHT, WIDTH } from "./tiempos";
import { COPIA, FRAG, N_VENTANAS, VERT } from "./vidrio";

/** Todo lo que cambia de un video a otro; el vidrio es siempre el mismo. */
export type Escena = {
  fps: number;
  camaraEn: (t: number) => [number, number, number];
  estadoEn: (ventana: number, t: number) => Estado;
  /** Rojo, verde, azul y cuánto tapa, de 0 a 1. */
  tinteEn: (t: number) => number[];
  /** Círculo que crece hasta tapar la pantalla: por ahí se pasa a otra escena. */
  portalEn: (t: number) => {
    x: number;
    y: number;
    r: number;
    color: readonly [number, number, number];
  };
  /** Segundos en que la cámara salta de lugar, con la pantalla cubierta. */
  cortes: readonly number[];
  dibujarFondo: (
    t: number,
    camara: [number, number, number],
  ) => HTMLCanvasElement | null;
  dibujarContenido: (t: number) => HTMLCanvasElement | null;
};

/** Mezcla suave entre tintes: [desde, rojo, verde, azul, cuánto tapa]. */
export const mezclaTintes = (tintes: readonly number[][]) => (t: number) =>
  [1, 2, 3, 4].map((k) =>
    tintes.reduce(
      (acc, c) =>
        acc + (c[k] - acc) * Math.min(1, Math.max(0, (t - c[0]) / 0.22)),
      tintes[0][k],
    ),
  );

const programa = (gl: WebGL2RenderingContext, frag: string) => {
  const p = gl.createProgram() as WebGLProgram;
  for (const [tipo, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const s = gl.createShader(tipo) as WebGLShader;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, "pos");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p) ?? "link");
  return p;
};

const textura = (gl: WebGL2RenderingContext) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
};

const crearPintor = (canvas: HTMLCanvasElement, escena: Escena) => {
  const { camaraEn, estadoEn, tinteEn, portalEn, fps } = escena;
  const gl = canvas.getContext("webgl2", {
    preserveDrawingBuffer: true,
    antialias: false,
    alpha: false,
  });
  if (!gl)
    throw new Error(
      "Este clip necesita WebGL2. Al renderizar usa --gl=angle (o --gl=swangle sin GPU).",
    );
  if (!gl.getExtension("EXT_color_buffer_float"))
    throw new Error("Falta EXT_color_buffer_float");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const vidrio = programa(gl, FRAG);
  const copia = programa(gl, COPIA);
  const u = (n: string) => gl.getUniformLocation(vidrio, n);

  const texMundo = textura(gl);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  const texHoja = textura(gl);
  const texSuma = textura(gl);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA16F,
    WIDTH,
    HEIGHT,
    0,
    gl.RGBA,
    gl.HALF_FLOAT,
    null,
  );
  const suma = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, suma);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texSuma,
    0,
  );
  gl.viewport(0, 0, WIDTH, HEIGHT);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const pintarInstante = (
    t: number,
    peso: number,
    dt: number,
    muestra: number,
  ) => {
    const cam = camaraEn(t);
    const cam2 = camaraEn(t + dt);
    const paso: number[] = [];
    const centro: number[] = [];
    const media: number[] = [];
    const panza: number[] = [];
    const inversa: number[] = [];
    const unir: number[] = [];
    for (let i = 0; i < N_VENTANAS; i++) {
      const e = estadoEn(i, t);
      const e2 = estadoEn(i, t + dt);
      paso.push(e2.x - e.x, e2.y - e.y);
      const x = e.x;
      const y = e.y;
      // Cuanto más juntas, más se funden; si coinciden del todo son una sola.
      let cerca = 1e5;
      for (let j = 0; j < i; j++)
        cerca = Math.min(
          cerca,
          Math.hypot(x - centro[j * 2], y - centro[j * 2 + 1]),
        );
      const c = Math.min(1, cerca / 220);
      unir.push(i ? 74 * c * c * (3 - 2 * c) : 0);
      centro.push(x, y);
      media.push(Math.max(12, e.w / 2), Math.max(12, e.h / 2));
      // En ventanas chicas la panza se limita, o el borde se doblaría sobre sí mismo.
      const maxP = 0.12 * Math.min(e.w, e.h) + 3;
      const f = maxP / Math.hypot(maxP, e.lx, e.ly);
      panza.push(e.lx * f, e.ly * f);
      // Inversa del estirón: exp(-T), con T simétrica y sin traza, conserva el área.
      const m = Math.hypot(e.a, e.b);
      const ch = Math.cosh(m);
      const sh = m > 1e-6 ? Math.sinh(m) / m : 1;
      inversa.push(ch - sh * e.a, -sh * e.b, -sh * e.b, ch + sh * e.a);
    }
    const v = estadoEn(0, t);
    const ang = -2.2 + Math.sin(t * 0.8) * 0.25 + (v.lx - v.ly) * 0.008;
    gl.uniform3fv(u("cam"), cam);
    const portal = portalEn(t);
    gl.uniform3f(u("portal"), portal.x, portal.y, portal.r);
    gl.uniform3fv(u("portalColor"), portal.color);
    gl.uniform3f(
      u("pasoCam"),
      cam2[0] - cam[0],
      cam2[1] - cam[1],
      cam2[2] - cam[2],
    );
    gl.uniform2fv(u("paso"), paso);
    gl.uniform1f(u("muestra"), muestra);
    gl.uniform2fv(u("centro"), centro);
    gl.uniform2fv(u("media"), media);
    gl.uniform2fv(u("panza"), panza);
    gl.uniform4fv(u("inversa"), inversa);
    gl.uniform1fv(u("unir"), unir);
    gl.uniform4fv(u("tinte"), tinteEn(t));
    gl.uniform2f(u("luz"), Math.cos(ang), Math.sin(ang));
    gl.uniform1f(u("peso"), peso);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return (frame: number) => {
    const t = frame / fps;
    const cam = camaraEn(t);
    const hoja = escena.dibujarContenido(t);
    const fondo = escena.dibujarFondo(t, cam);
    gl.useProgram(vidrio);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texHoja);
    if (hoja)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hoja);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texMundo);
    if (fondo)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        fondo,
      );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(u("mundo"), 0);
    gl.uniform1i(u("hoja"), 1);
    gl.uniform2f(u("res"), WIDTH, HEIGHT);
    gl.uniform3fv(u("cam0"), cam);

    // Desenfoque de movimiento: más muestras cuanto más rápido va todo.
    // Un corte de zambullida no puede quedar dentro del obturador.
    const abierto = 0.55 / fps;
    const obturador = escena.cortes.some((c) => t < c && t + abierto >= c)
      ? 0
      : abierto;
    const c1 = camaraEn(t + obturador);
    const enPantalla = (e: { x: number; y: number }, c: number[]) => [
      (e.x - c[0]) * c[2],
      (e.y - c[1]) * c[2],
    ];
    const mueve = (a: number[], b: number[]) =>
      Math.hypot(a[0] - b[0], a[1] - b[1]);
    let px =
      mueve(
        [cam[0] * cam[2], cam[1] * cam[2]],
        [c1[0] * cam[2], c1[1] * cam[2]],
      ) +
      Math.abs(c1[2] / cam[2] - 1) * 900;
    for (let i = 0; i < N_VENTANAS; i++) {
      px = Math.max(
        px,
        Math.min(
          200,
          mueve(
            enPantalla(estadoEn(i, t), cam),
            enPantalla(estadoEn(i, t + obturador), c1),
          ),
        ),
      );
    }
    const k = Math.min(10, Math.max(1, Math.ceil(px / 4)));
    gl.bindFramebuffer(gl.FRAMEBUFFER, suma);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let s = 0; s < k; s++)
      pintarInstante(t + (s / k) * obturador, 1 / k, obturador / k, s);
    gl.disable(gl.BLEND);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(copia);
    gl.bindTexture(gl.TEXTURE_2D, texSuma);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  };
};

export const LienzoVidrio: React.FC<{ escena: Escena }> = ({ escena }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const pintor = useRef<ReturnType<typeof crearPintor> | null>(null);
  const [listo, setListo] = useState(false);
  const [espera] = useState(() => delayRender("Fuentes del lienzo de vidrio"));

  useLayoutEffect(() => {
    fontsReady.then(() => setListo(true)).catch(cancelRender);
  }, []);
  useLayoutEffect(() => {
    if (!listo || !ref.current) return;
    pintor.current ??= crearPintor(ref.current, escena);
    pintor.current(frame);
    continueRender(espera);
  }, [listo, frame, espera, escena]);

  return (
    <canvas
      ref={ref}
      width={WIDTH}
      height={HEIGHT}
      style={{ width: "100%", height: "100%" }}
    />
  );
};

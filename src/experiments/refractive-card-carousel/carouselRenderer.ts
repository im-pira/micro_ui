import { paintCard } from "./cardArtwork";
import type { CarouselCard } from "./cardArtwork";

import { wrap } from "./carouselMotion";
import { fragmentSource, vertexSource } from "./carouselShaders";

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function createMesh() {
  const vertices = [];
  const columns = 128;
  for (let i = 0; i <= columns; i++) {
    const x = -.065 + i / columns * 1.13;
    vertices.push(x, -.065, x, 1.065);
  }
  return new Float32Array(vertices);
}

const mesh = createMesh();

function softPositive(value: number, width: number) {
  if (value <= 0) return 0;
  if (value >= width) return value;
  const progress = value / width;
  return value * progress * (2 - progress);
}

function getPose(offset: number) {
  const angle = offset * Math.PI / 2;
  const magnitude = Math.abs(angle);
  const frontArc = Math.min(magnitude, Math.PI / 2);
  const midTurn = Math.sin(frontArc * 2) ** 2;
  const face = Math.cos(magnitude * 1.54 - .22 * midTurn);
  const turn = Math.sin(angle);
  const pastSide = softPositive(magnitude - Math.PI / 2, .32);
  const fade = Math.max(0, Math.min(1, (2.35 - magnitude) / .26));

  return {
    magnitude,
    face,
    turn,
    x: Math.sign(angle) * (.405 * Math.sin(frontArc) - .036 * midTurn + pastSide * .54),
    height: .668 + .332 * softPositive(Math.cos(angle), .17),
    tilt: -turn * softPositive(face, .2) * .22,
    visibility: fade * fade * (3 - 2 * fade),
  };
}

function loadTexture(gl: WebGLRenderingContext, source: HTMLCanvasElement, premultiply = false) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  return texture;
}

export function createCarouselRenderer(canvas: HTMLCanvasElement, cards: readonly CarouselCard[]) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
  if (!gl) return null;

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram()!;
  if (vertex) gl.attachShader(program, vertex);
  if (fragment) gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (vertex) gl.deleteShader(vertex);
  if (fragment) gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program, "a_uv");
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1i(gl.getUniformLocation(program, "u_pigment"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "u_detail"), 1);
  const textures = cards.map((card) => {
    const { pigment, detail } = paintCard(card);
    return { pigment: loadTexture(gl, pigment), detail: loadTexture(gl, detail, true) };
  });

  const aspect = gl.getUniformLocation(program, "u_aspect");
  const card = gl.getUniformLocation(program, "u_card");
  const optics = gl.getUniformLocation(program, "u_optics");
  const glassTint = gl.getUniformLocation(program, "u_glassTint");
  let drawnWidth = 0;
  let drawnHeight = 0;
  let drawnPhase: number | undefined;
  let drawnDistortion: number | undefined;

  return {
    draw(phase: number, distortion: number) {
      const { width, height } = canvas;
      if (width === 0 || height === 0) {
        drawnWidth = width;
        drawnHeight = height;
        return;
      }
      if (cards.length === 1) phase = 0;
      const resized = width !== drawnWidth || height !== drawnHeight;
      if (!resized && phase === drawnPhase && distortion === drawnDistortion) return;
      drawnPhase = phase;
      drawnDistortion = distortion;

      if (resized) {
        drawnWidth = width;
        drawnHeight = height;
        gl.viewport(0, 0, width, height);
        gl.uniform1f(aspect, width / height);
      }

      const faceHeight = Math.min(width * .47, height * .85);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const visible = [];
      const start = cards.length === 1 ? 0 : Math.ceil(phase - 1.5);
      const end = cards.length === 1 ? 0 : Math.floor(phase + 1.5);
      for (let slot = start; slot <= end; slot++) {
        const pose = getPose(slot - phase);
        if (pose.visibility > 0) visible.push({ slot, ...pose });
      }
      visible.sort((a, b) => b.magnitude - a.magnitude);

      for (const { slot, x, face, turn, height: scale, tilt, visibility } of visible) {
        const index = wrap(slot, cards.length);
        const { pigment, detail } = textures[index];
        const [red, green, blue] = cards[index].palette.glassTint ?? [0, 0, 0];
        gl.uniform3f(glassTint, red, green, blue);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, pigment);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, detail);
        const span = faceHeight / width * .8 * face;
        gl.uniform4f(card, x, span, faceHeight / width * scale, tilt);
        gl.uniform4f(optics, turn * face, distortion, turn, visibility);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, mesh.length / 2);
      }
    },
    dispose() {
      textures.forEach(({ pigment, detail }) => {
        gl.deleteTexture(pigment);
        gl.deleteTexture(detail);
      });
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

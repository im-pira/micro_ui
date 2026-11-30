"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from "react";

export type MetallicLogoHandle = {
  replay: () => void;
  seek: (seconds: number) => void;
  pause: () => void;
  play: () => void;
};

export type MetallicLogoProps = {
  /** Image URL: SVG, PNG, WebP or data URL */
  logo?: string;
  /** Glass tile edge in CSS px (shrinks to fit the container) */
  logoSize?: number;
  /** Logo size as a fraction of the tile edge */
  logoScale?: number;
  /** "original" keeps the image colors, or pass a hex to recolor */
  logoColor?: string;
  tileColor?: string;
  background?: string;
  depth?: number;
  dispersion?: number;
  relief?: number;
  caustics?: number;
  highlights?: number;
  bloom?: number;
  dropStrength?: number;
  echoTint?: number;
  innerWallFocus?: number;
  /** Seconds for the ripple rings to fade */
  decay?: number;
  speed?: number;
  loop?: boolean;
  loopDelay?: number;
  paused?: boolean;
  delay?: number;
  maxDpr?: number;
  height?: number | string;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
};

const DEFAULTS = {
  logo: "/mcdonalds-logo.svg",
  logoSize: 256,
  logoScale: 0.62,
  logoColor: "original",
  tileColor: "#060c18",
  background: "#000000",
  depth: 1.2,
  dispersion: 1,
  relief: 1,
  caustics: 1,
  highlights: 1,
  bloom: 0.55,
  dropStrength: 1,
  echoTint: 0.5,
  innerWallFocus: 0,
  decay: 1.4,
  speed: 1,
  loop: false,
  loopDelay: 1.6,
  paused: false,
  delay: 0,
  maxDpr: 2,
  height: 480 as number | string,
};

/** Seconds (at speed 1) until only the plain logo remains */
const REVEAL_END = 1.75;

/* ---------------------------------- shaders --------------------------------- */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;

uniform vec2 uRes;
uniform float uTile;
uniform sampler2D uLogo;
uniform float uScale, uMorph, uGlass, uRippleT, uRippleAmp;
uniform float uDepth, uDispersion, uRelief, uCaustics, uHighlights, uBloom, uDrop, uEchoTint, uInnerWallFocus;
uniform vec3 uBg, uTileColor;

float sdRound(vec2 p, float hs, float r) {
  vec2 q = abs(p) - vec2(hs - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Circle (morph 0) -> rounded app-icon square (morph 1)
float shapeSD(vec2 p) {
  float hs = 0.5 * uScale;
  float r = mix(hs, hs * 0.45, uMorph);
  return sdRound(p, hs, r);
}

float bevelW() { return max(0.5 * uScale * 0.34, 0.0005); }

float heightAt(vec2 p) {
  float hs = max(0.5 * uScale, 0.0005);
  float d = shapeSD(p);
  float w = bevelW();
  float x = clamp(-d / w, 0.0, 1.0);
  float bevel = (1.0 - pow(1.0 - x, 2.5)) * w;
  float dome = uDrop * 0.3 * hs * x * max(0.0, 1.0 - dot(p, p) / (hs * hs * 2.0));
  float h = (bevel + dome) * uGlass;

  if (uRippleT > 0.0) {
    float dist = length(p);
    float k1 = dist - (0.14 + uRippleT * 0.85);
    float k2 = dist - (0.14 + uRippleT * 0.55);
    h += uRippleAmp * (
      sin(k1 * 55.0) * exp(-k1 * k1 * 40.0) +
      0.6 * sin(k2 * 55.0) * exp(-k2 * k2 * 40.0)
    );
  }
  return h;
}

vec4 logoAt(vec2 q) {
  return texture2D(uLogo, vec2(q.x + 0.5, 0.5 - q.y)); // premultiplied
}

float coverage(vec2 q) {
  float px = 1.0 / uTile;
  return 1.0 - smoothstep(-px, px, shapeSD(q));
}

// What sits under the glass: plate + logo
vec3 scene(vec2 q) {
  float m = coverage(q);
  vec3 c = mix(uBg, uTileColor, m * uGlass);
  vec4 L = logoAt(q);
  float vis = mix(m, 1.0, 1.0 - uGlass);
  return c * (1.0 - L.a * vis) + L.rgb * vis;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uTile;
  float e = 1.0 / uTile;

  // Surface gradient
  float hx = heightAt(p + vec2(e, 0.0)) - heightAt(p - vec2(e, 0.0));
  float hy = heightAt(p + vec2(0.0, e)) - heightAt(p - vec2(0.0, e));
  vec2 g = vec2(hx, hy) / (2.0 * e);

  // Refraction with chromatic dispersion
  vec2 off = g * uDepth * 0.12;
  float ol = length(off);
  if (ol > 0.16) off *= 0.16 / ol;
  float disp = 0.07 * uDispersion;

  vec3 col = vec3(0.0);
  col.r = scene(p + off * (1.0 + disp)).r;
  col.g = scene(p + off).g;
  col.b = scene(p + off * (1.0 - disp)).b;

  // Studio lights
  vec3 n = normalize(vec3(-g, 1.0));
  vec3 L1 = normalize(vec3(-0.55, 0.6, 0.58));
  vec3 L2 = normalize(vec3(0.6, -0.55, 0.58));
  float s1 = pow(max(reflect(-L1, n).z, 0.0), 60.0);
  float s2 = pow(max(reflect(-L2, n).z, 0.0), 90.0) * 0.6 * uRelief;
  float fres = pow(1.0 - n.z, 2.0);
  col += vec3(1.0) * s1 * 1.1 * uHighlights;
  col += vec3(0.85, 0.92, 1.0) * s2 * uHighlights;
  col += vec3(0.6, 0.75, 1.0) * fres * 0.25 * uHighlights * uGlass;

  float d = shapeSD(p);
  float w = bevelW();
  float x = clamp(-d / w, 0.0, 1.0);
  float inside = 1.0 - smoothstep(-e, e, d);

  // Caustics at the lens shoulder
  float bt = (x - 0.7) / 0.14;
  float band = exp(-bt * bt) * inside;
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col += vec3(1.0, 0.95, 0.85) * band * uCaustics * 0.22 * (0.3 + lum) * uGlass;

  // Inner glass wall
  vec2 dir = normalize(p + 1e-5);
  float corner = max(dot(dir, normalize(vec2(-1.0, 1.0))), dot(dir, normalize(vec2(1.0, -1.0))));
  float focus = mix(1.0, smoothstep(0.3, 0.95, corner), uInnerWallFocus);
  float wt = (d + w) / (2.5 * e);
  col += vec3(0.8, 0.88, 1.0) * exp(-wt * wt) * 0.18 * uRelief * focus * uGlass;

  // Echo line just outside the rim
  float et = (d - 6.0 * e) / (1.5 * e);
  vec3 echoCol = mix(vec3(0.55, 0.75, 1.0), uTileColor + 0.15, uEchoTint);
  col += echoCol * exp(-et * et) * 0.3 * uGlass;

  // Soft glow around the glass
  float glow = exp(-max(d, 0.0) * 14.0) * (1.0 - inside);
  col += vec3(0.55, 0.7, 1.0) * glow * 0.08 * uBloom * uGlass;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

/* ---------------------------------- helpers --------------------------------- */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

function timeline(t: number, decay: number, drop: number) {
  const d = easeOutCubic(clamp01(t / 0.22));
  const grow = easeOutBack(clamp01((t - 0.2) / 0.55));
  const scale = t <= 0 ? 0 : 0.28 * d + 0.72 * grow;
  const morph = easeInOut(clamp01((t - 0.25) / 0.55));
  const glass = 1 - easeInOut(clamp01((t - 1.15) / 0.6));
  const rippleT = t - 0.2;
  const rippleAmp =
    rippleT > 0
      ? 0.012 * drop * Math.exp((-rippleT * 3) / Math.max(decay, 0.05)) * glass
      : 0;
  return { scale, morph, glass, rippleT, rippleAmp };
}

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createProgram(gl: WebGLRenderingContext) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}

const UNIFORMS = [
  "uRes", "uTile", "uLogo", "uScale", "uMorph", "uGlass", "uRippleT", "uRippleAmp",
  "uDepth", "uDispersion", "uRelief", "uCaustics", "uHighlights", "uBloom", "uDrop",
  "uEchoTint", "uInnerWallFocus", "uBg", "uTileColor",
] as const;

/* --------------------------------- component -------------------------------- */

const MetallicLogo = forwardRef<MetallicLogoHandle, MetallicLogoProps>(
  function MetallicLogo(props, ref) {
    const p = { ...DEFAULTS, ...props };

    const wrapRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const propsRef = useRef(p);
    propsRef.current = p;

    const timeRef = useRef(-p.delay);
    const manualPause = useRef(false);
    const glRef = useRef<{ gl: WebGLRenderingContext; tex: WebGLTexture } | null>(null);

    useImperativeHandle(ref, () => ({
      replay: () => {
        timeRef.current = -propsRef.current.delay;
        manualPause.current = false;
      },
      seek: (s) => {
        timeRef.current = s;
      },
      pause: () => {
        manualPause.current = true;
      },
      play: () => {
        manualPause.current = false;
      },
    }), []);

    // WebGL setup + render loop
    useEffect(() => {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;

      const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
      if (!gl) return;
      const prog = createProgram(gl);
      if (!prog) return;
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const tex = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const u = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
      UNIFORMS.forEach((n) => (u[n] = gl.getUniformLocation(prog, n)));
      gl.uniform1i(u.uLogo, 0);

      glRef.current = { gl, tex };

      let w = 1;
      let h = 1;
      let dpr = 1;
      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, propsRef.current.maxDpr);
        const r = wrap.getBoundingClientRect();
        w = Math.max(1, Math.round(r.width * dpr));
        h = Math.max(1, Math.round(r.height * dpr));
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(wrap);

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let last = performance.now();
      let raf = 0;

      const frame = (now: number) => {
        const P = propsRef.current;
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;

        if (reduceMotion) {
          timeRef.current = REVEAL_END;
        } else if (!P.paused && !manualPause.current) {
          timeRef.current += dt * P.speed;
          if (P.loop && timeRef.current > REVEAL_END + P.loopDelay) {
            timeRef.current = -P.delay;
          }
        }

        const tl = timeline(timeRef.current, P.decay, P.dropStrength);
        const tilePx = Math.min(P.logoSize * dpr, Math.min(w, h) * 0.62);

        gl.uniform2f(u.uRes, w, h);
        gl.uniform1f(u.uTile, tilePx);
        gl.uniform1f(u.uScale, tl.scale);
        gl.uniform1f(u.uMorph, tl.morph);
        gl.uniform1f(u.uGlass, tl.glass);
        gl.uniform1f(u.uRippleT, tl.rippleT);
        gl.uniform1f(u.uRippleAmp, tl.rippleAmp);
        gl.uniform1f(u.uDepth, P.depth);
        gl.uniform1f(u.uDispersion, P.dispersion);
        gl.uniform1f(u.uRelief, P.relief);
        gl.uniform1f(u.uCaustics, P.caustics);
        gl.uniform1f(u.uHighlights, P.highlights);
        gl.uniform1f(u.uBloom, P.bloom);
        gl.uniform1f(u.uDrop, P.dropStrength);
        gl.uniform1f(u.uEchoTint, P.echoTint);
        gl.uniform1f(u.uInnerWallFocus, P.innerWallFocus);
        gl.uniform3fv(u.uBg, hexToRgb(P.background));
        gl.uniform3fv(u.uTileColor, hexToRgb(P.tileColor));

        gl.drawArrays(gl.TRIANGLES, 0, 3);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);

      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        gl.deleteTexture(tex);
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        glRef.current = null;
      };
    }, []);

    // Load the logo into the texture
    useEffect(() => {
      let cancelled = false;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const ctx = glRef.current;
        if (cancelled || !ctx) return;
        const { gl, tex } = ctx;

        const S = 1024;
        const c = document.createElement("canvas");
        c.width = S;
        c.height = S;
        const g2 = c.getContext("2d")!;

        const iw = img.naturalWidth || 512;
        const ih = img.naturalHeight || 512;
        const fit = p.logoScale * S;
        const ar = iw / ih;
        const dw = ar >= 1 ? fit : fit * ar;
        const dh = ar >= 1 ? fit / ar : fit;
        g2.drawImage(img, (S - dw) / 2, (S - dh) / 2, dw, dh);

        if (p.logoColor !== "original") {
          g2.globalCompositeOperation = "source-in";
          g2.fillStyle = p.logoColor;
          g2.fillRect(0, 0, S, S);
          g2.globalCompositeOperation = "source-over";
        }

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      };
      img.onerror = () => console.error(`MetallicLogo: couldn't load "${p.logo}"`);
      img.src = p.logo;
      return () => {
        cancelled = true;
      };
    }, [p.logo, p.logoScale, p.logoColor]);

    return (
      <div
        ref={wrapRef}
        role="img"
        aria-label={p["aria-label"] ?? "Logo"}
        className={p.className}
        style={{
          position: "relative",
          width: "100%",
          height: p.height,
          background: p.background,
          overflow: "hidden",
          ...p.style,
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ display: "block", width: "100%", height: "100%" }}
        />
      </div>
    );
  }
);

export default MetallicLogo;
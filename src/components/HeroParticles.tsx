"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";

/**
 * Particle portrait for the hero (desktop only).
 * - Intro: particles fly in and assemble the portrait, then cross-fade to the real photo.
 * - Hover on the portrait / scrolling away: the photo dissolves back into particles
 *   that are pushed away by the cursor and drift apart.
 */

const COLS = 140;
const SPREAD = 1.8; // canvas is 1.8x the photo box, so particles can fly outside it

const VERT = `
  attribute vec2 aBase;
  attribute vec3 aRand;
  attribute vec2 aInfo;
  uniform float uProgress;
  uniform vec2 uMouse;
  uniform float uMouseStrength;
  uniform float uPointSize;
  uniform float uTime;
  varying float vLum;
  varying float vAlpha;

  void main() {
    float delay = aRand.z * 0.35;
    float p = clamp((uProgress - delay) / 0.65, 0.0, 1.0);
    p = p * p * (3.0 - 2.0 * p);

    vec2 pos = aBase;
    float ang = aRand.x * 6.2831853;
    vec2 dir = vec2(cos(ang), sin(ang));
    pos += dir * p * (0.35 + aRand.y * 0.7);
    pos.y -= p * p * aRand.y * 0.35;

    // Idle shimmer, stronger while scattered
    pos += vec2(
      sin(uTime * 0.9 + aRand.x * 40.0),
      cos(uTime * 0.8 + aRand.y * 40.0)
    ) * (0.0015 + 0.012 * p);

    // Cursor repulsion
    vec2 m = pos - uMouse;
    float md = length(m);
    float f = (1.0 - smoothstep(0.0, 0.2, md)) * uMouseStrength;
    if (md > 0.0001) pos += (m / md) * f * 0.07;

    gl_Position = vec4(pos, 0.0, 1.0);
    gl_PointSize = uPointSize * (1.0 - p * 0.45);
    vLum = aInfo.x;
    vAlpha = aInfo.y * (1.0 - smoothstep(0.7, 1.0, p));
  }
`;

const FRAG = `
  precision mediump float;
  uniform float uAlpha;
  varying float vLum;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    gl_FragColor = vec4(vec3(vLum), vAlpha * uAlpha);
  }
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

interface HeroParticlesProps {
  src: string;
  /** The real photo element; its opacity is driven by this component. */
  photoRef: RefObject<HTMLDivElement | null>;
  /** Section used to measure scroll progress. */
  sectionRef: RefObject<HTMLElement | null>;
  introDelay?: number;
}

export default function HeroParticles({
  src,
  photoRef,
  sectionRef,
  introDelay = 0.9,
}: HeroParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const photo = photoRef.current;
    if (!canvas || !photo) return;

    const showPhoto = () => {
      photo.style.opacity = "1";
    };

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
    });
    if (!gl) return showPhoto();

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return showPhoto();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return showPhoto();

    photo.style.opacity = "0";

    const loc = {
      aBase: gl.getAttribLocation(program, "aBase"),
      aRand: gl.getAttribLocation(program, "aRand"),
      aInfo: gl.getAttribLocation(program, "aInfo"),
      uProgress: gl.getUniformLocation(program, "uProgress"),
      uMouse: gl.getUniformLocation(program, "uMouse"),
      uMouseStrength: gl.getUniformLocation(program, "uMouseStrength"),
      uPointSize: gl.getUniformLocation(program, "uPointSize"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uAlpha: gl.getUniformLocation(program, "uAlpha"),
    };

    const buffers: WebGLBuffer[] = [];
    let pointCount = 0;
    let rafId = 0;
    let disposed = false;
    let introTween: gsap.core.Timeline | null = null;
    let io: IntersectionObserver | null = null;

    // Animated state
    const state = {
      intro: 1, // 1 = scattered, 0 = assembled
      introDone: false,
      introAlpha: 1, // particle visibility during the intro hand-off
      hover: 0,
      hoverTarget: 0,
      mouseX: 10,
      mouseY: 10,
    };
    const start = performance.now();
    let lastPhotoOpacity = -1;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      state.mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      state.mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      const pr = photo.getBoundingClientRect();
      const inside =
        e.clientX >= pr.left + pr.width * 0.15 &&
        e.clientX <= pr.right - pr.width * 0.15 &&
        e.clientY >= pr.top &&
        e.clientY <= pr.bottom - pr.height * 0.1;
      state.hoverTarget = inside ? 1 : 0;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const upload = (data: Float32Array, loc: number, size: number) => {
      const buf = gl.createBuffer();
      if (!buf) return;
      buffers.push(buf);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };

    const img = new window.Image();
    img.onload = () => {
      if (disposed) return;
      const rows = Math.round((COLS * img.naturalHeight) / img.naturalWidth);
      const off = document.createElement("canvas");
      off.width = COLS;
      off.height = rows;
      const ctx = off.getContext("2d", { willReadFrequently: true });
      if (!ctx) return showPhoto();
      ctx.drawImage(img, 0, 0, COLS, rows);
      const px = ctx.getImageData(0, 0, COLS, rows).data;

      const base: number[] = [];
      const rand: number[] = [];
      const info: number[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < COLS; x++) {
          const i = (y * COLS + x) * 4;
          const a = px[i + 3] / 255;
          if (a < 0.35) continue;
          const lum =
            (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) / 255;
          const u = (x + 0.5) / COLS;
          const v = (y + 0.5) / rows;
          base.push((u * 2 - 1) / SPREAD, (1 - v * 2) / SPREAD);
          rand.push(Math.random(), Math.random(), Math.random());
          // Match the photo's bottom fade mask (black 78% -> transparent 100%)
          const mask = 1 - Math.min(1, Math.max(0, (v - 0.78) / 0.22));
          info.push(lum, a * mask);
        }
      }
      pointCount = base.length / 2;

      gl.useProgram(program);
      upload(new Float32Array(base), loc.aBase, 2);
      upload(new Float32Array(rand), loc.aRand, 3);
      upload(new Float32Array(info), loc.aInfo, 2);

      // Intro: assemble, then hand off to the real photo
      introTween = gsap
        .timeline({ delay: introDelay })
        .to(state, { intro: 0, duration: 1.9, ease: "power3.out" })
        .add(() => {
          state.introDone = true;
        })
        .to(state, { introAlpha: 0, duration: 0.6, ease: "power1.out" });

      rafId = requestAnimationFrame(render);

      const target = sectionRef.current ?? canvas;
      io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !rafId) rafId = requestAnimationFrame(render);
      });
      io.observe(target);
    };
    img.onerror = showPhoto;
    img.src = src;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let visible = true;
    let drewLastFrame = false;

    const render = () => {
      // Stop the loop entirely while the hero is off-screen
      if (!visible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(render);

      // Scroll progress through the hero (0 at top, 1 when ~60% scrolled away)
      const section = sectionRef.current;
      const h = section ? section.offsetHeight : window.innerHeight;
      const scroll = Math.min(1, Math.max(0, window.scrollY / (h * 0.6)));

      state.hover += (state.hoverTarget - state.hover) * 0.07;

      // How much the portrait should be "particles" instead of the photo
      let reveal: number;
      let progress: number;
      if (!state.introDone) {
        reveal = 1;
        progress = state.intro;
      } else {
        const interactive = Math.max(
          Math.min(1, scroll / 0.06),
          state.hover
        );
        reveal = Math.max(state.introAlpha, interactive);
        progress = Math.max(scroll, state.hover * 0.06);
      }

      const photoOpacity = state.introDone ? 1 - reveal : 0;
      const rounded = Math.round(photoOpacity * 100) / 100;
      if (rounded !== lastPhotoOpacity) {
        photo.style.opacity = String(rounded);
        lastPhotoOpacity = rounded;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const hh = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== hh) {
        canvas.width = w;
        canvas.height = hh;
      }
      const shouldDraw = reveal >= 0.002 && pointCount > 0;
      // Nothing to show and the canvas is already empty: skip GPU work
      if (!shouldDraw && !drewLastFrame) return;
      gl.viewport(0, 0, w, hh);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      drewLastFrame = shouldDraw;
      if (!shouldDraw) return;

      gl.useProgram(program);
      gl.uniform1f(loc.uProgress, progress);
      gl.uniform2f(loc.uMouse, state.mouseX, state.mouseY);
      gl.uniform1f(loc.uMouseStrength, state.introDone ? 1 : 0.4);
      gl.uniform1f(loc.uPointSize, (w / SPREAD / COLS) * 1.45);
      gl.uniform1f(loc.uTime, (performance.now() - start) / 1000);
      gl.uniform1f(loc.uAlpha, reveal);
      gl.drawArrays(gl.POINTS, 0, pointCount);
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io?.disconnect();
      introTween?.kill();
      window.removeEventListener("pointermove", onPointerMove);
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      showPhoto();
    };
  }, [src, photoRef, sectionRef, introDelay]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        left: `${-((SPREAD - 1) / 2) * 100}%`,
        top: `${-((SPREAD - 1) / 2) * 100}%`,
        width: `${SPREAD * 100}%`,
        height: `${SPREAD * 100}%`,
      }}
    />
  );
}

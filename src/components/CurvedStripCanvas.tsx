"use client";

import { useEffect, useRef } from "react";

interface CurvedProjectItem {
  id: number;
  title: string;
  image: string;
  imageAlt: string;
}

interface CurvedStripCanvasProps {
  projects: CurvedProjectItem[];
  virtualPos: number;
  onCardClick: (offsetFromCenter: number) => void;
  /** Called when WebGL cannot run, so the parent can show plain images. Must be stable. */
  onUnavailable: () => void;
}

const VERT_SHADER = `
  attribute vec2 aPos;
  attribute vec2 aUv;
  uniform float uOffsetX;
  uniform float uCenterX;
  uniform float uScale;
  uniform float uCardHalfW;
  uniform float uCardHalfH;
  // Uniforms shared with the fragment shader must use matching precision
  uniform mediump float uAspect;
  uniform float uCurveRadius;
  uniform float uCamDist;
  uniform float uZoom;
  uniform float uScrollVel;
  uniform mediump float uSlideVel;
  uniform mediump float uTime;
  varying vec2 vUv;
  varying vec2 vNdc;

  void main() {
    vUv = aUv;
    float localX = aPos.x * uCardHalfW;
    float worldX = uOffsetX + localX;

    // Bulge each card toward the viewer like a ball: the centre is closest, edges fall away
    float theta = localX / uCurveRadius;
    float cx = uCurveRadius * sin(theta);
    float radiusY = uCurveRadius * 0.6;
    float phi = aPos.y * uCardHalfH / radiusY;
    float cz = uCurveRadius * (1.0 - cos(theta)) + radiusY * (1.0 - cos(phi));

    float dist = uCamDist + cz * 1.12;
    float focal = 1.68;

    float localY = aPos.y * uCardHalfH;
    // Page scroll velocity bends each card like a flag (center lags behind edges)
    localY += uScrollVel * 0.09 * (1.0 - aPos.x * aPos.x);
    // Sliding between projects adds a travelling wave across the strip
    localY += sin(worldX * 3.2 - uTime * 5.0) * uSlideVel * 0.035;

    float sx = uCenterX + (cx * focal / dist) * uZoom * uScale / uAspect;
    float sy = (localY * focal) * uZoom * uScale / dist;

    vNdc = vec2(sx, sy);
    gl_Position = vec4(sx, sy, clamp(-cz * 0.1, -0.95, 0.95), 1.0);
  }
`;

const FRAG_SHADER = `
  precision mediump float;
  uniform sampler2D uTex;
  uniform vec2 uCover;
  uniform float uAlpha;
  uniform float uGray;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uAspect;
  uniform float uSlideVel;
  uniform float uTime;
  varying vec2 vUv;
  varying vec2 vNdc;

  void main() {
    // Crop like object-fit: cover so images are never stretched
    vec2 uv = (vec2(vUv.x, 1.0 - vUv.y) - 0.5) * uCover + 0.5;

    // Mouse lens: ripple + pull towards the cursor, strongest at its center
    vec2 toMouse = (vNdc - uMouse) * vec2(uAspect, 1.0);
    float d = length(toMouse);
    float lens = (1.0 - smoothstep(0.0, 0.42, d)) * uHover;
    vec2 dir = d > 0.0001 ? toMouse / d : vec2(0.0);
    uv -= dir * lens * 0.035;
    uv += dir * sin(d * 34.0 - uTime * 5.0) * 0.004 * lens;

    // Liquid displacement while the strip is moving
    float slide = clamp(abs(uSlideVel), 0.0, 1.0);
    uv.y += sin(uv.x * 12.0 + uTime * 7.0) * 0.012 * slide;
    uv.x += sin(uv.y * 9.0 - uTime * 6.0) * 0.008 * slide;

    // Chromatic split from both hover and motion
    float split = lens * 0.012 + slide * 0.02;
    float r = texture2D(uTex, uv + vec2(split, 0.0)).r;
    vec4 baseTex = texture2D(uTex, uv);
    float b = texture2D(uTex, uv - vec2(split, 0.0)).b;
    vec3 rgb = vec3(r, baseTex.g, b);

    float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
    // Colour bleeds back in under the cursor
    float gray = uGray * (1.0 - lens * 0.9);
    vec3 finalRgb = mix(rgb, vec3(lum), gray);
    // Premultiplied output keeps antialiased card edges free of dark fringes
    float alpha = baseTex.a * uAlpha;
    gl_FragColor = vec4(finalRgb * alpha, alpha);
  }
`;

const CARD_HALF_W = 0.72;
const CARD_HALF_H = 0.402; // 16:9, same as the project images
const CURVE_RADIUS = 2.15;
const CAM_DIST = 2.1;
// Largest half width / half height of the centre card as projected by the vertex shader at zoom 1
const PROJECTED_HALF_W = 0.532;
const PROJECTED_HALF_H = 0.311;
// Only the centre card is large; every other card shrinks to this fraction of it
const SIDE_SCALE = 0.3;
const CARD_GAP = 0.03;

/** Zoom that makes the centre card fill the stage, leaving room for small neighbours beside it. */
function getCardZoom(width: number, height: number) {
  const maxWidth = width < 640 ? 0.84 : 0.68;
  return Math.min(
    (maxWidth * (width / height)) / PROJECTED_HALF_W,
    0.88 / PROJECTED_HALF_H
  );
}

/** Size and horizontal centre (NDC) of a card `offset` slots from the centre. */
function getCardLayout(offset: number, centreHalfW: number) {
  const abs = Math.abs(offset);
  const near = Math.min(1, abs);
  const sideHalfW = centreHalfW * SIDE_SCALE;
  const x =
    near * (centreHalfW + CARD_GAP + sideHalfW) +
    (abs - near) * (2 * sideHalfW + CARD_GAP);
  return { scale: 1 - near * (1 - SIDE_SCALE), x: Math.sign(offset) * x };
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function CurvedStripCanvas({
  projects,
  virtualPos,
  onCardClick,
  onUnavailable,
}: CurvedStripCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const virtualPosRef = useRef(virtualPos);

  useEffect(() => {
    virtualPosRef.current = virtualPos;
  }, [virtualPos]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) {
      const raf = requestAnimationFrame(onUnavailable);
      return () => cancelAnimationFrame(raf);
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER);
    if (!vs || !fs) {
      const raf = requestAnimationFrame(onUnavailable);
      return () => cancelAnimationFrame(raf);
    }

    const program = gl.createProgram();
    if (!program) {
      const raf = requestAnimationFrame(onUnavailable);
      return () => cancelAnimationFrame(raf);
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const raf = requestAnimationFrame(onUnavailable);
      return () => cancelAnimationFrame(raf);
    }

    // Build subdivided quad grid (36 cols x 14 rows) so the curvature bends smoothly
    const cols = 36;
    const rows = 14;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      const y = v * 2 - 1;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const x = u * 2 - 1;
        positions.push(x, y);
        uvs.push(u, v);
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i0 = r * (cols + 1) + c;
        const i1 = i0 + 1;
        const i2 = i0 + (cols + 1);
        const i3 = i2 + 1;
        indices.push(i0, i1, i2, i1, i3, i2);
      }
    }

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, "aPos");
    const aUv = gl.getAttribLocation(program, "aUv");
    const uOffsetX = gl.getUniformLocation(program, "uOffsetX");
    const uCenterX = gl.getUniformLocation(program, "uCenterX");
    const uScale = gl.getUniformLocation(program, "uScale");
    const uCardHalfW = gl.getUniformLocation(program, "uCardHalfW");
    const uCardHalfH = gl.getUniformLocation(program, "uCardHalfH");
    const uAspect = gl.getUniformLocation(program, "uAspect");
    const uCurveRadius = gl.getUniformLocation(program, "uCurveRadius");
    const uCamDist = gl.getUniformLocation(program, "uCamDist");
    const uZoom = gl.getUniformLocation(program, "uZoom");
    const uCover = gl.getUniformLocation(program, "uCover");
    const uTex = gl.getUniformLocation(program, "uTex");
    const uAlpha = gl.getUniformLocation(program, "uAlpha");
    const uGray = gl.getUniformLocation(program, "uGray");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uHover = gl.getUniformLocation(program, "uHover");
    const uScrollVel = gl.getUniformLocation(program, "uScrollVel");
    const uSlideVel = gl.getUniformLocation(program, "uSlideVel");
    const uTime = gl.getUniformLocation(program, "uTime");

    // Interaction state, eased every frame
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, hover: 0, hoverTarget: 0 };
    let lastScrollY = window.scrollY;
    let scrollVel = 0;
    let slideVel = 0;
    let lastPos = virtualPosRef.current;
    const startTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      mouse.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.ty = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouse.hoverTarget = 1;
    };
    const onPointerLeave = () => {
      mouse.hoverTarget = 0;
    };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("webglcontextlost", onUnavailable);

    // Load project image textures cleanly with neutral 1x1 fallback until image completes
    // The <img> elements inside the canvas are the source, so each file is fetched once
    const sourceImages = canvas.querySelectorAll("img");
    const loadListeners = new AbortController();
    const imageAspects = projects.map(() => CARD_HALF_W / CARD_HALF_H);
    const textures: (WebGLTexture | null)[] = projects.map((_, i) => {
      const tex = gl.createTexture();
      if (!tex) return null;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([22, 22, 22, 255])
      );

      const img = sourceImages[i];
      const upload = () => {
        imageAspects[i] = img.naturalWidth / img.naturalHeight;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      };
      if (img.complete && img.naturalWidth > 0) {
        upload();
      } else {
        img.addEventListener("load", upload, { signal: loadListeners.signal });
        img.loading = "eager";
      }
      return tex;
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let rafId = 0;
    let visible = true;

    const renderFrame = () => {
      // Stop the loop entirely while the strip is off-screen
      if (!visible) {
        rafId = 0;
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);

      const aspect = width / height;
      const cardSpan = CARD_HALF_W * 2.18;
      const cardAspect = CARD_HALF_W / CARD_HALF_H;

      gl.uniform1f(uCardHalfW, CARD_HALF_W);
      gl.uniform1f(uCardHalfH, CARD_HALF_H);
      const zoom = getCardZoom(canvas.clientWidth, canvas.clientHeight);
      const centreHalfW = (PROJECTED_HALF_W * zoom) / aspect;
      gl.uniform1f(uZoom, zoom);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uCurveRadius, CURVE_RADIUS);
      gl.uniform1f(uCamDist, CAM_DIST);

      const count = Math.max(1, projects.length);
      const pos = virtualPosRef.current;

      // Ease mouse + hover, and derive smoothed scroll / slide velocities
      if (mouse.hover < 0.01 && mouse.hoverTarget > 0) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      mouse.hover += (mouse.hoverTarget - mouse.hover) * 0.08;

      const sy = window.scrollY;
      const rawScroll = Math.max(-1, Math.min(1, (sy - lastScrollY) / 40));
      lastScrollY = sy;
      scrollVel += (rawScroll - scrollVel) * 0.1;

      const rawSlide = Math.max(-1, Math.min(1, (pos - lastPos) * 12));
      lastPos = pos;
      slideVel += (rawSlide - slideVel) * 0.15;

      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uHover, mouse.hover);
      gl.uniform1f(uScrollVel, scrollVel);
      gl.uniform1f(uSlideVel, slideVel);
      gl.uniform1f(uTime, (performance.now() - startTime) / 1000);
      const baseIndex = Math.round(pos);

      // Draw three slots per side so cards never pop in at the edges of wide stages
      const slots = [-3, -2, -1, 1, 2, 3, 0];
      for (const slot of slots) {
        const virtualSlot = baseIndex + slot;
        const projIdx = ((virtualSlot % count) + count) % count;
        const offsetFromCenter = virtualSlot - pos;
        const offsetX = offsetFromCenter * cardSpan;
        const abs = Math.abs(offsetFromCenter);

        const tex = textures[projIdx];
        if (!tex) continue;

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(uTex, 0);
        const layout = getCardLayout(offsetFromCenter, centreHalfW);
        gl.uniform1f(uOffsetX, offsetX);
        gl.uniform1f(uCenterX, layout.x);
        gl.uniform1f(uScale, layout.scale);
        const imageAspect = imageAspects[projIdx];
        gl.uniform2f(
          uCover,
          Math.min(1, cardAspect / imageAspect),
          Math.min(1, imageAspect / cardAspect)
        );
        gl.uniform1f(uAlpha, Math.max(0.25, 1.0 - Math.max(0, abs - 1.35) * 0.75));
        gl.uniform1f(uGray, abs < 0.35 ? 0.15 : 0.85);

        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !rafId) {
          lastScrollY = window.scrollY;
          rafId = requestAnimationFrame(renderFrame);
        }
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(canvas);

    return () => {
      io.disconnect();
      loadListeners.abort();
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onUnavailable);
      textures.forEach((t) => {
        if (t) gl.deleteTexture(t);
      });
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [projects, onUnavailable]);

  return (
    <canvas
      ref={canvasRef}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        // Half of the centre card's width, as a fraction of the stage
        const cardHalf =
          (PROJECTED_HALF_W * getCardZoom(rect.width, rect.height)) /
          (rect.width / rect.height) /
          2;
        if (relX < -cardHalf) {
          onCardClick(-1);
        } else if (relX > cardHalf) {
          onCardClick(1);
        } else {
          onCardClick(0);
        }
      }}
      className="w-full h-[54vw] sm:h-[min(44vw,max(320px,100svh-510px))] block"
      aria-hidden="true"
    >
      {/* Never displayed: search engines cannot read the WebGL textures, so they come from these images */}
      {projects.map((proj) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={proj.id} src={proj.image} alt={proj.imageAlt} loading="lazy" />
      ))}
    </canvas>
  );
}

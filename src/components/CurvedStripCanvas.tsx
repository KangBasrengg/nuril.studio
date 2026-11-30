"use client";

import { useEffect, useRef, useState } from "react";

interface CurvedProjectItem {
  id: number;
  title: string;
  image: string;
}

interface CurvedStripCanvasProps {
  projects: CurvedProjectItem[];
  virtualPos: number;
  onCardClick: (offsetFromCenter: number) => void;
}

const VERT_SHADER = `
  attribute vec2 aPos;
  attribute vec2 aUv;
  uniform float uOffsetX;
  uniform float uCardHalfW;
  uniform float uCardHalfH;
  uniform float uAspect;
  uniform float uCurveRadius;
  uniform float uCamDist;
  varying vec2 vUv;

  void main() {
    vUv = aUv;
    float localX = aPos.x * uCardHalfW;
    float worldX = uOffsetX + localX;

    // Map planar X onto a concave cylindrical arc wrapping subtly toward the viewer
    float theta = worldX / uCurveRadius;
    float cx = uCurveRadius * sin(theta);
    float cz = uCurveRadius * (1.0 - cos(theta));

    // Distance from camera; clamping prevents extreme distortion at wide FOVs
    float dist = max(0.55, uCamDist - cz * 1.12);
    float focal = 1.68;

    float sx = (cx * focal / dist) / uAspect;
    float sy = (aPos.y * uCardHalfH * focal) / dist;

    gl_Position = vec4(sx, sy, clamp(-cz * 0.1, -0.95, 0.95), 1.0);
  }
`;

const FRAG_SHADER = `
  precision mediump float;
  uniform sampler2D uTex;
  uniform float uAlpha;
  uniform float uGray;
  varying vec2 vUv;

  void main() {
    vec4 texColor = texture2D(uTex, vec2(vUv.x, 1.0 - vUv.y));
    float lum = dot(texColor.rgb, vec3(0.299, 0.587, 0.114));
    vec3 mono = vec3(lum);
    // Crisp high-contrast monochrome blend with subtle tonal preservation
    vec3 finalRgb = mix(texColor.rgb, mono, uGray);
    gl_FragColor = vec4(finalRgb, texColor.a * uAlpha);
  }
`;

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
}: CurvedStripCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const virtualPosRef = useRef(virtualPos);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    virtualPosRef.current = virtualPos;
  }, [virtualPos]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) {
      const raf = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(raf);
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER);
    if (!vs || !fs) {
      const raf = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(raf);
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const raf = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(raf);
    }

    // Build subdivided quad grid (36 cols x 14 rows) so cylinder curvature bends smoothly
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
    const uCardHalfW = gl.getUniformLocation(program, "uCardHalfW");
    const uCardHalfH = gl.getUniformLocation(program, "uCardHalfH");
    const uAspect = gl.getUniformLocation(program, "uAspect");
    const uCurveRadius = gl.getUniformLocation(program, "uCurveRadius");
    const uCamDist = gl.getUniformLocation(program, "uCamDist");
    const uTex = gl.getUniformLocation(program, "uTex");
    const uAlpha = gl.getUniformLocation(program, "uAlpha");
    const uGray = gl.getUniformLocation(program, "uGray");

    // Load project image textures cleanly with neutral 1x1 fallback until image completes
    const textures: (WebGLTexture | null)[] = projects.map((proj) => {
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

      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      };
      img.src = proj.image;
      return tex;
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let rafId = 0;

    const renderFrame = () => {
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
      const isMobile = aspect < 1.0;
      const cardHalfW = isMobile ? 0.52 : 0.72;
      const cardHalfH = isMobile ? 0.34 : 0.44;
      const cardSpan = cardHalfW * 2.18;
      const curveRadius = isMobile ? 1.55 : 2.15;
      const camDist = isMobile ? 1.95 : 2.1;

      gl.uniform1f(uCardHalfW, cardHalfW);
      gl.uniform1f(uCardHalfH, cardHalfH);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uCurveRadius, curveRadius);
      gl.uniform1f(uCamDist, camDist);

      const count = Math.max(1, projects.length);
      const pos = virtualPosRef.current;
      const baseIndex = Math.round(pos);

      // Draw slots [-2, -1, 0, +1, +2] continuously for seamless panoramic wings even with 3 projects
      const slots = [-2, -1, 1, 2, 0];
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
        gl.uniform1f(uOffsetX, offsetX);
        gl.uniform1f(uAlpha, Math.max(0.25, 1.0 - Math.max(0, abs - 1.35) * 0.75));
        gl.uniform1f(uGray, abs < 0.35 ? 0.15 : 0.85);

        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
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
  }, [projects]);

  if (webglFailed) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        if (relX < -0.2) {
          onCardClick(-1);
        } else if (relX > 0.2) {
          onCardClick(1);
        } else {
          onCardClick(0);
        }
      }}
      className="w-full h-[300px] sm:h-[360px] md:h-[420px] block"
      aria-hidden="true"
    />
  );
}

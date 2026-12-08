"use client";

import { useEffect, useRef } from "react";

/** Original artwork seeds the dust; one GPU draw call animates every particle. */
export function GalaxyArt() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
    if (!gl) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, disposed = false, elapsed = 0, last = 0;
    const w = 600, h = 400;
    canvas.width = w; canvas.height = h;
    const shader = (type: number, code: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code); gl.compileShader(s);
      return s;
    };
    const vertex = shader(gl.VERTEX_SHADER, `
      attribute vec3 dust;
      attribute vec3 color;
      uniform float time;
      varying vec3 tint;
      void main() {
        float a = dust.y + time * (0.035 + 1.8 / dust.x);
        vec2 p = vec2(cos(a), sin(a) * 0.53) * dust.x;
        float c = cos(-0.4), s = sin(-0.4);
        vec2 pos = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
        gl_Position = vec4(pos.x / 300.0, -pos.y / 200.0, 0.0, 1.0);
        gl_PointSize = dust.z;
        tint = color;
      }
    `);
    const fragment = shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec3 tint;
      void main() { gl_FragColor = vec4(tint, 1.0); }
    `);
    const program = gl.createProgram()!;
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    gl.useProgram(program);
    const buffer = gl.createBuffer()!;
    const time = gl.getUniformLocation(program, "time");
    let count = 0;
    const render = () => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time, elapsed);
      gl.drawArrays(gl.POINTS, 0, count);
    };
    const tick = (t: number) => {
      if (disposed) return;
      if (last && !reduced.matches) elapsed += Math.min((t - last) / 1000, .05);
      last = t;
      render();
      if (!document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
    };
    const resume = () => {
      cancelAnimationFrame(frame); last = 0;
      if (!document.hidden && count) frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", resume);
    reduced.addEventListener("change", resume);
    const source = new Image();
    source.onload = () => {
      if (disposed) return;
      const sample = document.createElement("canvas");
      sample.width = w; sample.height = h;
      const sc = sample.getContext("2d", { willReadFrequently: true })!;
      sc.drawImage(source, 0, 0, w, h);
      const data = sc.getImageData(0, 0, w, h).data;
      const particles: number[] = [];
      const ct = Math.cos(-.4), st = Math.sin(-.4);
      for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
        const i = (y * w + x) * 4;
        const bright = Math.max(data[i], data[i + 1], data[i + 2]);
        if (bright < 65) continue;
        const dx = x - w / 2, dy = y - h / 2;
        const px = dx * ct + dy * st, py = (-dx * st + dy * ct) / .53;
        const r = Math.hypot(px, py);
        if (r < 47 || r > 310) continue;
        particles.push(r, Math.atan2(py, px), bright > 220 ? 2 : 1.5, data[i] / 255, data[i + 1] / 255, data[i + 2] / 255);
      }
      count = particles.length / 6;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(particles), gl.STATIC_DRAW);
      for (const [name, offset] of [["dust", 0], ["color", 12]] as const) {
        const loc = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, offset);
      }
      resume();
    };
    source.src = "/art/pixel-galaxy.png";
    return () => {
      disposed = true; cancelAnimationFrame(frame); source.onload = null;
      document.removeEventListener("visibilitychange", resume);
      reduced.removeEventListener("change", resume);
      gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment);
    };
  }, []);
  return <canvas ref={ref} className="galaxy-canvas" aria-hidden="true" />;
}

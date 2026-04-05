/**
 * webgl/fisheye.js — Full-screen WebGL background with a fisheye/barrel distortion.
 * Renders an animated noise texture distorted by a fisheye lens shader.
 *
 * Auto-disables when:
 *   - prefers-reduced-motion is set
 *   - canvas#fx-canvas is absent from DOM
 *   - WebGL is unavailable
 *
 * The global fxToggle() function toggles the effect on/off.
 */

(function () {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.getElementById('fx-canvas');
  if (!canvas || REDUCED) return;

  // ── WebGL setup ─────────────────────────────────────────────
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) {
    canvas.classList.add('hidden');
    return;
  }

  // ── shaders ─────────────────────────────────────────────────
  const VS = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FS = `
    precision mediump float;
    uniform vec2  u_res;
    uniform float u_time;
    uniform float u_strength;

    // simplex-ish noise (compact version)
    vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
    vec2 mod289(vec2 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
    vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

    float snoise(vec2 v) {
      const vec4 C = vec4(0.211324865,0.366025404,-0.577350269,0.024390244);
      vec2 i = floor(v + dot(v, C.yy));
      vec2 x0 = v - i + dot(i, C.xx);
      vec2 i1 = (x0.x > x0.y) ? vec2(1.0,0.0) : vec2(0.0,1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod289(i);
      vec3 p = permute(permute(i.y + vec3(0.0,i1.y,1.0)) + i.x + vec3(0.0,i1.x,1.0));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
      m = m*m; m = m*m;
      vec3 x = 2.0*fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291 - 0.85373472 * (a0*a0 + h*h);
      vec3 g;
      g.x  = a0.x*x0.x  + h.x*x0.y;
      g.yz = a0.yz*x12.xz + h.yz*x12.yw;
      return 130.0 * dot(m, g);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res;
      vec2 centered = uv * 2.0 - 1.0;
      centered.x *= u_res.x / u_res.y;

      // fisheye / barrel distortion
      float r = length(centered);
      float distort = 1.0 + u_strength * r * r;
      vec2 distUv = centered / distort;
      distUv.x /= u_res.x / u_res.y;
      distUv = distUv * 0.5 + 0.5;

      // animated noise layers
      float t = u_time * 0.18;
      float n1 = snoise(distUv * 3.0  + vec2(t * 0.7,  t * 0.3));
      float n2 = snoise(distUv * 6.0  - vec2(t * 0.4,  t * 0.8));
      float n3 = snoise(distUv * 12.0 + vec2(t * 0.15, t * 0.5));
      float n  = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;

      // acid colour palette
      vec3 acid  = vec3(0.784, 1.000, 0.000);  // #c8ff00
      vec3 mag   = vec3(1.000, 0.000, 0.800);  // #ff00cc
      vec3 dark  = vec3(0.043, 0.043, 0.059);  // ~#0b0b0f

      float t2  = n * 0.5 + 0.5;
      vec3  col = mix(dark, mix(acid, mag, t2 * 0.6), t2 * 0.35);

      // vignette
      float vig = 1.0 - smoothstep(0.5, 1.2, r);
      col *= vig;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // ── compile / link ───────────────────────────────────────────
  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('[webgl] shader error:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const vs = compileShader(gl.VERTEX_SHADER,   VS);
  const fs = compileShader(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) { canvas.classList.add('hidden'); return; }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('[webgl] link error:', gl.getProgramInfoLog(prog));
    canvas.classList.add('hidden');
    return;
  }

  gl.useProgram(prog);

  // ── geometry (full-screen quad) ──────────────────────────────
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1,-1,  1,-1,  -1,1,
    -1, 1,  1,-1,   1,1
  ]), gl.STATIC_DRAW);

  const aPosLoc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPosLoc);
  gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

  const uRes      = gl.getUniformLocation(prog, 'u_res');
  const uTime     = gl.getUniformLocation(prog, 'u_time');
  const uStrength = gl.getUniformLocation(prog, 'u_strength');

  // ── resize ───────────────────────────────────────────────────
  const MAX_DPR = Math.min(1.5, window.devicePixelRatio || 1);

  function resize() {
    const w = Math.floor(window.innerWidth  * MAX_DPR);
    const h = Math.floor(window.innerHeight * MAX_DPR);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width  = w;
      canvas.height = h;
    }
    canvas.style.width  = window.innerWidth  + 'px';
    canvas.style.height = window.innerHeight + 'px';
    gl.viewport(0, 0, w, h);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  // ── render loop ──────────────────────────────────────────────
  let raf = null;
  let fxEnabled = true;
  const startTime = performance.now();

  function render(now) {
    if (!fxEnabled) return;
    raf = requestAnimationFrame(render);
    const t = (now - startTime) * 0.001;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, t);
    gl.uniform1f(uStrength, 0.28);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  raf = requestAnimationFrame(render);

  // ── public toggle ────────────────────────────────────────────
  window.fxToggle = function () {
    fxEnabled = !fxEnabled;
    if (fxEnabled) {
      canvas.classList.remove('hidden');
      raf = requestAnimationFrame(render);
    } else {
      if (raf) cancelAnimationFrame(raf);
      canvas.classList.add('hidden');
    }
    // update button label
    const btn = document.getElementById('fx-toggle');
    if (btn) btn.textContent = fxEnabled ? 'FX: ON' : 'FX: OFF';
  };
})();

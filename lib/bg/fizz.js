// Drinks · "Kombucha fizz": fine bubbles rise through the herb-green section in three depth bands, tinted by the
// drink the visitor is looking at. Pointer = a soft current that makes nearby bubbles swerve and hurry; tap or
// "Add to my plate" = a column of fresh bubbles from that point. The copy box is masked to about 20%.
import { getGL, program, buffer, loseContext, impulses } from './gl';

const VS = `
attribute vec4 a;      // x, y (clip), depth 0 near .. 1 far, phase
attribute vec2 s;      // size seed 0..1, burst slot (-1 = free bubble)
uniform float t;
uniform vec2 res;
uniform vec2 m;
uniform float mOn;
uniform float spd;
uniform vec2 par;
uniform vec4 g[4];     // bursts: x, y, start, strength
uniform float dpr;
uniform vec4 box;      // masked copy box, 0..1 (x0, y0, x1, y1), y down
varying float vA;
varying float vN;
void main() {
  float near = 1.0 - a.z;
  float asp = res.x / res.y;
  vec2 p;
  float al = 1.0;
  if (s.y < 0.0) {
    float rise = 0.045 + 0.15 * near;
    p.y = mod(a.y + 1.15 + t * rise * (1.0 + mOn * spd * 0.9), 2.3) - 1.15;
    p.x = a.x + sin(t * (1.1 + near * 1.5) + a.w * 6.2832) * 0.011 * (0.6 + near) + sin(t * 0.27 + a.w * 9.0) * 0.018;
  } else {
    vec4 G = g[int(s.y)];
    float age = t - G.z;
    al = (age < 0.0 || age > 2.6) ? 0.0 : smoothstep(0.0, 0.12, age) * (1.0 - age / 2.6);
    float up = age * (0.22 + 0.38 * near) * (0.7 + 0.3 * G.w) + age * age * 0.05;
    p = G.xy + vec2((a.x * 0.09) * sqrt(max(age, 0.0)) + sin(age * 7.0 + a.w * 6.2832) * 0.008, up);
    p.x += (a.y * 0.012);
  }
  p *= 0.9 + 0.2 * near;
  p += par * (0.008 + 0.05 * near);

  vec2 d = p - m; d.x *= asp;
  float dist = length(d);
  float f = mOn * smoothstep(0.3, 0.0, dist);
  vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
  vec2 push = (dir * 0.7 + vec2(-dir.y, dir.x) * 0.8) * f * f * 0.12 * (0.4 + near);
  push.x /= asp;
  p += push;

  gl_Position = vec4(p, 0.0, 1.0);
  gl_PointSize = (2.0 + 7.0 * s.x) * (0.55 + 0.75 * near) * dpr * (1.0 + f * 0.35);
  vec2 uv = vec2((p.x + 1.0) * 0.5, (1.0 - p.y) * 0.5);
  float inBox = smoothstep(box.x - 0.03, box.x + 0.01, uv.x) * smoothstep(box.z + 0.03, box.z - 0.01, uv.x)
              * smoothstep(box.y - 0.04, box.y + 0.01, uv.y) * smoothstep(box.w + 0.04, box.w - 0.01, uv.y);
  float edge = smoothstep(1.15, 0.85, p.y) * smoothstep(-1.15, -0.98, p.y);
  vA = al * edge * (0.3 + 0.7 * near) * (1.0 + f * 0.7) * mix(1.0, 0.2, inBox);
  vN = near;
}`;

const FS = `
precision mediump float;
uniform vec3 tint;
varying float vA;
varying float vN;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float r = length(q);
  if (r > 0.5 || vA < 0.003) discard;
  float soft = mix(0.14, 0.05, vN);                       // far bubbles are softer: depth of field
  float body = smoothstep(0.5, 0.5 - soft - 0.06, r);
  float rim = smoothstep(0.5, 0.43 - soft * 0.5, r) * smoothstep(0.24 - soft, 0.42, r);
  float spec = smoothstep(0.13, 0.0, length(q - vec2(-0.15, -0.16)));
  vec3 hi = mix(tint, vec3(1.0, 0.98, 0.92), 0.55);
  vec3 col = tint * body * 0.12 + hi * rim * 0.85 + vec3(1.0) * spec * (0.4 + 0.5 * vN);
  float a = (body * 0.12 + rim * 0.7 + spec * 0.55) * vA;
  gl_FragColor = vec4(col * vA, a);
}`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function create(canvas, { mobile }) {
  const gl = getGL(canvas);
  if (!gl) throw new Error('no webgl');
  const { p, u } = program(gl, VS, FS);
  const N = mobile ? 120 : 260;
  const B = mobile ? 32 : 56; // burst bubbles, shared round-robin by four bursts
  const a = new Float32Array((N + B) * 4);
  const s = new Float32Array((N + B) * 2);
  for (let i = 0; i < N + B; i++) {
    const free = i < N;
    // three depth bands: far, middle, near
    const band = i % 3;
    const depth = band === 0 ? 0.75 + Math.random() * 0.25 : band === 1 ? 0.35 + Math.random() * 0.3 : Math.random() * 0.25;
    a.set([free ? Math.random() * 2.1 - 1.05 : Math.random() * 2 - 1, free ? Math.random() * 2.3 - 1.15 : Math.random() * 2 - 1, depth, Math.random()], i * 4);
    s.set([Math.pow(Math.random(), free ? 2.4 : 1.6), free ? -1 : (i - N) % 4], i * 2);
  }
  const ba = buffer(gl, a);
  const bs = buffer(gl, s);
  const la = gl.getAttribLocation(p, 'a');
  const ls = gl.getAttribLocation(p, 's');
  const bursts = impulses(4);
  let W = 1, H = 1, D = 1, now = 0, last = 0;
  const box = [2, 2, 2, 2];
  const col = hex('#E39A3B');
  const want = col.slice();

  gl.useProgram(p);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    maxDpr: 1.5,
    resize(w, h, dpr) {
      W = w; H = h; D = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    frame(t, inp) {
      const dt = last ? Math.min(0.1, t - last) : 0.016;
      last = now = t;
      const k = 1 - Math.exp(-dt * 2.5);
      for (let i = 0; i < 3; i++) col[i] += (want[i] - col[i]) * k;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.t, t);
      gl.uniform2f(u.res, W, H);
      gl.uniform2f(u.m, inp.x * 2 - 1, 1 - inp.y * 2);
      gl.uniform1f(u.mOn, inp.on);
      gl.uniform1f(u.spd, inp.speed);
      gl.uniform2f(u.par, inp.lx, -inp.ly);
      gl.uniform4fv(u.g, bursts.data);
      gl.uniform1f(u.dpr, D);
      gl.uniform4f(u.box, ...box);
      gl.uniform3f(u.tint, col[0], col[1], col[2]);
      gl.bindBuffer(gl.ARRAY_BUFFER, ba);
      gl.enableVertexAttribArray(la);
      gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bs);
      gl.enableVertexAttribArray(ls);
      gl.vertexAttribPointer(ls, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, N + B);
    },
    tap(x, y, strength = 1) {
      bursts.push(x * 2 - 1, 1 - y * 2, now, strength);
    },
    tint(h) {
      if (typeof h === 'string' && h.length === 7) hex(h).forEach((v, i) => (want[i] = v));
    },
    mask(x0, y0, x1, y1) {
      box[0] = x0; box[1] = y0; box[2] = x1; box[3] = y1;
    },
    destroy() {
      gl.deleteBuffer(ba);
      gl.deleteBuffer(bs);
      gl.deleteProgram(p);
      loseContext(gl);
    },
  };
}

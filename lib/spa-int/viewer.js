/* SuGaR 프로젝트 페이지(spa-int)용 WebGL2 렌더러.
   three.js 없이 직접 그린다. 가우시안 스플랫을 정렬해 그리는 부분이 필요해서다.

   - createStageViewer : 점 → 가우시안 → 회색 메시 → 색 입힌 메시를 서서히 바꿔 보여 준다.
   - createCompareViewer: 한 캔버스를 반으로 나눠 개선 전·후 메시를 같은 카메라로 그린다.

   좌표계: 데이터는 Z가 위인 정규 좌표계로 내보냈다(tools/export_assets.py).
   카메라 좌표는 OpenCV 방식(x 오른쪽, y 아래, z 앞)으로 계산한다. */

/* ------------------------------------------------------------------ */
/* 작은 수학 도우미                                                     */
/* ------------------------------------------------------------------ */
const DEG = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (t) => t * t * (3 - 2 * t);

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

/* 궤도 카메라: target 둘레를 yaw(월드 Z축 기준), pitch(고도각), dist로 돈다. */
export function orbitCamera(opts) {
  return {
    target: opts.target.slice(),
    yaw: opts.yaw ?? -90 * DEG,
    pitch: opts.pitch ?? 22 * DEG,
    dist: opts.dist ?? 0.6,
    minDist: opts.minDist ?? 0.15,
    maxDist: opts.maxDist ?? 2.0,
    minPitch: opts.minPitch ?? -12 * DEG,
    maxPitch: opts.maxPitch ?? 85 * DEG,
    fovY: opts.fovY ?? 32 * DEG,
  };
}

function cameraFrame(cam) {
  const cp = Math.cos(cam.pitch);
  const eye = [
    cam.target[0] + cam.dist * cp * Math.cos(cam.yaw),
    cam.target[1] + cam.dist * cp * Math.sin(cam.yaw),
    cam.target[2] + cam.dist * Math.sin(cam.pitch),
  ];
  const fwd = norm(sub(cam.target, eye));
  let right = cross(fwd, [0, 0, 1]);
  if (Math.hypot(...right) < 1e-6) right = [1, 0, 0];
  right = norm(right);
  const down = cross(fwd, right);
  return { eye, right, down, fwd };
}

/* world → camera(OpenCV) 4x4 행렬(열 우선) */
function viewMatrix(f) {
  const { eye, right: r, down: d, fwd: z } = f;
  return new Float32Array([
    r[0], d[0], z[0], 0,
    r[1], d[1], z[1], 0,
    r[2], d[2], z[2], 0,
    -dot(r, eye), -dot(d, eye), -dot(z, eye), 1,
  ]);
}

/* camera(OpenCV) → clip. y는 화면 위가 +가 되도록 뒤집는다. */
function projMatrix(fx, fy, w, h, near, far) {
  return new Float32Array([
    fx / (w / 2), 0, 0, 0,
    0, -fy / (h / 2), 0, 0,
    0, 0, (far + near) / (far - near), 1,
    0, 0, (-2 * far * near) / (far - near), 0,
  ]);
}

/* ------------------------------------------------------------------ */
/* GL 도우미                                                            */
/* ------------------------------------------------------------------ */
function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error('shader: ' + log);
  }
  return s;
}
function program(gl, vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, info.name);
  }
  return { p, u };
}

async function fetchBin(url, signal) {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.arrayBuffer();
}
async function fetchJSON(url, signal) {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}
function loadImage(url) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error(url));
    im.src = url;
  });
}

/* ------------------------------------------------------------------ */
/* 셰이더                                                               */
/* ------------------------------------------------------------------ */
const MESH_VS = `#version 300 es
precision highp float;
in vec3 a_pos; in vec2 a_uv;
uniform mat4 u_view, u_proj; uniform vec3 u_bmin, u_bext;
out vec3 v_world; out vec2 v_uv;
void main(){
  vec3 w = u_bmin + a_pos * u_bext;
  v_world = w; v_uv = a_uv;
  gl_Position = u_proj * (u_view * vec4(w, 1.0));
}`;

const MESH_FS = `#version 300 es
precision highp float;
in vec3 v_world; in vec2 v_uv;
uniform sampler2D u_tex; uniform float u_texMix; uniform vec3 u_eye; uniform vec3 u_base;
out vec4 o;
void main(){
  vec3 n = normalize(cross(dFdx(v_world), dFdy(v_world)));
  vec3 v = normalize(u_eye - v_world);
  if (dot(n, v) < 0.0) n = -n;
  vec3 key = normalize(v + vec3(0.25, 0.15, 0.55));
  float diff = max(dot(n, key), 0.0);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.0);
  vec3 clay = u_base * (0.30 + 0.70 * diff) + 0.06 * rim;
  vec3 tex = texture(u_tex, v_uv).rgb;
  o = vec4(mix(clay, tex, u_texMix), 1.0);
}`;

const SPLAT_VS = `#version 300 es
precision highp float; precision highp int;
uniform highp usampler2D u_data;
uniform mat4 u_view, u_proj; uniform mat3 u_rot;
uniform vec2 u_focal, u_viewport; uniform float u_covScale; uniform int u_points; uniform float u_pointPx;
in vec2 a_quad; in uint a_index;
out vec4 v_color; out vec2 v_pos;
void main(){
  ivec2 c0 = ivec2(int((a_index & 1023u) << 1), int(a_index >> 10));
  uvec4 t0 = texelFetch(u_data, c0, 0);
  uvec4 t1 = texelFetch(u_data, c0 + ivec2(1, 0), 0);
  vec3 p = uintBitsToFloat(t0.xyz);
  vec4 cam = u_view * vec4(p, 1.0);
  vec4 clip = u_proj * cam;
  if (cam.z < 0.01) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  v_color = vec4(float(t0.w & 255u), float((t0.w >> 8) & 255u), float((t0.w >> 16) & 255u), float(t0.w >> 24)) / 255.0;
  vec2 px = vec2(u_focal.x * cam.x / cam.z, u_focal.y * cam.y / cam.z);
  vec2 off;
  if (u_points == 1) {
    off = a_quad * 0.5 * u_pointPx;
    v_pos = a_quad;
  } else {
    vec2 u1 = unpackHalf2x16(t1.x), u2 = unpackHalf2x16(t1.y), u3 = unpackHalf2x16(t1.z);
    mat3 S = mat3(u1.x, u1.y, u2.x, u1.y, u2.y, u3.x, u2.x, u3.x, u3.y) * u_covScale;
    float z = cam.z;
    mat3 J = transpose(mat3(u_focal.x / z, 0.0, -u_focal.x * cam.x / (z * z),
                            0.0, u_focal.y / z, -u_focal.y * cam.y / (z * z),
                            0.0, 0.0, 0.0));
    mat3 T = J * u_rot;
    mat3 C = T * S * transpose(T);
    float a = C[0][0] + 0.3, b = C[0][1], d = C[1][1] + 0.3;
    float mid = 0.5 * (a + d), rad = length(vec2(0.5 * (a - d), b));
    float l1 = mid + rad, l2 = max(mid - rad, 0.1);
    if (l2 < 0.0) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
    vec2 dir = normalize(vec2(b, l1 - a) + vec2(1e-6, 0.0));
    vec2 major = min(sqrt(2.0 * l1), 1024.0) * dir;
    vec2 minor = min(sqrt(2.0 * l2), 1024.0) * vec2(dir.y, -dir.x);
    off = a_quad.x * major + a_quad.y * minor;
    v_pos = a_quad * 2.0;
  }
  vec2 q = px + off;
  gl_Position = vec4(q.x / (0.5 * u_viewport.x) * clip.w, -q.y / (0.5 * u_viewport.y) * clip.w, clip.z, clip.w);
}`;

const SPLAT_FS = `#version 300 es
precision highp float; precision highp int;
uniform int u_points;
in vec4 v_color; in vec2 v_pos;
out vec4 o;
void main(){
  if (u_points == 1) {
    if (dot(v_pos, v_pos) > 1.0) discard;
    o = vec4(v_color.rgb, 1.0);
    return;
  }
  float A = -dot(v_pos, v_pos);
  if (A < -4.0) discard;
  float B = exp(A) * v_color.a;
  o = vec4(B * v_color.rgb, B);
}`;

const QUAD_VS = `#version 300 es
in vec2 a_p; out vec2 v_uv;
void main(){ v_uv = a_p * 0.5 + 0.5; gl_Position = vec4(a_p, 0.0, 1.0); }`;
const QUAD_FS = `#version 300 es
precision highp float;
uniform sampler2D u_a, u_b; uniform float u_t;
in vec2 v_uv; out vec4 o;
void main(){ o = mix(texture(u_a, v_uv), texture(u_b, v_uv), u_t); }`;

/* ------------------------------------------------------------------ */
/* 메시                                                                 */
/* ------------------------------------------------------------------ */
async function loadMesh(gl, base, meta, signal) {
  const [buf, img] = await Promise.all([fetchBin(base + '.mesh.bin', signal), loadImage(base + '.tex.jpg')]);
  const nV = meta.faces * 3;
  const pos = new Uint16Array(buf, 0, nV * 3);
  const uv = new Uint16Array(buf, nV * 3 * 2, nV * 2);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const b0 = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b0);
  gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 0, 0);
  const b1 = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b1);
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 0, 0);
  gl.bindVertexArray(null);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const bmin = meta.bboxMin, bmax = meta.bboxMax;
  return {
    vao, tex, count: nV, bmin,
    bext: [bmax[0] - bmin[0], bmax[1] - bmin[1], bmax[2] - bmin[2]],
    dispose() { gl.deleteBuffer(b0); gl.deleteBuffer(b1); gl.deleteVertexArray(vao); gl.deleteTexture(tex); },
  };
}

function drawMesh(gl, prog, mesh, V, P, eye, texMix) {
  gl.useProgram(prog.p);
  gl.uniformMatrix4fv(prog.u.u_view, false, V);
  gl.uniformMatrix4fv(prog.u.u_proj, false, P);
  gl.uniform3fv(prog.u.u_bmin, mesh.bmin);
  gl.uniform3fv(prog.u.u_bext, mesh.bext);
  gl.uniform3fv(prog.u.u_eye, eye);
  gl.uniform3fv(prog.u.u_base, [0.80, 0.80, 0.80]);
  gl.uniform1f(prog.u.u_texMix, texMix);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, mesh.tex);
  gl.uniform1i(prog.u.u_tex, 0);
  gl.bindVertexArray(mesh.vao);
  gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  gl.bindVertexArray(null);
}

/* ------------------------------------------------------------------ */
/* 스플랫                                                               */
/* ------------------------------------------------------------------ */
function makeSplats(gl, buf, count) {
  const u32 = new Uint32Array(buf);
  const f32 = new Float32Array(buf);
  const W = 2048, H = Math.ceil(count / 1024);
  const data = new Uint32Array(W * H * 4);
  data.set(u32.subarray(0, count * 8));
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32UI, W, H, 0, gl.RGBA_INTEGER, gl.UNSIGNED_INT, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[3 * i] = f32[8 * i]; pos[3 * i + 1] = f32[8 * i + 1]; pos[3 * i + 2] = f32[8 * i + 2];
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const qb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-2, -2, 2, -2, 2, 2, -2, 2]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ib);
  const order = new Uint32Array(count);
  for (let i = 0; i < count; i++) order[i] = i;
  gl.bufferData(gl.ARRAY_BUFFER, order, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_INT, 0, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.bindVertexArray(null);

  /* 점 표시용: 정렬하지 않는 부분 집합(가우시안 k개 중 1개) */
  const step = 5;
  const nPts = Math.floor(count / step);
  const pvao = gl.createVertexArray();
  gl.bindVertexArray(pvao);
  const pqb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, pqb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const pib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, pib);
  const pidx = new Uint32Array(nPts);
  for (let i = 0; i < nPts; i++) pidx[i] = i * step;
  gl.bufferData(gl.ARRAY_BUFFER, pidx, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_INT, 0, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.bindVertexArray(null);

  const depthKey = new Int32Array(count);
  const counts = new Uint32Array(65536);
  const starts = new Uint32Array(65536);
  let lastFwd = null;

  /* 뒤에서 앞 순서로 정렬(16비트 계수 정렬). 시선 방향이 거의 같으면 건너뛴다. */
  function sort(fwd) {
    if (lastFwd && dot(lastFwd, fwd) > 0.99995) return;
    lastFwd = fwd.slice();
    let mn = Infinity, mx = -Infinity;
    for (let i = 0; i < count; i++) {
      const d = (pos[3 * i] * fwd[0] + pos[3 * i + 1] * fwd[1] + pos[3 * i + 2] * fwd[2]) * 4096;
      const k = d | 0;
      depthKey[i] = k;
      if (k < mn) mn = k;
      if (k > mx) mx = k;
    }
    const scale = 65535 / Math.max(1, mx - mn);
    counts.fill(0);
    for (let i = 0; i < count; i++) {
      const b = ((mx - depthKey[i]) * scale) | 0;   // 먼 것(깊이 큰 것)이 앞으로
      depthKey[i] = b;
      counts[b]++;
    }
    starts[0] = 0;
    for (let i = 1; i < 65536; i++) starts[i] = starts[i - 1] + counts[i - 1];
    for (let i = 0; i < count; i++) order[starts[depthKey[i]]++] = i;
    gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, order);
  }

  return {
    tex, vao, pvao, count, nPts, sort,
    dispose() {
      gl.deleteTexture(tex);
      [qb, ib, pqb, pib].forEach((b) => gl.deleteBuffer(b));
      gl.deleteVertexArray(vao); gl.deleteVertexArray(pvao);
    },
  };
}

function drawSplats(gl, prog, sp, V, P, R, fx, fy, w, h, covScale, points, pointPx) {
  gl.useProgram(prog.p);
  gl.uniformMatrix4fv(prog.u.u_view, false, V);
  gl.uniformMatrix4fv(prog.u.u_proj, false, P);
  gl.uniformMatrix3fv(prog.u.u_rot, false, R);
  gl.uniform2f(prog.u.u_focal, fx, fy);
  gl.uniform2f(prog.u.u_viewport, w, h);
  gl.uniform1f(prog.u.u_covScale, covScale);
  gl.uniform1i(prog.u.u_points, points ? 1 : 0);
  gl.uniform1f(prog.u.u_pointPx, pointPx);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, sp.tex);
  gl.uniform1i(prog.u.u_data, 0);
  if (points) {
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(sp.pvao);
    gl.drawArraysInstanced(gl.TRIANGLE_FAN, 0, 4, sp.nPts);
  } else {
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(sp.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_FAN, 0, 4, sp.count);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
  }
  gl.bindVertexArray(null);
}

/* 회전 행렬(월드→카메라) 3x3, 열 우선 */
function rotMat3(f) {
  const { right: r, down: d, fwd: z } = f;
  return new Float32Array([r[0], d[0], z[0], r[1], d[1], z[1], r[2], d[2], z[2]]);
}

/* ------------------------------------------------------------------ */
/* 오프스크린 버퍼 (단계 사이를 섞을 때 쓴다)                          */
/* ------------------------------------------------------------------ */
function makeTarget(gl) {
  const t = { fb: gl.createFramebuffer(), tex: gl.createTexture(), rb: gl.createRenderbuffer(), w: 0, h: 0 };
  t.resize = (w, h) => {
    if (w === t.w && h === t.h) return;
    t.w = w; t.h = h;
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, t.rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, t.rb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  t.dispose = () => { gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex); gl.deleteRenderbuffer(t.rb); };
  return t;
}

/* ------------------------------------------------------------------ */
/* 공통: 캔버스 크기, 드래그·휠 조작                                    */
/* ------------------------------------------------------------------ */
function fitCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(2, Math.round(canvas.clientWidth * dpr));
  const h = Math.max(2, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  return { w, h, dpr };
}

/* 좌우 드래그 = 장면 위쪽 축(월드 Z) 둘레 yaw, 상하 드래그 = 고도각 pitch, 휠 = 거리 */
function attachOrbit(canvas, cam, onChange, opts = {}) {
  let drag = null;
  const down = (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch };
    canvas.setPointerCapture?.(e.pointerId);
    onChange('start');
  };
  const move = (e) => {
    if (!drag) return;
    const k = opts.speed ?? 0.008;
    cam.yaw = drag.yaw - (e.clientX - drag.x) * k;
    cam.pitch = clamp(drag.pitch + (e.clientY - drag.y) * k, cam.minPitch, cam.maxPitch);
    onChange('move');
  };
  const up = (e) => {
    if (!drag) return;
    drag = null;
    canvas.releasePointerCapture?.(e.pointerId);
    onChange('end');
  };
  const wheel = (e) => {
    if (!opts.wheel) return;
    e.preventDefault();
    cam.dist = clamp(cam.dist * Math.exp(e.deltaY * 0.0012), cam.minDist, cam.maxDist);
    onChange('wheel');
  };
  canvas.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  canvas.addEventListener('wheel', wheel, { passive: false });
  return () => {
    canvas.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    canvas.removeEventListener('wheel', wheel);
  };
}

function getGL(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: true, alpha: true });
  if (!gl) throw new Error('WebGL2를 쓸 수 없는 브라우저입니다.');
  return gl;
}

/* ------------------------------------------------------------------ */
/* 단계 전환 뷰어                                                       */
/* ------------------------------------------------------------------ */
export const STAGES = ['points', 'gaussians', 'mesh', 'textured'];

export function createStageViewer(canvas, { base, onStage, onReady, onError, holdSec = 3.5, fadeSec = 1.6, spin = 0.12 }) {
  let gl;
  try { gl = getGL(canvas); } catch (e) { onError?.(e); return { destroy() {}, setStage(_s) {}, setPlaying(_p) {} }; }
  const ctrl = new AbortController();
  const meshProg = program(gl, MESH_VS, MESH_FS);
  const splatProg = program(gl, SPLAT_VS, SPLAT_FS);
  const quadProg = program(gl, QUAD_VS, QUAD_FS);
  const quadVao = gl.createVertexArray();
  gl.bindVertexArray(quadVao);
  const qb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const tA = makeTarget(gl), tB = makeTarget(gl);

  const cam = orbitCamera({ target: [0, 0, 0.78], dist: 0.74, pitch: 24 * DEG, yaw: -90 * DEG, minDist: 0.25, maxDist: 1.2 });
  let mesh = null, splats = null, meta = null;
  let stage = 0, from = 0, fadeT = 1, holdT = 0, running = true, raf = 0, last = 0, userHold = 0;
  let destroyed = false;

  const detach = attachOrbit(canvas, cam, (k) => { if (k === 'start' || k === 'move') userHold = 4; });

  (async () => {
    try {
      meta = await fetchJSON(base + '.json', ctrl.signal);
      const [m, sbuf] = await Promise.all([
        loadMesh(gl, base, meta.mesh, ctrl.signal),
        fetchBin(base + '.splat.bin', ctrl.signal),
      ]);
      if (destroyed) { m.dispose(); return; }
      mesh = m;
      splats = makeSplats(gl, sbuf, meta.splat.splats);
      onReady?.();
      onStage?.(stage);
    } catch (e) {
      if (!destroyed) onError?.(e);
    }
  })();

  function renderStage(s, target, V, P, R, f, fx, fy, w, h) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (s === 0 || s === 1) {
      splats.sort(f.fwd);
      drawSplats(gl, splatProg, splats, V, P, R, fx, fy, w, h, meta.splat.covScale, s === 0, Math.max(1.5, h / 380));
    } else {
      gl.enable(gl.DEPTH_TEST);
      drawMesh(gl, meshProg, mesh, V, P, f.eye, s === 3 ? 1 : 0);
      gl.disable(gl.DEPTH_TEST);
    }
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
    last = t;
    if (!mesh || !splats) return;
    const { w, h } = fitCanvas(canvas);
    if (userHold > 0) userHold -= dt; else if (running) cam.yaw += spin * dt;
    if (fadeT < 1) fadeT = Math.min(1, fadeT + dt / fadeSec);
    else if (running) {
      holdT += dt;
      if (holdT > holdSec) { holdT = 0; go((stage + 1) % STAGES.length, false); }
    }
    const f = cameraFrame(cam);
    const V = viewMatrix(f);
    const fy = (h / 2) / Math.tan(cam.fovY / 2), fx = fy;
    const P = projMatrix(fx, fy, w, h, 0.02, 10);
    const R = rotMat3(f);
    tA.resize(w, h); tB.resize(w, h);
    renderStage(stage, tA, V, P, R, f, fx, fy, w, h);
    const k = fadeT < 1 ? smooth(fadeT) : 1;
    if (k < 1) renderStage(from, tB, V, P, R, f, fx, fy, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(quadProg.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, k < 1 ? tB.tex : tA.tex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tA.tex);
    gl.uniform1i(quadProg.u.u_a, 0); gl.uniform1i(quadProg.u.u_b, 1);
    gl.uniform1f(quadProg.u.u_t, k);
    gl.bindVertexArray(quadVao);
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
    gl.bindVertexArray(null);
  }

  function go(s, user) {
    if (s === stage && fadeT >= 1) return;
    from = stage; stage = s; fadeT = 0; holdT = 0;
    if (user) holdT = -holdSec;     // 사용자가 고른 단계는 조금 더 오래 보여 준다
    onStage?.(stage);
  }

  raf = requestAnimationFrame(frame);
  const vis = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  }), { threshold: 0.01 });
  vis.observe(canvas);

  return {
    setStage(s) { go(s, true); },
    setPlaying(p) { running = p; },
    destroy() {
      destroyed = true; ctrl.abort(); vis.disconnect(); detach();
      if (raf) cancelAnimationFrame(raf);
      mesh?.dispose(); splats?.dispose(); tA.dispose(); tB.dispose();
      gl.deleteBuffer(qb); gl.deleteVertexArray(quadVao);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

/* ------------------------------------------------------------------ */
/* 개선 전·후 비교 뷰어                                                 */
/* ------------------------------------------------------------------ */
export function createCompareViewer(canvas, { onReady, onError, onLoading }) {
  let gl;
  try { gl = getGL(canvas); } catch (e) { onError?.(e); return { destroy() {}, async setScene(_c) {}, setColor(_on) {}, resetView() {} }; }
  const meshProg = program(gl, MESH_VS, MESH_FS);
  let cam = orbitCamera({ target: [0, 0, 0.8], dist: 0.6 });
  let pair = null, colorMix = 1, colorTarget = 1, dirty = true, raf = 0, last = 0, destroyed = false;
  let token = 0, ctrl = null, sceneCfg = null;
  const cache = new Map();

  let detach = attachOrbit(canvas, cam, () => { dirty = true; }, { wheel: true });

  async function setScene(cfg) {
    const my = ++token;
    sceneCfg = cfg;
    ctrl?.abort();
    ctrl = new AbortController();
    onLoading?.(true);
    try {
      let entry = cache.get(cfg.base);
      if (!entry) {
        const meta = await fetchJSON(cfg.base + '.json', ctrl.signal);
        const [b, a] = await Promise.all([
          loadMesh(gl, cfg.base + '_before', meta.before, ctrl.signal),
          loadMesh(gl, cfg.base + '_after', meta.after, ctrl.signal),
        ]);
        entry = { meta, before: b, after: a };
        cache.set(cfg.base, entry);
      }
      if (my !== token || destroyed) return;
      pair = entry;
      const old = cam;
      cam = orbitCamera(cfg.camera);
      // 같은 객체를 조작 핸들러가 쓰도록 값만 옮긴다
      Object.assign(old, cam); cam = old;
      dirty = true;
      onLoading?.(false);
      onReady?.();
    } catch (e) {
      if (e.name !== 'AbortError' && !destroyed) onError?.(e);
    }
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
    last = t;
    if (Math.abs(colorMix - colorTarget) > 1e-3) {
      colorMix += Math.sign(colorTarget - colorMix) * Math.min(Math.abs(colorTarget - colorMix), dt / 0.35);
      dirty = true;
    }
    const sz = fitCanvas(canvas);
    if (sz.w !== frame.w || sz.h !== frame.h) { frame.w = sz.w; frame.h = sz.h; dirty = true; }
    if (!pair || !dirty) return;
    dirty = false;
    const { w, h } = sz;
    const half = Math.floor(w / 2);
    const f = cameraFrame(cam);
    const V = viewMatrix(f);
    const fy = (h / 2) / Math.tan(cam.fovY / 2), fx = fy;
    const P = projMatrix(fx, fy, half, h, 0.02, 10);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.SCISSOR_TEST);
    [[pair.before, 0], [pair.after, half]].forEach(([m, x0]) => {
      gl.viewport(x0, 0, half, h);
      gl.scissor(x0, 0, half, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      drawMesh(gl, meshProg, m, V, P, f.eye, smooth(clamp(colorMix, 0, 1)));
      gl.disable(gl.DEPTH_TEST);
    });
    gl.disable(gl.SCISSOR_TEST);
  }
  raf = requestAnimationFrame(frame);

  return {
    setScene,
    setColor(on) { colorTarget = on ? 1 : 0; dirty = true; },
    resetView() { if (sceneCfg) { Object.assign(cam, orbitCamera(sceneCfg.camera)); dirty = true; } },
    destroy() {
      destroyed = true; ctrl?.abort(); detach();
      if (raf) cancelAnimationFrame(raf);
      cache.forEach((e) => { e.before.dispose(); e.after.dispose(); });
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

(function () {
'use strict';
const H = 1.2, LAY = .4, TAU = Math.PI * 2;
const { abs, sin, cos, min, max, hypot, floor, ceil, round, sqrt, PI, atan2, sign, exp } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), step01 = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1));
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], size3 = (a) => hypot(a[0], a[1], a[2]), unit = (a) => { const l = size3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const spin = (x, y, z, a) => { const s = sin(a / 2); return [x * s, y * s, z * s, cos(a / 2)]; }, UP = [0, 0, 0, 1], back = (q) => [-q[0], -q[1], -q[2], q[3]];
const turn = (q, v) => { const tx = 2 * (q[1] * v[2] - q[2] * v[1]), ty = 2 * (q[2] * v[0] - q[0] * v[2]), tz = 2 * (q[0] * v[1] - q[1] * v[0]); return [v[0] + q[3] * tx + q[1] * tz - q[2] * ty, v[1] + q[3] * ty + q[2] * tx - q[0] * tz, v[2] + q[3] * tz + q[0] * ty - q[1] * tx]; };
const arc = (a, b) => { const w = 1 + dot(a, b); if (w < 1e-4) return abs(a[0]) < .9 ? spin(1, 0, 0, PI) : spin(0, 1, 0, PI); const c = cross(a, b), l = hypot(c[0], c[1], c[2], w); return [c[0] / l, c[1] / l, c[2] / l, w / l]; };
const qmix = (a, b, t) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, o = [0, 1, 2, 3].map((i) => a[i] + (b[i] * s - a[i]) * t), l = hypot(...o) || 1; return o.map((v) => v / l); };
const way = (yaw, pitch, roll) => { let q = spin(0, 1, 0, yaw || 0); if (pitch) q = qmul(q, spin(0, 0, 1, pitch)); if (roll) q = qmul(q, spin(1, 0, 0, roll)); return q; };
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, some = (a, b) => a + (b - a) * rnd(), pick = (l) => l[rnd() * l.length | 0];
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j]; return o; };
const look = (eye, at) => { const z = unit(sub(eye, at)), x = unit(cross(abs(z[1]) > .999 ? [0, 0, -1] : [0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]); };
const lens = (f, aspect, n, r) => { f = 1 / Math.tan(f / 2); return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); };
const flat = (w, h, n, r) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, 2 / (n - r), 0, 0, 0, (r + n) / (n - r), 1]);
const BOX = {}, NAMES = {
yellow: '#ffc72c', orange: '#ff7a2f', magenta: '#f0468a', purple: '#9b6bff', blue: '#3d7bff', sky: '#45b8ff', teal: '#17b8a6', lime: '#a6d62f', white: '#ecebe4', tan: '#e3b983', dark: '#2b302e', grey: '#8d938e', ink: '#0d0f0e', red: '#ee4338',
moss: '#4f8a2c', plum: '#5a35b8', rust: '#c94f17', cocoa: '#6f5648', bark: '#4b3a33', cream: '#f1dfb4', slate: '#59615d', deep: '#1f4fc4', wine: '#a8245c'
};
Object.keys(NAMES).forEach((k) => { BOX[k] = [1, 3, 5].map((i) => Math.pow(parseInt(NAMES[k].substr(i, 2), 16) / 255, 2.2)); });
const hex = (s) => [1, 3, 5].map((i) => Math.pow(parseInt(s.substr(i, 2), 16) / 255, 2.2));
function weld(list) {
const seen = new Map(), v = [], at = [];
list.forEach((c) => { const k = c.join(); let i = seen.get(k); if (i == null) { seen.set(k, i = seen.size); v.push(...c); } at.push(i); });
return { v: new Float32Array(v), at: new Uint16Array(at) };
}
function boxShape() {
const out = [], S = [1, -1], ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], corner = {}, P = (s, n) => [...s, ...[0, 1, 2].map((i) => n[i] ? 0 : -s[i]), ...n], quad = (q, flip) => { if (flip) q.reverse(); [0, 1, 2, 0, 2, 3].slice(0, q.length === 3 ? 3 : 6).forEach((i) => out.push(q[i])); };
ax.forEach((n0, a) => S.forEach((d) => {
const n = n0.map((x) => x * d + 0), u = ax[(a + 1) % 3], w = ax[(a + 2) % 3], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((c) => P([0, 1, 2].map((i) => n[i] + u[i] * c[0] + w[i] * c[1]), n));
q.forEach((p) => { const k = p.slice(0, 3).join(); (corner[k] = corner[k] || {})[a] = p; });
quad(q, d < 0);
}));
for (let a = 0; a < 3; a++) S.forEach((i) => S.forEach((j) => { const b = (a + 1) % 3, c = (a + 2) % 3, at = (t) => { const s = [0, 0, 0]; s[a] = t; s[b] = i; s[c] = j; return corner[s.join()]; }; quad([at(-1)[b], at(1)[b], at(1)[c], at(-1)[c]], i * j < 0); }));
S.forEach((x) => S.forEach((y) => S.forEach((z) => { const k = corner[[x, y, z].join()]; quad([k[0], k[1], k[2]], x * y * z < 0); })));
return weld(out);
}
function cubeShape() {
const out = []; [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((n0, a) => [1, -1].forEach((d) => { const n = n0.map((x) => x * d + 0), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((c) => { const p = n.slice(); p[(a + 1) % 3] = c[0]; p[(a + 2) % 3] = c[1]; return [...p, 0, 0, 0, ...n]; }); if (d < 0) q.reverse(); [0, 1, 2, 0, 2, 3].forEach((i) => out.push(q[i])); }));
return weld(out);
}
function roundShape(n, closed) {
const out = [], ring = (i) => [cos(i % n / n * TAU), sin(i % n / n * TAU)], p = (c, y, by, top) => [c[0], y, c[1], top ? -c[0] : 0, by, top ? -c[1] : 0, ...(top ? [0, y, 0] : [c[0], 0, c[1]])];
for (let i = 0; i < n; i++) {
const a = ring(i), b = ring(i + 1), lo = closed ? 1 : 0;
out.push(p(a, -1, lo), p(a, 1, -1), p(b, 1, -1), p(a, -1, lo), p(b, 1, -1), p(b, -1, lo));
(closed ? [1, -1] : [1]).forEach((y) => { const l = [p(a, y, -y), p(a, y, 0, 1), p(b, y, 0, 1), p(a, y, -y), p(b, y, 0, 1), p(b, y, -y), p(a, y, 0, 1), [0, y, 0, 0, 0, 0, 0, y, 0], p(b, y, 0, 1)]; out.push(...(y < 0 ? l.reverse() : l)); });
}
return weld(out);
}
function ballShape(n, m, part) {
const out = [], p = (i, j) => { const a = i % n / n * TAU, b = j / m * PI * (part || 1), s = [cos(a) * sin(b), cos(b), sin(a) * sin(b)].map((v) => round(v * 1e5) / 1e5 + 0); return [...s, 0, 0, 0, ...s]; };
for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (j) out.push(p(i, j), p(i + 1, j), p(i, j + 1)); if (j < m - 1 || part) out.push(p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)); }
return weld(out);
}
function reach(p, x, y, z) {
const w = p.w, h = p.h, ax = x - p.a[0], ay = (y - p.a[1]) / h, az = (z - p.a[2]) / w, bx = p.b[0] - p.a[0], by = (p.b[1] - p.a[1]) / h, bz = (p.b[2] - p.a[2]) / w, l = bx * bx + by * by + bz * bz, t = l ? clamp((ax * bx + ay * by + az * bz) / l, 0, 1) : 0;
const r = mix(p.ra, p.rb, t), qy = ay - by * t;
p.u = qy / r; p.t = t;
let d = p.box ? max(abs(ax) - p.box[0], abs(y - p.a[1]) - p.box[1], abs(z - p.a[2]) - p.box[2]) : hypot(ax - bx * t, qy, az - bz * t) - r;
if (p.lo != null) d = max(d, p.lo - y);
if (p.hi != null) d = max(d, y - p.hi);
return p.shape && !p.shape(x, y, z) ? 1 : d;
}
function field(list, x, y, z) {
let d = 99, best = 99, who = null, cut = -99;
for (const p of list) {
const e = reach(p, x, y, z);
if (p.not) { cut = max(cut, -e); continue; }
if (e < best) { best = e; who = p; field.u = p.u; field.t = p.t; }
const k = p.soft == null ? 1.1 : p.soft, m = clamp(.5 + .5 * (d - e) / k, 0, 1);
d = d > 90 ? e : mix(d, e, m) - k * m * (1 - m);
}
field.who = who;
return max(d, cut);
}
function* sculpt(def) {
const names = Object.keys(def.bones), id = {}, colours = [null], out = { boxes: [], studs: [], names, id };
names.forEach((n, i) => { id[n] = i; });
const flesh = names.map(() => []);
def.flesh.forEach(([bone, a, b, ra, rb, o]) => { flesh[id[bone]].push(Object.assign({ a, b: b || a, ra: ra || 0, rb: rb == null ? ra || 0 : rb, w: 1, h: 1, c: 'grey' }, o)); });
const code = (c) => { let i = colours.indexOf(c); if (i < 0) { i = colours.length; colours.push(c); } return i; };
const grids = [], all = new Set(), key = (x, y, z) => (x + 256) * 262144 + (y + 256) * 512 + z + 256;
for (let bone = 0; bone < flesh.length; bone++) {
const list = flesh[bone];
if (!list.length) continue;
yield;
const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
list.forEach((p) => { if (!p.not) [p.a, p.b].forEach((c, i) => { const r = i ? p.rb : p.ra, e = p.box || [r, r * p.h, r * p.w]; for (let j = 0; j < 3; j++) { lo[j] = min(lo[j], c[j] - e[j]); hi[j] = max(hi[j], c[j] + e[j]); } }); });
const x0 = floor(lo[0]) - 1, y0 = (floor(lo[1] / H) - 1) * 3, z0 = floor(lo[2]) - 1, nx = ceil(hi[0]) + 1 - x0, ny = ceil(hi[1] / LAY / 3 + 1) * 3 - y0, nz = ceil(hi[2]) + 1 - z0, g = new Uint8Array(nx * ny * nz);
for (let k = 0; k < ny; k++) { if (k % 6 === 5) yield; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
const x = x0 + i + .5, y = (y0 + k + .5) * LAY, z = z0 + j + .5;
if (field(list, x, y, z) >= 0) continue;
const p = field.who, c = typeof p.c === 'function' ? p.c(x, y, z, field.u, field.t) : p.c;
g[(k * nx + i) * nz + j] = code(p.bald ? c + '!' : c);
all.add(key(x0 + i, floor((y0 + k) / 3), z0 + j));
} }
grids.push({ bone, g, x0, y0, z0, nx, ny, nz });
}
const rays = [];
for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) rays.push([x, y, z]);
const open = (x, y, z) => { let n = 0; for (const r of rays) { let free = 1; for (let s = 1; s < 7; s++) if (all.has(key(x + r[0] * s, y + r[1] * s, z + r[2] * s))) { free = (s - 1) / 7; break; } n += free; } return clamp(.34 + n / 26 * 1.36, 0, 1); };
for (const { bone, g, x0, y0, z0, nx, ny, nz } of grids) {
yield;
const at = (i, k, j) => i < 0 || k < 0 || j < 0 || i >= nx || k >= ny || j >= nz ? 0 : g[(k * nx + i) * nz + j], pivot = def.bones[names[bone]];
const bare = (i, k, j) => !(at(i - 1, k, j) && at(i + 1, k, j) && at(i, k - 1, j) && at(i, k + 1, j) && at(i, k, j - 1) && at(i, k, j + 1));
const sunk = (i, k, j) => flesh.some((l, b) => b !== bone && l.length && !l[0].thin && field(l, x0 + i + .5, (y0 + k + .5) * LAY, z0 + j + .5) < -2.2);
const lay = (map, along, y, high, layer) => {
const done = new Uint8Array(nx * nz), n = along ? nx : nz, m = along ? nz : nx, get = (a, b) => { const c = along ? a * nz + b : b * nz + a; return done[c] ? 0 : map[c]; };
for (let b = 0; b < m; b++) for (let a = 0; a < n; a++) {
const c = get(a, b);
if (!c) continue;
const most = [2, 4, 3, 4, 2, 4][(a * 7 + b * 13 + layer * 5) % 6];
let l = 1, w = 1;
while (l < most && a + l < n && get(a + l, b) === c) l++;
if (b + 1 < m) { w = 2; for (let i = 0; i < l; i++) if (get(a + i, b + 1) !== c) { w = 1; break; } }
let light = 0;
for (let i = 0; i < l; i++) for (let j = 0; j < w; j++) { const X = along ? a + i : b + j, Z = along ? b + j : a + i; done[X * nz + Z] = 1; light += open(x0 + X, floor(layer / 3), z0 + Z); }
const X = along ? a : b, Z = along ? b : a, sx = along ? l : w, sz = along ? w : l;
out.boxes.push([bone, x0 + X + sx / 2 - pivot[1], y - pivot[2], z0 + Z + sz / 2 - pivot[3], sx / 2 - .012, high / 2 - .008, sz / 2 - .012, colours[c].replace('!', ''), light / l / w, rnd()]);
}
};
for (let k = 0; k < ny; k += 3) {
if (k % 12 === 9) yield;
const brick = new Uint8Array(nx * nz), plates = [0, 1, 2].map(() => new Uint8Array(nx * nz)), layer = y0 + k;
for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
const c = [0, 1, 2].map((s) => at(i, k + s, j)), b = [0, 1, 2].map((s) => c[s] && bare(i, k + s, j));
if (!b[0] && !b[1] && !b[2]) continue;
if (sunk(i, k + 1, j)) continue;
if (c[0] && c[0] === c[1] && c[1] === c[2]) brick[i * nz + j] = c[0]; else c.forEach((v, s) => { if (b[s]) plates[s][i * nz + j] = v; });
c.forEach((v, s) => { if (v && !at(i, k + s + 1, j) && !colours[v].endsWith('!')) out.studs.push([bone, x0 + i + .5 - pivot[1], (layer + s + 1) * LAY + .1 - pivot[2], z0 + j + .5 - pivot[3], colours[v], open(x0 + i, floor((layer + s) / 3), z0 + j)]); });
}
lay(brick, (layer / 3) % 2 === 0, (layer + 1.5) * LAY, H, layer);
plates.forEach((p, s) => lay(p, (layer + s) % 2 === 0, (layer + s + .5) * LAY, LAY, layer + s));
}
}
return out;
}
const VERT = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec3 s; layout(location=1) in vec3 b; layout(location=2) in vec3 n;   // corner, way inwards, normal
  layout(location=3) in vec3 c; layout(location=4) in vec3 h; layout(location=5) in vec4 q; layout(location=6) in vec4 k; layout(location=7) in vec4 e;   // middle, half size, turn, colour and glow, [bone, spin, taper, openness]
  uniform mat4 V, L; uniform highp sampler2D B; uniform float grow, sink, fine; out vec3 P, N, S; out vec4 K; out float A;
  vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
  void main() {
    ivec2 t = ivec2(int(e.x) % 32 * 3, int(e.x) / 32);
    vec4 p = texelFetch(B, t, 0), r = texelFetch(B, t + ivec2(1, 0), 0), x = texelFetch(B, t + ivec2(2, 0), 0);
    vec3 u = s, w, g = normalize(n / h);
    u.xz *= mix(1., e.z, s.y * .5 + .5);
    w = u * h + b * min(.07, min(h.x, min(h.y, h.z)) * .45) * fine; w.y -= sink * .21;     // (from afar edges are sharp and studs lie level: both come out as one gets nearer)
    if (e.y != 0.) { float a = x.x * e.y; mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a)); w.xz = R * w.xz; g.xz = R * g.xz; }
    P = p.xyz + turn(r, (c + turn(q, w)) * p.w); N = turn(r, turn(q, g)); K = vec4(k.rgb, k.a * x.y); A = e.w;
    if (grow < 1.) { float o = fract(sin(dot(c.xz + e.x, vec2(12.9898, 78.233))) * 43758.5453) * .26 + clamp((p.xyz + turn(r, c * p.w)).y / 40., 0., 1.) * .62, f = 1. - clamp((grow - o) * 9., 0., 1.); P.y += f * f * 26.; if (f == 1.) P = vec3(0., -900., 0.); }   // (at the very beginning it is being built)
    S = (L * vec4(P, 1.)).xyz * .5 + .5; gl_Position = V * vec4(P, 1.);
  }`;
const LIGHT = `
  uniform vec3 eye, sun, key, sky, low, bg; uniform vec4 pool, mist; uniform float soft; uniform sampler2DShadow M;
  float shaded(vec3 p, float d) { if (p.z >= 1. || p.x < 0. || p.y < 0. || p.x > 1. || p.y > 1.) return 1.; float a = 0.; p.z -= .0007 + .0016 * (1. - d); for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) a += texture(M, p + vec3(vec2(x, y) * soft, 0.)); vec2 e = min(p.xy, 1. - p.xy); return mix(1., a / 9., smoothstep(0., .11, min(e.x, e.y))); }     // (towards the rim of the sun's picture shadows end softly)
  float fog(vec3 P) { return smoothstep(mist.x, mist.y, distance(P.xz, pool.xy)); }`;
const FRAG = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 P, N, S; in vec4 K; in float A; out vec4 o;` + LIGHT + `
  void main() {
    vec3 n = normalize(N), v = normalize(eye - P), r = normalize(sun + v);
    float d = max(dot(n, sun), 0.), l = d > 0. ? shaded(S, d) : 0., near = clamp(P.y * .16 + .55, .55, 1.);
    vec3 c = K.rgb * (mix(low, sky, n.y * .5 + .5) * A * mix(near, 1., n.y * .5 + .5) + key * d * l + max(K.a, 0.));
    c += key * (pow(max(dot(n, r), 0.), 60.) * .28 * l + pow(1. - max(dot(n, v), 0.), 4.) * .07 * A) * (K.a > .5 ? 0. : 1.);
    float a = 1., f = pow(1. - max(dot(n, v), 0.), 2.6);
    if (K.a < 0.) { float e = dot(n, v), g = smoothstep(.36, .42, e) * smoothstep(.62, .56, e) * smoothstep(.76, .82, dot(normalize(n - v * e), normalize(vec3(0., 1., 0.) - v * v.y - cross(v, vec3(0., 1., 0.)) * .8))); c = mix(c, vec3(1.), g); a = min(1., f * .55 + g * .85 - K.a); }     // glass: clear in the middle, bright at the rim, a window's light on its shoulder
    vec2 q = P.xz - pool.xy, z = normalize(eye.xz - pool.xy); q -= z * max(dot(q, z), 0.);     // (haze lies behind the giant and beside it, never between it and the eye)
    c = mix(c, bg, max(smoothstep(mist.x, mist.y, length(q)) * .96, mist.z));
    o = vec4(pow(c, vec3(1. / 2.2)) * a, a);
  }`;
const LAND = `#version 300 es
  layout(location=0) in vec2 s; uniform mat4 V; uniform vec4 pool; out vec3 P;
  void main() { P = vec3(pool.x + s.x * 420., .2, pool.y + s.y * 420.); gl_Position = V * vec4(P, 1.); }`;
const FLOOR = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 P; out vec4 o; uniform mat4 L; uniform vec2 run; uniform vec4 area; uniform sampler2D O; uniform vec3 base; uniform float beam;` + LIGHT + `
  float stud(vec2 e, vec2 g, out vec2 mid) {                 // where the way e + g t first meets a stud's side
    float best = 2.; mid = vec2(0.);
    for (int i = 0; i < 4; i++) {
      vec2 c = floor(e + g * float(i) / 3.) + .5, q = e - c; float a = dot(g, g) + 1e-9, b = dot(q, g), D = b * b - a * (dot(q, q) - .09);
      if (D > 0.) { float t = (-b - sqrt(D)) / a; if (t > 0. && t < 1. && t < best) { best = t; mid = c; } }
    }
    return best;
  }
  void main() {
    vec3 d = P - eye; vec2 e = P.xz + run, g = d.xz / -d.y * .2, c0 = floor(e) + .5, mid; float far = smoothstep(.16, .62, max(length(dFdx(e)), length(dFdy(e)))), t = 1., y = 0., self = 1.; vec3 n = vec3(0., 1., 0.);
    float r0 = distance(e, c0);
    if (far > .99) t = 0.;
    else if (r0 < .3) { t = 0.; y = .2; n = normalize(vec3((e - c0) * smoothstep(.24, .3, r0) * 2.4, 1.).xzy); }
    else { float b = stud(e, g, mid); if (b < 1.) { t = b; y = .2 * (1. - b); n = vec3((e + g * b - mid) / .3, 0.).xzy; } }
    vec2 h = e + g * t;
    if (y == 0. && far < .99) { vec2 m; self = stud(h, sun.xz / sun.y * .2, m) < 1. ? 0. : 1.; }
    vec3 X = vec3(P.x + g.x * t, y, P.z + g.y * t), up = vec3(0., 1., 0.), v = normalize(eye - X); vec4 s = L * vec4(X, 1.);
    float dn = max(dot(n, sun), 0.), l = shaded(s.xyz * .5 + .5, dn), w = exp(-dot((P.xz - pool.xy) * vec2(1., 1.35), (P.xz - pool.xy) * vec2(1., 1.35)) * pool.z);
    vec2 at = (X.xz - area.xy) / area.zw, rim = min(at, 1. - at); float close = texture(O, at).r * smoothstep(0., .08, min(rim.x, rim.y));
    vec3 a = mix(low, sky, n.y * .5 + .5) * (y == 0. ? .82 + .18 * smoothstep(.3, .52, distance(h, floor(h) + .5)) : 1.) + key * dn * l * self, b = sky + key * sun.y * l;
    vec3 c = base * mix(a, b * .97, far) * (1. - .78 * close) * (1. + pool.w * w) + beam * w * key * pow(max(dot(n, normalize(sun + v)), 0.), 50.) * .05 * l * self * (1. - far);
    float s1 = 1. - fog(P);                                    // far away it ends, and there is the plate of the page
    o = vec4(pow(c, vec3(1. / 2.2)) * s1, s1);
  }`;
const DEEP = '#version 300 es\n  precision mediump float; void main() {}';
const NEAR = '#version 300 es\n  precision highp float; in vec3 P, N, S; in vec4 K; in float A; out vec4 o; void main() { o = vec4(K.a < 0. ? 0. : exp(-max(P.y, 0.) * .3)); }';
const WHOLE = '#version 300 es\n  layout(location=0) in vec2 s; out vec2 T; void main() { T = s * .5 + .5; gl_Position = vec4(s, 0., 1.); }';
const BLUR = '#version 300 es\n  precision highp float; in vec2 T; out vec4 o; uniform sampler2D O; uniform vec2 d; void main() { float a = 0.; for (int i = -5; i < 6; i++) a += texture(O, T + d * float(i)).r * (6. - abs(float(i))); o = vec4(a / 36.); }';
function program(gl, v, f) {
const p = gl.createProgram(), u = {};
[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach((x) => { const s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); });
gl.linkProgram(p);
if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'program');
for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
return { p, u };
}
const SIZE = 18;
class Pile {
constructor(gl, shape, live, plain) { this.gl = gl; this.live = live; this.n = 0; this.data = new Float32Array(256 * SIZE); this.buf = gl.createBuffer(); this.big = 0; this.fine = this.dress(shape); this.plain = plain ? this.dress(plain) : this.fine; }
dress(shape) {
const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, shape.v, gl.STATIC_DRAW);
for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); }
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, shape.at, gl.STATIC_DRAW);
gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
[3, 3, 4, 4, 4].reduce((at, k, j) => { gl.enableVertexAttribArray(3 + j); gl.vertexAttribPointer(3 + j, k, gl.FLOAT, false, SIZE * 4, at * 4); gl.vertexAttribDivisor(3 + j, 1); return at + k; }, 0);
gl.bindVertexArray(null); return { vao, count: shape.at.length };
}
put(bone, x, y, z, a, b, c, q, col, glow, spun, taper, open) {
if ((this.n + 1) * SIZE > this.data.length) { const d = new Float32Array(this.data.length * 2); d.set(this.data); this.data = d; }
const d = this.data; let o = this.n++ * SIZE;
d[o++] = x; d[o++] = y; d[o++] = z; d[o++] = a; d[o++] = b; d[o++] = c; d[o++] = q[0]; d[o++] = q[1]; d[o++] = q[2]; d[o++] = q[3]; d[o++] = col[0]; d[o++] = col[1]; d[o++] = col[2]; d[o++] = glow || 0; d[o++] = bone; d[o++] = spun || 0; d[o++] = taper == null ? 1 : taper; d[o] = open == null ? 1 : open;
}
send() {
const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
if (this.big < this.data.length) { gl.bufferData(gl.ARRAY_BUFFER, this.data, this.live ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); this.big = this.data.length; } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, this.n * SIZE);
}
draw(plain) { if (this.n) { const gl = this.gl, s = plain ? this.plain : this.fine; gl.bindVertexArray(s.vao); gl.drawElementsInstanced(gl.TRIANGLES, s.count, gl.UNSIGNED_SHORT, 0, this.n); } }
}
const sides = (f) => [1, -1].reduce((all, s) => all.concat(f(s, s > 0 ? 'L' : 'R')), []), join = (l) => Object.assign({}, ...l), chain = (name, up, list) => join(list.map((p, i) => ({ [name + (i + 1)]: [i ? name + i : up, ...p] })));
const DOWN = spin(1, 0, 0, PI), FORE = spin(0, 0, 1, -PI / 2), SIDE = spin(1, 0, 0, PI / 2);
const eyes = (list, lid) => list.reduce((all, [bone, s, x, y, z, r]) => all.concat([[bone, 2, x, y, z, r, r, r, 'yellow', .55], [bone, 2, x + r * .34, y + r * .04, z + s * r * .62, r * .5, r * .56, r * .5, 'ink'], ['lid' + bone + (s > 0 ? 'L' : 'R'), 2, x, y, z, r * 1.16, r * 1.16, r * 1.16, lid]]), []);
const lids = (list) => join(list.map(([bone, s, x, y, z]) => ({ ['lid' + bone + (s > 0 ? 'L' : 'R')]: [bone, x, y, z] })));
const horn = (bone, from, to, r, n, c) => { const d = sub(to, from), l = size3(d) / n, u = unit(d), q = arc([0, 1, 0], u); return Array.from({ length: n }, (_, i) => { const a = 1 - i / n, b = 1 - (i + 1) / n; return [bone, 1, ...add(from, u, l * (i + .5)), r * a, l / 2, r * a, c, 0, q, 0, max(.06, b / a)]; }); };
const REX = (() => {
const E = [['head', 1, 21.6, 28, 2.7, .95], ['head', -1, 21.6, 28, -2.7, .95]];
const skin = (x, y, z, u) => x > 7.9 && x < 9.1 ? 'orange' : u < -.52 ? 'cream' : u > .02 && sin(x * .92 + abs(z) * .42) > .42 ? 'moss' : 'lime';
return {
bones: join([{ hips: [null, 0, 17.4, 0], chest: ['hips', 4.5, 17.6, 0], neck: ['chest', 12.2, 20, 0], nape: ['neck', 15.4, 23.2, 0], head: ['nape', 17.8, 25.4, 0], jaw: ['head', 18.6, 24.4, 0] },
chain('tail', 'hips', [[-5.6, 17.4, 0], [-12, 17, 0], [-18.4, 16.5, 0], [-24.6, 16, 0], [-30.2, 15.7, 0]]), lids(E),
...sides((s, n) => [{ ['thigh' + n]: ['hips', .4, 16, 4 * s], ['shin' + n]: ['thigh' + n, 4.6, 9.6, 4.6 * s], ['heel' + n]: ['shin' + n, -1.5, 4.9, 4.7 * s], ['toe' + n]: ['heel' + n, 1, .9, 4.7 * s], ['arm' + n]: ['chest', 12, 15.2, 3.4 * s], ['hand' + n]: ['arm' + n, 13.8, 12.8, 3.9 * s] }])]),
flesh: [
['hips', [-5, 17.2, 0], [2, 17.6, 0], 4.5, 5.5, { w: .86, c: skin }], ['chest', [3, 17.5, 0], [11, 18.8, 0], 5.6, 4.7, { w: .88, c: skin }], ['chest', [3, 15.4, 0], [9.4, 16.4, 0], 4.2, 3.5, { w: .9, c: (x) => x > 7.9 && x < 9.1 ? 'orange' : 'cream' }],
['neck', [10.6, 19.4, 0], [15, 22.8, 0], 4.3, 3.5, { w: .84, c: skin }], ['nape', [14.6, 22.4, 0], [18, 25.6, 0], 3.6, 3.2, { w: .9, c: skin }],
['head', [18.2, 26.4, 0], [21.6, 26.9, 0], 3.5, 3.3, { w: .98, c: skin, lo: 24.4 }], ['head', [21.5, 26, 0], [29.2, 25.6, 0], 3, 2.3, { w: .9, c: (x, y, z, u) => x > 26 && x < 27.1 ? 'orange' : u > .5 && x < 27 ? 'moss' : 'lime', lo: 24.4 }], ['head', [20.4, 29.3, 1.9], [22.8, 29.5, 1.9], 1, .7, { c: 'moss' }], ['head', [20.4, 29.3, -1.9], [22.8, 29.5, -1.9], 1, .7, { c: 'moss' }],
['jaw', [18.6, 23.6, 0], [28, 23, 0], 1.7, 1.35, { w: 1.38, h: .95, c: (x, y, z, u) => u > .1 ? 'lime' : 'cream', hi: 24 }],
['tail1', [-5.4, 17.4, 0], [-12, 17, 0], 4.3, 3.4, { w: .86, c: skin }], ['tail2', [-11.6, 17, 0], [-18.4, 16.5, 0], 3.5, 2.6, { w: .88, c: skin }], ['tail3', [-18, 16.5, 0], [-24.6, 16, 0], 2.7, 1.9, { w: .9, c: skin }], ['tail4', [-24.2, 16, 0], [-30.2, 15.7, 0], 2, 1.25, { c: skin }], ['tail5', [-30, 15.7, 0], [-36.4, 15.5, 0], 1.3, .62, { c: skin }],
...sides((s, n) => [['thigh' + n, [.4, 15.6, 4 * s], [4.4, 10, 4.6 * s], 4.4, 2.5, { w: .66, c: (x, y, z, u, t) => t < .7 && sin(x * .92 + y * .7) > .5 ? 'moss' : 'lime' }], ['shin' + n, [4.4, 9.6, 4.6 * s], [-1.2, 5, 4.7 * s], 2.4, 1.35, { w: .85, c: 'lime' }], ['heel' + n, [-1.5, 4.9, 4.7 * s], [.8, 1.5, 4.7 * s], 1.4, 1.25, { c: 'lime' }],
...[-1, 0, 1].map((k) => ['toe' + n, [.6, .9, 4.7 * s + k * .5], [4.4, .75, 4.7 * s + k * 1.7], 1, .7, { c: 'moss' }]), ['arm' + n, [12, 15, 3.4 * s], [13.7, 13, 3.9 * s], 1.35, .85, { c: 'lime' }], ['hand' + n, [13.8, 12.8, 3.9 * s], [15.8, 12.2, 3.9 * s], .8, .55, { c: 'lime' }]])],
parts: [...eyes(E, 'moss'),
...sides((s, n) => [...[0, 1, 2, 3, 4, 5, 6].map((i) => { const l = [.62, .8, .55, .85, .6, .72, .5][i]; return ['head', 1, 22.2 + i * 1.18, 24.4 - l, s * (2.55 - i * .1), .3, l, .3, 'white', 0, DOWN, 0, .12]; }), ...[0, 1, 2, 3, 4].map((i) => ['jaw', 1, 23 + i * 1.2, 24.4, s * (2.05 - i * .1), .26, .5, .26, 'white', 0, UP, 0, .12]),
['head', 0, 31.2, 26.8, .8 * s, .28, .2, .3, 'ink'], ...[-1, 0, 1].map((k) => ['toe' + n, 1, 5.5, .5, 4.7 * s + k * 1.95, .42, .8, .42, 'white', 0, FORE, 0, .15]), ...[-.4, .4].map((k) => ['hand' + n, 1, 16.6, 11.9, 3.9 * s + k, .24, .5, .24, 'white', 0, FORE, 0, .15])]),
...[-.8, .8].map((z) => ['head', 1, 30.6, 24, z, .28, .5, .28, 'white', 0, DOWN, 0, .12]), ['jaw', 0, 24.4, 24.1, 0, 3.6, .22, 1.25, 'magenta'], ['head', 0, 24, 24.42, 0, 5, .16, 2, 'wine']]
};
})();
const DRAGON = (() => {
const N = [['A', 4.4], ['B', 0], ['C', -4.4]], E = N.reduce((l, [n, z]) => l.concat([['head' + n, 1, 21.4, 36.1, z + 1.75, .72], ['head' + n, -1, 21.4, 36.1, z - 1.75, .72]]), []);
const skin = (x, y, z, u) => x > 2 && x < 3.1 ? 'orange' : u < -.5 ? 'yellow' : u > .1 && sin(x * .8) * cos(z * 1.1) > .35 ? 'plum' : 'purple', throat = (x, y) => y > 27.5 && y < 28.8 ? 'orange' : sin(y * 1.4) > .2 ? 'purple' : 'plum';
const web = (x, y, z) => abs(z) % 6 < 1 ? 'plum' : 'magenta';
return {
bones: join([{ hips: [null, -8, 13.4, 0], chest: ['hips', 0, 14.2, 0] }, lids(E), chain('tail', 'hips', [[-13, 13, 0], [-19.4, 12.2, 0], [-25.6, 11.2, 0], [-31.4, 10.4, 0], [-36.8, 9.8, 0], [-41.8, 9.4, 0]]),
...N.map(([n, z]) => join([chain('neck' + n, 'chest', [[7.6, 17.4, z], [11.6, 21.2, z], [13.8, 25.8, z], [14.8, 30.6, z]]), { ['head' + n]: ['neck' + n + 4, 16.6, 34.4, z], ['jaw' + n]: ['head' + n, 18.2, 34, z] }])),
...sides((s, n) => [{ ['thigh' + n]: ['hips', -9, 12.2, 4.6 * s], ['shin' + n]: ['thigh' + n, -5.4, 7, 5.6 * s], ['heel' + n]: ['shin' + n, -10, 3.2, 5.6 * s], ['toe' + n]: ['heel' + n, -8.6, .9, 5.6 * s], ['arm' + n]: ['chest', 4, 12.4, 4.6 * s], ['fore' + n]: ['arm' + n, 1.6, 6.8, 5.6 * s], ['wrist' + n]: ['fore' + n, 4.4, 2.2, 5.6 * s], ['hand' + n]: ['wrist' + n, 5.4, .9, 5.6 * s],
['wing' + n + 1]: ['chest', 2.4, 18.8, 4 * s], ['wing' + n + 2]: ['wing' + n + 1, 3.4, 18.8, 16 * s], ['wing' + n + 3]: ['wing' + n + 2, 2.4, 18.8, 28 * s] }])]),
flesh: [
['hips', [-11, 13.2, 0], [-4, 13.8, 0], 4.8, 5.4, { w: .96, c: skin }], ['chest', [-3.4, 13.8, 0], [5.4, 15.6, 0], 5.6, 5.2, { w: 1.05, c: skin }],
...N.reduce((l, [n, z]) => l.concat([['neck' + n + 1, [6.6, 16.4, z * .8], [11.6, 21.2, z], 3, 2.2, { c: throat }], ['neck' + n + 2, [11.4, 20.8, z], [13.8, 25.8, z], 2.3, 1.95, { c: throat }], ['neck' + n + 3, [13.6, 25.6, z], [14.8, 30.6, z], 2, 1.8, { c: throat }], ['neck' + n + 4, [14.7, 30.4, z], [16.6, 34.4, z], 1.85, 1.75, { c: throat }],
['head' + n, [16.8, 35, z], [20.4, 35.2, z], 2.25, 2, { c: 'purple', lo: 34 }], ['head' + n, [20.4, 34.7, z], [25, 34.4, z], 1.8, 1.3, { w: 1.05, c: (x, y, zz, u) => u > .5 ? 'plum' : 'purple', lo: 34 }], ['head' + n, [25.2, 35.7, z], null, .8, .8, { w: 1.3, c: 'plum' }], ['jaw' + n, [18, 33.4, z], [24.4, 33.2, z], 1.15, .95, { w: 1.45, c: 'yellow', hi: 33.6 }]]), []),
['tail1', [-12.6, 13, 0], [-19.4, 12.2, 0], 4.5, 3.6, { c: skin }], ['tail2', [-19, 12.2, 0], [-25.6, 11.2, 0], 3.7, 2.9, { c: skin }], ['tail3', [-25.2, 11.2, 0], [-31.4, 10.4, 0], 3, 2.3, { c: skin }], ['tail4', [-31, 10.4, 0], [-36.8, 9.8, 0], 2.4, 1.7, { c: skin }], ['tail5', [-36.4, 9.8, 0], [-41.8, 9.4, 0], 1.8, 1.2, { c: skin }], ['tail6', [-41.4, 9.4, 0], [-46, 9.2, 0], 1.2, .7, { c: 'purple' }], ['tail6', [-45.5, 9.2, 0], [-49.4, 9.2, 0], 1, .25, { w: 2.6, h: .5, c: 'magenta' }],
...sides((s, n) => [['thigh' + n, [-9, 12, 4.6 * s], [-5.6, 7.4, 5.6 * s], 3.9, 2.2, { w: .75, c: 'purple' }], ['shin' + n, [-5.4, 7, 5.6 * s], [-10, 3.4, 5.6 * s], 2.1, 1.3, { c: 'purple' }], ['heel' + n, [-10, 3.2, 5.6 * s], [-8.8, 1.4, 5.6 * s], 1.3, 1.2, { c: 'purple' }], ...[-1, 0, 1].map((k) => ['toe' + n, [-9, .8, 5.6 * s + k * .5], [-5.6, .7, 5.6 * s + k * 1.5], .95, .65, { c: 'plum' }]),
['arm' + n, [4, 12.2, 4.6 * s], [1.8, 7, 5.6 * s], 3.2, 1.9, { w: .8, c: 'purple' }], ['fore' + n, [1.6, 6.8, 5.6 * s], [4.3, 2.4, 5.6 * s], 1.9, 1.25, { c: 'purple' }], ...[-1, 0, 1].map((k) => ['hand' + n, [5, .8, 5.6 * s + k * .5], [8.2, .7, 5.6 * s + k * 1.4], .95, .6, { c: 'plum' }]),
['wing' + n + 1, [2.4, 18.8, 4 * s], [3.4, 18.8, 16 * s], 1.35, 1, { c: 'purple', thin: 1 }], ['wing' + n + 2, [3.4, 18.8, 16 * s], [2.4, 18.8, 28 * s], 1, .8, { c: 'purple', thin: 1 }], ['wing' + n + 3, [2.4, 18.8, 28 * s], [-3.6, 18.8, 39 * s], .8, .5, { c: 'purple', thin: 1 }],
...[0, 1, 2].map((k) => ['wing' + n + (k + 1), [-4 - k * .8, 18.8, (10 + k * 12) * s], null, 0, 0, { box: [8, .2, 6], thin: 1, bald: 1, c: web, soft: .01, shape: (x, y, z) => { const a = abs(z) - 4, e = a / 35, tail = -13 + 2.6 * abs(sin(a / 6 * PI / 2 + PI / 2)) * 1.2 + 9.4 * e * e * e, front = 3.4 - (a > 24 ? (a - 24) * .55 : 0); return x < front && x > tail; } }])])],
parts: [...eyes(E, 'plum'), ...N.reduce((l, [n, z]) => l.concat(horn('head' + n, [18, 37, z + 1.1], [13.4, 40, z + 2], .62, 3, 'white'), horn('head' + n, [18, 37, z - 1.1], [13.4, 40, z - 2], .62, 3, 'white'), [1, -1].reduce((m, s) => m.concat([0, 1, 2, 3].map((i) => ['head' + n, 1, 21.4 + i * 1.2, 33.6, z + s * (1.55 - i * .08), .22, .42, .22, 'white', 0, DOWN, 0, .12]), [['head' + n, 0, 26.1, 35.6, z + s * .55, .2, .18, .22, 'ink']]), []), [['jaw' + n, 0, 21.8, 33.7, z, 2.4, .14, .7, 'orange', .3]]), []),
...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const x = 3 - i * 5, b = x > -3 ? 'chest' : x > -12 ? 'hips' : 'tail' + min(6, 1 + floor((-12 - x) / 6.2)), y = x > -3 ? 20.4 : x > -12 ? 18.7 - (i - 2) * .3 : [17, 15.4, 13.6, 12.2, 11, 10][min(5, floor((-12 - x) / 6.2))]; return [b, 1, x, y + .6, 0, .8, 1.3 - i * .06, .5, 'magenta', 0, spin(0, 0, 1, .5), 0, .1]; }),
...sides((s, n) => [...[-1, 0, 1].map((k) => ['toe' + n, 1, -4.7, .5, 5.6 * s + k * 1.7, .34, .7, .34, 'white', 0, FORE, 0, .15]), ...[-1, 0, 1].map((k) => ['hand' + n, 1, 9, .5, 5.6 * s + k * 1.55, .34, .7, .34, 'white', 0, FORE, 0, .15]), ...horn('wing' + n + 2, [3.6, 19, 16 * s], [6.6, 20.4, 16.6 * s], .55, 2, 'white')])]
};
})();
const APE = (() => {
const E = [['head', 1, 8.75, 28.3, 1.3, .64], ['head', -1, 8.75, 28.3, -1.3, .64]];
const fur = (x, y, z, u) => abs(z) < 7 && (y > 12.6 && y < 13.9 || y > 23.3 && y < 24.5) ? 'orange' : x < -1.5 && y > 11 && y < 24.5 ? 'grey' : sin(x * 1.3 + z * .8) + sin(y * 1.1 - z) > 1.25 ? 'bark' : 'cocoa';
return {
bones: join([{ hips: [null, -1, 9, 0], chest: ['hips', -.4, 13.4, 0], head: ['chest', 4, 25.6, 0], jaw: ['head', 6.4, 25.8, 0] }, lids(E),
...sides((s, n) => [{ ['arm' + n]: ['chest', .8, 22.4, 7.4 * s], ['fore' + n]: ['arm' + n, 1.6, 13.4, 10.4 * s], ['hand' + n]: ['fore' + n, 5.2, 5.2, 9.8 * s], ['thigh' + n]: ['hips', -1, 8.6, 3.8 * s], ['shin' + n]: ['thigh' + n, 4.6, 6.4, 6 * s], ['toe' + n]: ['shin' + n, .6, 1.4, 5.8 * s] }])]),
flesh: [
['hips', [-1.4, 9, 0], [-.6, 12.4, 0], 5.6, 5.9, { w: 1.08, c: fur }], ['chest', [-.4, 14.4, 0], [1, 21.4, 0], 6.2, 6.4, { w: 1.24, c: fur }], ['chest', [4.6, 19.4, 2.9], null, 3.3, 3.3, { h: .8, w: .95, c: 'slate' }], ['chest', [4.6, 19.4, -2.9], null, 3.3, 3.3, { h: .8, w: .95, c: 'slate' }], ['chest', [-1.4, 23.6, 0], [1.6, 25, 0], 3.8, 3.2, { w: 1.3, c: fur }],
['head', [4.4, 27.6, 0], [5.2, 29.4, 0], 3.5, 3, { c: 'cocoa' }], ['head', [2.8, 31.4, 0], [5, 32.2, 0], 1.7, 1.3, { w: .8, c: 'bark' }], ['head', [6.8, 27.4, 0], [7.4, 27.2, 0], 2.2, 2, { w: 1.1, c: 'slate', lo: 25.6 }], ['head', [8.4, 26.4, 0], null, 1.7, 1.7, { w: 1.3, c: 'slate', lo: 25.6 }], ['head', [7.4, 29.4, -1.8], [7.4, 29.4, 1.8], .95, .95, { c: 'bark' }],
['jaw', [5.8, 25, 0], [8.4, 24.8, 0], 1.5, 1.4, { w: 1.45, c: 'slate', hi: 25.6 }],
...sides((s, n) => [['arm' + n, [.8, 22, 7.4 * s], [1.6, 13.8, 10.2 * s], 3.9, 2.9, { c: (x, y, z, u) => fur(x, y, z + 9 * s, u) }], ['fore' + n, [1.6, 13.4, 10.4 * s], [5, 6, 9.8 * s], 3.2, 2.5, { c: fur }], ['hand' + n, [5.4, 4.6, 9.8 * s], [6, 3.2, 9.8 * s], 2.2, 1.9, { c: 'slate' }], ...[-1.35, -.45, .45, 1.35].map((k) => ['hand' + n, [6.4, 3, 9.8 * s + k], [7.6, 1, 9.8 * s + k], .62, .55, { c: 'slate', soft: .3 }]), ['hand' + n, [5.6, 3.8, 7.8 * s], [6.8, 2.6, 7.2 * s], .65, .55, { c: 'slate', soft: .3 }],
['thigh' + n, [-1, 8.6, 3.8 * s], [4.2, 6.8, 5.8 * s], 3.6, 2.7, { c: fur }], ['shin' + n, [4.6, 6.2, 6 * s], [.8, 2, 5.8 * s], 2.6, 1.9, { c: fur }], ['toe' + n, [.2, 1, 5.8 * s], [5, .9, 6.2 * s], 1.25, 1, { w: 1.4, c: 'slate' }], ['head', [4.8, 28, 3.3 * s], null, .8, .9, { w: .7, c: 'slate' }]])],
parts: [...eyes(E, 'slate'), ...[-.6, .6].map((z) => ['head', 0, 10.2, 27.4, z, .16, .22, .26, 'ink']), ...[-1.5, 1.5].map((z) => ['head', 1, 9.5, 25.1, z, .26, .55, .26, 'white', 0, DOWN, 0, .2]), ...[-1.2, 1.2].map((z) => ['jaw', 1, 9.2, 25.9, z, .24, .45, .24, 'white', 0, UP, 0, .2]), ['jaw', 0, 7.6, 25.62, 0, 1.4, .12, 1.3, 'magenta'], ['head', 0, 9.6, 25.5, 0, .1, .25, 1.1, 'white']]
};
})();
const TRIKE = (() => {
const E = [['head', 1, 13.8, 11.6, 2.9, .75], ['head', -1, 13.8, 11.6, -2.9, .75]], skin = (x, y, z, u) => x > 3.9 && x < 5.1 ? 'blue' : u < -.5 ? 'cream' : u > .25 && sin(x * .7 + 1) > .3 ? 'rust' : 'orange';
return {
bones: join([{ hips: [null, -8, 11, 0], chest: ['hips', -1, 10.8, 0], neck: ['chest', 6.6, 11, 0], head: ['neck', 9.6, 11, 0], jaw: ['head', 12, 7.8, 0] }, lids(E), chain('tail', 'hips', [[-13, 10.6, 0], [-18, 9.4, 0], [-23, 8.2, 0], [-27.6, 7.4, 0]]),
...sides((s, n) => [{ ['thigh' + n]: ['hips', -9, 9.6, 4 * s], ['shin' + n]: ['thigh' + n, -7, 5.2, 4.6 * s], ['toe' + n]: ['shin' + n, -8.8, 1.2, 4.6 * s], ['arm' + n]: ['chest', 3.6, 8.8, 4 * s], ['fore' + n]: ['arm' + n, 2.4, 4.8, 4.8 * s], ['hand' + n]: ['fore' + n, 3.6, 1.2, 4.8 * s] }])]),
flesh: [
['hips', [-11, 11, 0], [-5, 11.6, 0], 5.2, 6, { w: .92, c: skin }], ['chest', [-4, 11.4, 0], [4, 10.6, 0], 6.1, 5, { w: .92, c: skin }], ['neck', [4.4, 10.8, 0], [9, 11, 0], 4.3, 3.7, { w: .9, c: skin }],
['head', [10.2, 10.8, 0], [15, 9.4, 0], 3.7, 2.6, { w: .95, c: (x, y, z, u) => u > .55 ? 'rust' : 'orange', lo: 7.4 }], ['head', [15.4, 9, 0], [19, 7.8, 0], 2, 1.1, { w: .8, c: 'tan', lo: 6.2 }],
['head', [8.8, 14.4, 0], [6.6, 18.6, 0], 1, .9, { w: 7.4, h: 4.4, c: (x, y, z, u, t) => { const r = hypot(z / 7.2, (y - 15.6) / 6.6); return r > .86 ? 'white' : abs(sin(atan2(y - 13, z) * 3.5)) > .74 && r > .42 ? 'magenta' : 'yellow'; } }],
['jaw', [11.4, 7, 0], [17.4, 6.2, 0], 1.5, .8, { w: 1.2, c: (x) => x > 15.4 ? 'tan' : 'cream', hi: 7.2 }],
['tail1', [-12.6, 10.6, 0], [-18, 9.4, 0], 3.8, 2.8, { c: skin }], ['tail2', [-17.6, 9.4, 0], [-23, 8.2, 0], 2.9, 2, { c: skin }], ['tail3', [-22.6, 8.2, 0], [-27.6, 7.4, 0], 2.1, 1.3, { c: skin }], ['tail4', [-27.2, 7.4, 0], [-32, 7, 0], 1.3, .6, { c: 'orange' }],
...sides((s, n) => [['thigh' + n, [-9, 9.6, 4 * s], [-7.2, 5.6, 4.6 * s], 3.6, 2.4, { w: .8, c: 'orange' }], ['shin' + n, [-7, 5.2, 4.6 * s], [-8.6, 1.8, 4.6 * s], 2.2, 1.7, { c: 'orange' }], ['toe' + n, [-8.6, .9, 4.6 * s], [-7.2, .8, 4.6 * s], 1.7, 1.5, { c: 'rust', w: 1.1 }], ['arm' + n, [3.6, 8.8, 4 * s], [2.5, 5.2, 4.8 * s], 2.9, 2, { w: .85, c: 'orange' }], ['fore' + n, [2.4, 4.8, 4.8 * s], [3.5, 1.8, 4.8 * s], 1.9, 1.5, { c: 'orange' }], ['hand' + n, [3.6, .9, 4.8 * s], [5, .8, 4.8 * s], 1.6, 1.3, { c: 'rust', w: 1.1 }]])],
parts: [...eyes(E, 'rust'), ...sides((s) => [...horn('head', [13.6, 13.2, 2.1 * s], [22.6, 18.2, 2.9 * s], .95, 4, 'white'), ['head', 0, 18.8, 9.2, .9 * s, .2, .2, .12, 'ink']]), ...horn('head', [17.6, 9.8, 0], [19.8, 12.8, 0], .8, 2, 'white'), ...sides((s, n) => [-1, 0, 1].reduce((l, k) => l.concat([['toe' + n, 1, -5.6, .4, 4.6 * s + k * 1.1, .45, .35, .45, 'white', 0, FORE, 0, .7], ['hand' + n, 1, 6.4, .4, 4.8 * s + k, .42, .35, .42, 'white', 0, FORE, 0, .7]]), []))]
};
})();
const LONG = (() => {
const E = [['head', 1, 34.2, 46, 1.7, .62], ['head', -1, 34.2, 46, -1.7, .62]], skin = (x, y, z, u) => (x > -9 && x < -7.9 || x > 1 && x < 2.1) && y > 12 ? 'orange' : u < -.55 ? 'white' : u > -.1 && sin(x * .62 + 2) * cos(z * .7 + y * .3) > .42 ? 'blue' : 'sky';
const necks = [[11, 24.4, 0], [15, 28, 0], [18.4, 32, 0], [21.6, 36, 0], [25, 39.8, 0], [28.6, 43, 0]];
return {
bones: join([{ hips: [null, -8, 20.6, 0], chest: ['hips', 0, 21.6, 0] }, chain('neck', 'chest', necks), { head: ['neck6', 32, 45.2, 0], jaw: ['head', 33, 44.4, 0] }, lids(E), chain('tail', 'hips', [[-14, 20, 0], [-20.6, 18.6, 0], [-27, 16.8, 0], [-33.4, 15, 0], [-39.6, 13.6, 0], [-45.6, 12.6, 0], [-51, 12, 0]]),
...sides((s, n) => [{ ['thigh' + n]: ['hips', -9, 18, 5 * s], ['shin' + n]: ['thigh' + n, -7.4, 9.6, 5.8 * s], ['toe' + n]: ['shin' + n, -9, 1.6, 5.8 * s], ['arm' + n]: ['chest', 6.4, 18.8, 5 * s], ['fore' + n]: ['arm' + n, 5, 10, 5.8 * s], ['hand' + n]: ['fore' + n, 6, 1.6, 5.8 * s] }])]),
flesh: [
['hips', [-11, 20.2, 0], [-4, 21, 0], 6.4, 7.6, { w: .9, c: skin }], ['chest', [-3.4, 21, 0], [7, 22.4, 0], 7.8, 6.4, { w: .9, c: skin }],
...necks.map((p, i) => { const q = necks[i + 1] || [32, 45.2, 0], r = [4.9, 3.9, 3.2, 2.7, 2.35, 2.1][i]; return ['neck' + (i + 1), i ? p : [9, 22.8, 0], q, i ? r : 5.4, [3.9, 3.2, 2.7, 2.35, 2.1, 1.9][i], { c: skin }]; }),
['head', [32.2, 45.6, 0], [34.6, 45.8, 0], 2.1, 1.9, { c: 'sky', lo: 44.4 }], ['head', [35, 45.2, 0], [38, 44.9, 0], 1.6, 1.3, { w: 1.2, c: 'sky', lo: 44.4 }], ['head', [33.6, 47.4, 0], [35, 47.2, 0], .9, .8, { c: 'blue' }], ['jaw', [32.6, 43.9, 0], [37.4, 43.7, 0], 1.1, .9, { w: 1.35, c: 'white', hi: 44 }],
...[[5.6, 4.6], [4.7, 3.7], [3.8, 2.9], [3, 2.2], [2.3, 1.6], [1.7, 1.1], [1.1, .6]].map(([a, b], i) => { const t = [[-14, 20, 0], [-20.6, 18.6, 0], [-27, 16.8, 0], [-33.4, 15, 0], [-39.6, 13.6, 0], [-45.6, 12.6, 0], [-51, 12, 0], [-57, 11.6, 0]]; return ['tail' + (i + 1), add(t[i], [.5, 0, 0]), t[i + 1], a, b, { c: skin }]; }),
...sides((s, n) => [['thigh' + n, [-9, 18, 5 * s], [-7.5, 10, 5.8 * s], 4.4, 2.9, { w: .85, c: 'sky' }], ['shin' + n, [-7.4, 9.6, 5.8 * s], [-8.9, 2.2, 5.8 * s], 2.8, 2.2, { c: 'sky' }], ['toe' + n, [-8.8, 1.1, 5.8 * s], [-7.6, 1, 5.8 * s], 2.3, 2.1, { c: 'blue' }], ['arm' + n, [6.4, 18.8, 5 * s], [5.1, 10.4, 5.8 * s], 3.9, 2.6, { w: .85, c: 'sky' }], ['fore' + n, [5, 10, 5.8 * s], [5.9, 2.2, 5.8 * s], 2.5, 2, { c: 'sky' }], ['hand' + n, [6, 1.1, 5.8 * s], [7, 1, 5.8 * s], 2.1, 1.9, { c: 'blue' }]])],
parts: [...eyes(E, 'blue'), ...sides((s, n) => [['head', 0, 39.2, 45.8, .6 * s, .2, .2, .22, 'ink'], ...[-1, 0, 1].reduce((l, k) => l.concat([['toe' + n, 1, -5.2, .55, 5.8 * s + k * 1.4, .6, .4, .6, 'white', 0, FORE, 0, .7], ['hand' + n, 1, 9, .55, 5.8 * s + k * 1.3, .55, .4, .55, 'white', 0, FORE, 0, .7]]), [])])]
};
})();
class Stage {
constructor(canvas, small) {
const gl = this.gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'default', failIfMajorPerformanceCaveat: true });
if (!gl) throw new Error('no WebGL2');
this.canvas = canvas; this.SH = small ? 1536 : 2048; this.near = [256, 160];
this.main = program(gl, VERT, FRAG); this.land = program(gl, LAND, FLOOR); this.deep = program(gl, VERT.replace('gl_Position = V *', 'gl_Position = L *'), DEEP); this.close = program(gl, VERT.replace('gl_Position = V *', 'gl_Position = L *'), NEAR); this.blur = program(gl, WHOLE, BLUR);
this.bones = new Float32Array(1024 * 12); this.used = 1; this.bones.set([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0]);
const tex = (w, h, inner, how, more) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, inner, w, h); [[gl.TEXTURE_MIN_FILTER, how], [gl.TEXTURE_MAG_FILTER, how], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], ...(more || [])].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p[0], p[1])); return t; };
this.skeleton = tex(96, 32, gl.RGBA32F, gl.NEAREST);
this.map = tex(this.SH, this.SH, gl.DEPTH_COMPONENT24, gl.LINEAR, [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]);
this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.map, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
this.under = [0, 1].map(() => { const t = tex(this.near[0], this.near[1], gl.R8, gl.LINEAR), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; });
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
this.square = gl.createVertexArray(); gl.bindVertexArray(this.square); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
this.shapes = [boxShape(), roundShape(small ? 9 : 12, true), ballShape(small ? 12 : 16, small ? 8 : 10), roundShape(small ? 8 : 10, false), ballShape(18, 7, .5)]; this.cube = cubeShape();
this.groups = []; this.sun = unit([.42, .8, .62]); this.run = 0; this.live = this.group(true); this.clear = this.group(true);
}
group(live) { const g = { piles: this.shapes.map((s, i) => new Pile(this.gl, s, live, i ? null : this.cube)), on: true, far: false, grow: 1, haze: 1, fade: 0, fine: 1, casts: true, live }; if (!live) this.groups.push(g); return g; }
bone() { const i = this.used++; this.bones.set([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0], i * 12); return i; }
set(i, p, q, size, wheel, lamp) { const b = this.bones, o = i * 12; b[o] = p[0]; b[o + 1] = p[1]; b[o + 2] = p[2]; b[o + 3] = size == null ? 1 : size; b[o + 4] = q[0]; b[o + 5] = q[1]; b[o + 6] = q[2]; b[o + 7] = q[3]; if (wheel != null) b[o + 8] = wheel; if (lamp != null) b[o + 9] = lamp; }
mood(day, bg) {
const m = this.light = day ? { key: [1.1, 1.06, .98], sky: [.52, .55, .6], low: [.44, .42, .39], pool: 0, beam: 0 } : { key: [1.18, 1.1, .98], sky: [.36, .41, .52], low: [.29, .28, .29], pool: 5, beam: 1 };
m.bg = bg; m.base = bg.map((v, i) => v / (m.sky[i] + m.key[i] * this.sun[1]));
}
paint(cam) {
const gl = this.gl, c = this.canvas, m = this.light, R = cam.wide || 62, f = cam.focus, mid = [f[0], 0, f[2]], step = (v, k) => round(v / k) * k, all = this.groups.filter((g) => g.on);
gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.skeleton); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 96, ceil(this.used / 32), gl.RGBA, gl.FLOAT, this.bones, 0);
[this.live, this.clear].forEach((g) => g.piles.forEach((p) => p.n && p.send()));
const eye = cam.eye, at = cam.at, glass = lens(cam.fov, c.width / c.height, cam.away * .12, cam.away * 5); glass[9] = cam.shift || 0; const view = this.view = mul(glass, look(eye, at));
const lx = unit(cross([0, 1, 0], this.sun)), ly = cross(this.sun, lx), u0 = dot(mid, lx), v0 = dot(mid, ly), there = add(add(mid, lx, step(u0, 2 * R / this.SH) - u0), ly, step(v0, 1.6 * R / this.SH) - v0);
const light = mul(flat(R, R * .8, 1, 260), look(add(there, this.sun, 130), there)), rounds = (g, u, fine) => { gl.uniform1f(u.grow, g.grow); if (fine) gl.uniform4f(u.mist, g.haze ? cam.mist[0] : 1e6, g.haze ? cam.mist[1] : 2e6, g.fade, 0), gl.uniform1f(u.fine, g.fine); g.piles[0].draw(!fine || g.far); g.piles[1].draw(); g.piles[2].draw(); if (fine) g.piles[4].draw(); if (fine && !g.far) { gl.uniform1f(u.sink, 1 - g.fine); g.piles[3].draw(); gl.uniform1f(u.sink, 0); } }, shadowy = all.filter((g) => g.casts && g.haze);
gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, this.SH, this.SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.deep.p); gl.uniform1i(this.deep.u.B, 2); gl.uniformMatrix4fv(this.deep.u.L, false, light); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
shadowy.concat(this.live).forEach((g) => rounds(g, this.deep.u)); gl.disable(gl.POLYGON_OFFSET_FILL);
const [nw, nh] = this.near, aw = R * 2.1, ah = aw * nh / nw, spot = [step(mid[0], aw / nw), 0, step(mid[2], ah / nh)], top = mul(flat(aw / 2, ah / 2, 1, 200), look([spot[0], 100, spot[2]], spot));
gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.bindFramebuffer(gl.FRAMEBUFFER, this.under[0].f); gl.viewport(0, 0, nw, nh); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(this.close.p); gl.uniform1i(this.close.u.B, 2); gl.uniformMatrix4fv(this.close.u.L, false, top);
shadowy.concat(this.live).forEach((g) => rounds(g, this.close.u)); gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);
gl.useProgram(this.blur.p); gl.bindVertexArray(this.square); gl.activeTexture(gl.TEXTURE1); gl.uniform1i(this.blur.u.O, 1);
[[1, 0, 1 / nw, 0], [0, 1, 0, 1 / nh]].forEach(([to, from, x, y]) => { gl.bindFramebuffer(gl.FRAMEBUFFER, this.under[to].f); gl.bindTexture(gl.TEXTURE_2D, this.under[from].t); gl.uniform2f(this.blur.u.d, x, y); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.map); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.under[0].t);
const lit = (u) => { gl.uniformMatrix4fv(u.V, false, view); gl.uniformMatrix4fv(u.L, false, light); gl.uniform3fv(u.eye, eye); gl.uniform3fv(u.sun, this.sun); gl.uniform3fv(u.key, m.key); gl.uniform3fv(u.sky, m.sky); gl.uniform3fv(u.low, m.low); gl.uniform3fv(u.bg, m.bg); gl.uniform4f(u.pool, mid[0], mid[2], 1 / (cam.pool * cam.pool), m.pool); gl.uniform4f(u.mist, cam.mist[0], cam.mist[1], 0, 0); gl.uniform1f(u.soft, 1.2 / this.SH); gl.uniform1i(u.M, 0); };
let u = this.main.u; gl.useProgram(this.main.p); lit(u); gl.uniform1i(u.B, 2); all.concat(this.live).forEach((g) => rounds(g, this.main.u, true));
u = this.land.u; gl.useProgram(this.land.p); lit(u); gl.uniform1i(u.O, 1); gl.uniform4f(u.area, spot[0] - aw / 2, spot[2] + ah / 2, aw, -ah); gl.uniform2f(u.run, this.run % 1, 0); gl.uniform3fv(u.base, m.base); gl.uniform1f(u.beam, m.beam); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.square); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.CULL_FACE);
gl.useProgram(this.main.p); gl.depthMask(false); rounds(this.clear, this.main.u, true); gl.depthMask(true); gl.bindVertexArray(null);
}
}
const shade = (c, k) => { const v = .93 + .14 * k; return [c[0] * v, c[1] * v, c[2] * v]; };
function furnish(stage, group, bones, model, parts, names) {
if (model) { model.boxes.forEach((b) => group.piles[0].put(bones[b[0]], b[1], b[2], b[3], b[4], b[5], b[6], UP, shade(BOX[b[7]], b[9]), 0, 0, 1, b[8])); model.studs.forEach((b) => group.piles[3].put(bones[b[0]], b[1], b[2], b[3], .3, .1, .3, UP, BOX[b[4]], 0, 0, 1, b[5])); }
(parts || []).forEach(([bone, shape, x, y, z, a, b, c, col, glow, q, spun, taper]) => { const p = names ? names[bone] : [0, 0, 0]; group.piles[shape].put(bones[bone], x - p[0], y - p[1], z - p[2], a, b, c, q || UP, BOX[col], glow || 0, spun || 0, taper == null ? 1 : taper, 1); });
}
class Spring {
constructor(x, f, z) { this.x = this.to = x || 0; this.v = 0; this.f = this.f0 = f || 1.1; this.z = this.z0 = z || .75; }
step(dt) { const w = TAU * this.f; this.v += ((this.to - this.x) * w * w - 2 * this.z * w * this.v) * dt; return this.x += this.v * dt; }
}
const knee = (a, b, l1, l2, pole, was) => {
const d = sub(b, a), L = l1 + l2, near = L * .07, u = unit(d); let l = max(size3(d), abs(l1 - l2) + .05); if (l > L - near) l = L - near * exp((L - near - l) / near);
let out = add(pole, u, -dot(pole, u)); if (was) out = add(out, was, max(0, .45 - size3(out)) * 4); out = unit(add(out, u, -dot(out, u)));
const k = (l1 * l1 - l2 * l2 + l * l) / 2 / l; return [add(add(a, u, k), out, sqrt(max(0, l1 * l1 - k * k))), add(a, u, l), out];
};
class Body {
constructor(stage, def) {
const names = this.names = Object.keys(def.bones), id = this.id = {}; names.forEach((n, i) => { id[n] = i; });
this.stage = stage; this.def = def; this.rest = names.map((n) => def.bones[n].slice(1)); this.up = names.map((n) => def.bones[n][0] == null ? -1 : id[def.bones[n][0]]); this.off = this.rest.map((p, i) => this.up[i] < 0 ? p : sub(p, this.rest[this.up[i]]));
this.q = names.map(() => UP); this.P = this.rest.map((p) => p.slice()); this.R = names.map(() => UP); this.size = names.map((n) => n.startsWith('lid') ? 0 : 1); this.slot = names.map(() => stage.bone());
this.legs = def.legs.map(([up, low, heel, toe, bend, at]) => {
const l = { up: id[up], low: id[low], heel: heel ? id[heel] : -1, toe: id[toe], bend, at }, r = (i) => this.rest[i], end = heel ? l.heel : l.toe;
l.home = r(l.toe); l.d1 = sub(r(l.low), r(l.up)); l.d2 = sub(r(end), r(l.low)); l.l1 = size3(l.d1); l.l2 = size3(l.d2); l.d1 = unit(l.d1); l.d2 = unit(l.d2); l.lift = heel ? sub(r(l.heel), r(l.toe)) : null; l.mine = new Set([l.up, l.low, l.heel, l.toe]); return l;
});
this.limbs = new Set(this.legs.reduce((a, l) => a.concat([...l.mine]), []));
}
bend(name, yaw, pitch, roll) { this.q[this.id[name]] = way(yaw, pitch, roll); }
at(name, p) { const i = this.id[name]; return add(this.P[i], turn(this.R[i], sub(p, this.rest[i]))); }
solve(p, q) {
for (let i = 0; i < this.names.length; i++) {
const u = this.up[i];
if (this.limbs.has(i) && !this.limbs.has(u) || !this.limbs.has(i)) { this.P[i] = u < 0 ? p : add(this.P[u], turn(this.R[u], this.off[i])); this.R[i] = u < 0 ? qmul(q, this.q[i]) : qmul(this.R[u], this.q[i]); }
}
}
leg(l, foot, Y) {
const F = foot.turn || Y, T = qmul(F, spin(0, 0, 1, foot.pitch || 0)), M = l.lift ? qmul(F, spin(0, 0, 1, foot.heel || 0)) : T; let ankle = l.lift ? add(foot.p, turn(M, l.lift)) : foot.p;
const want = unit(foot.pole || turn(Y, [l.bend, 0, 0])); l.pole = l.pole ? unit(mix3(l.pole, want, min(1, this.dt * 9))) : want;
const [K, A, out] = knee(this.P[l.up], ankle, l.l1, l.l2, l.pole, l.out); ankle = A; l.out = out;
this.R[l.up] = qmul(arc(turn(Y, l.d1), unit(sub(K, this.P[l.up]))), Y); this.P[l.low] = K; this.R[l.low] = qmul(arc(turn(Y, l.d2), unit(sub(A, K))), Y);
if (l.lift) { this.P[l.heel] = A; this.R[l.heel] = M; this.P[l.toe] = add(A, turn(M, l.lift), -1); } else this.P[l.toe] = A;
this.R[l.toe] = foot.loose ? qmix(T, this.R[l.low], foot.loose) : T;
}
send() { for (let i = 0; i < this.names.length; i++) this.stage.set(this.slot[i], this.P[i], this.R[i], this.size[i]); }
}
class Beast extends Body {
constructor(stage, def, x, z) {
super(stage, def); this.x = x; this.z = z; this.y = 0; this.s = {}; this.phase = def.start || 0; this.t = rnd() * 9; this.blink = 2; this.X = x; this.Z = z; this.Y = UP; this.beat = 0;
this.feet = this.legs.map((l) => ({ l, k: 1, p: [x + l.home[0], l.home[1], z + l.home[2]], from: null, pitch: 0, heel: 0, hold: null, was: [0, 0], high: 0, dur: .4, held: false })); this.wagged = this.speed = this.ahead = 0; this.dt = .016; this.pair = this.legs.length > 2 ? 2 : 1;
this.tail = (def.tail || []).map((n, i) => [new Spring(0, 1.5 - i * .1, .55), new Spring(0, 1.4 - i * .1, .6)]);
this.set({ dx: 0, dz: 0, up: 0, yaw: 0, lean: 0, roll: 0, sway: 0, wag: 1, whip: 0, curl: 0, turn: 0, nod: 0, tilt: 0, jaw: 0, lid: 0, stiff: 0 });
[['up', 1.7, .5], ['sway', .9, .75], ['dx', .7, .85], ['dz', .7, .85], ['yaw', .7, .85]].forEach(([k, f, z]) => { const s = this.s[k]; s.f = s.f0 = f; s.z = s.z0 = z; });
}
spring(k) { return this.s[k] || (this.s[k] = new Spring(0)); }
set(o) { for (const k in o) { const s = this.spring(k); s.x = s.to = o[k]; s.v = 0; } }
to(o, f, z) { for (const k in o) { const s = this.spring(k); s.to = o[k]; s.f = f || s.f0; s.z = z || s.z0; } return this; }
v(k) { return this.s[k] ? this.s[k].x : 0; }
look(p, tag, much) {
const n = this.def.necks.find((c) => (tag || '') === (c.tag || '')), h = this.id[n.head], d = turn(back(this.Y), sub(p, this.P[h])), a = {}, to = atan2(d[2], d[0]), far = abs(to); a['turn' + (tag || '')] = (far < 1.5 ? to : sign(to) * 1.5 * (PI - far) / (PI - 1.5)) * (much || .8);
a['nod' + (tag || '')] = clamp(atan2(d[1], hypot(d[0], d[2])), -.9, .8) * (much || .8); this.to(a);
}
step(dt, pace) {
const s = this.s, D = this.def, G = D.gait; this.t += dt; this.fallen = null;
for (const k in s) s[k].step(dt);
const yaw = s.yaw.x, Y = this.Y = way(yaw), v = this.speed += (pace + s.dx.v - this.speed) * min(1, dt * 5), much = s.stiff.to ? 0 : clamp(abs(v) / 4, 0, 1), walks = much > .2; this.X = this.x + s.dx.x; this.Z = this.z + s.dz.x; this.dt = dt;
if (walks) this.phase += v / G.stride * dt;
const T = G.stride / max(abs(v), 1.2), ahead = this.ahead += (G.stride * G.duty / 2 * sign(v) * much - this.ahead) * min(1, dt * 3), soon = min(1, dt * 14); let air = this.feet.reduce((n, f) => n + (f.k < 1 ? 1 : 0), 0), side = 0, down = 0;
const up = (f, dur, high) => { f.last = floor(this.phase + f.l.at); f.k = 0; f.from = f.p.slice(); f.was = [f.pitch, f.heel]; f.dur = dur; f.high = high; air++; };
this.feet.forEach((f) => {
const l = f.l, home = add([this.X, this.y, this.Z], turn(Y, [l.home[0] + ahead, l.home[1], l.home[2]]));
if (f.hold) { const h = f.hold; f.p = h.p || f.p; f.pitch += ((h.pitch || 0) - f.pitch) * min(1, dt * 24); f.heel += ((h.heel || 0) - f.heel) * min(1, dt * 24); f.pole = h.pole; f.turn = h.turn; f.loose = h.loose || 0; f.k = 1; f.held = true; return; }
f.pole = f.turn = null; f.loose = 0; if (f.held) { f.held = false; if (abs(f.p[1] - home[1]) > .2) up(f, .36, G.lift * .2); }
if (f.k >= 1) {
f.p[0] -= pace * dt; f.p[1] = home[1]; const p = (this.phase + l.at) % 1, gone = hypot(home[0] - ahead - f.p[0], home[2] - f.p[2]);
if (walks ? (p > G.duty && f.last !== floor(this.phase + l.at) || home[0] - ahead - f.p[0] > G.stride * .5) && air < this.pair : gone > G.slack && air < G.most) up(f, walks ? clamp((1 - G.duty) * T, .22, 1.1) : .42, G.lift * mix(.6, 1, much));
const late = clamp((home[0] - ahead - f.p[0]) / G.stride * 2, 0, 1); f.heel += (-late * .55 - f.heel) * soon; f.pitch -= f.pitch * soon; side += l.home[2]; down++;
} else {
f.k = min(1, f.k + dt / (much < .6 ? min(f.dur, .5) : f.dur)); const k = f.k, e = ease(k); f.p = [mix(f.from[0], home[0], e), mix(f.from[1], home[1], e) + pow(sin(PI * min(1, k * (1.35 - .35 * k))), 1.25) * f.high, mix(f.from[2], home[2], e)];
f.pitch = f.was[0] * (1 - e) - sin(PI * min(1, k * 1.25)) * .75 + step01(k, .6, .85) * .25 * (1 - step01(k, .92, 1)); f.heel = f.was[1] * (1 - e) - sin(PI * k) * .35;
if (k === 1) { f.p[1] = home[1]; s.up.v -= G.weight * mix(.5, 1, much); this.fallen = f; }
}
});
s.sway.to = down ? side / down * G.sway : 0;
this.blink -= dt; if (this.blink < -.16) this.blink = 2 + rnd() * 5;
const c = this.phase * TAU, w = much; this.w = w; this.c = c; this.beat *= exp(-dt * 5);
D.pose(this, dt, c, w);
}
trunk(root, lift, pitch) { this.solve(add([this.X, this.y, this.Z], turn(this.Y, [root[0], root[1] + this.s.up.x + lift, root[2] + this.s.sway.x])), way(this.s.yaw.x + sin(this.c) * .035 * this.w, this.s.lean.x + pitch, this.s.roll.x - this.s.sway.x * .02)); }
neck(n, sway) {
const g = n.tag || '', turnTo = this.v('turn') * (g ? .35 : 1) + this.v('turn' + g) * (g ? 1 : 0), nod = this.v('nod') + (g ? this.v('nod' + g) : 0) - this.s.lean.x * .8, tilt = this.v('tilt') + (g ? this.v('tilt' + g) : 0);
n.bones.forEach((b, i) => { const k = n.share[i], w = n.wide || 0, m = n.bones.length; this.bend(b, -(turnTo * k + (i === 0 ? w : i === m - 1 ? -w * .75 : 0)) + sin(this.c * (n.twice ? 2 : 1) - i * .5) * sway * this.w, nod * k + (n.set ? n.set[i] : 0) + sin(this.c * 2 - i * .6) * sway * .7 * this.w + sin(this.t * 1.3 + (n.lag || 0) - i * .4) * .012, i === m - 1 ? tilt : 0); });
this.bend(n.jaw, 0, -max(this.v('jaw'), g ? this.v('jaw' + g) : 0) * (n.gape || .62) - .02, 0);
const lid = max(this.v('lid'), g ? this.v('lid' + g) : 0, this.blink < 0 ? 1 : 0); sides((x, k) => { const i = this.id['lid' + n.head + k]; if (i != null) this.size[i] += (clamp(lid, 0, 1) - this.size[i]) * min(1, this.dt * 34); return []; });
}
whip(dt, swing, droop) {
const D = this.def, s = this.s; this.wagged += dt * mix(1.1, 7, clamp((s.wag.x - 1) / 1.4, 0, 1));
this.tail.forEach(([a, b], i) => { a.to = (i ? this.tail[i - 1][0].x * .92 : s.whip.x) + sin(this.c - i * .75) * swing * this.w * (i ? .3 : 1) + sin(this.wagged - i * .7) * .035 * s.wag.x; b.to = (i ? this.tail[i - 1][1].x * .9 : s.curl.x) + droop[i]; a.step(dt); b.step(dt); this.bend(D.tail[i], a.x, -b.x, 0); });
}
take(i) { const f = this.feet[i]; return f.hold = { p: f.p.slice(), pitch: f.pitch, heel: f.heel, from: f.p.slice(), ground: this.y + f.l.home[1] }; }
legsOn() { this.feet.forEach((f) => this.leg(f.l, f, this.Y)); }
}
const pow = Math.pow, zeros = [0, 0, 0, 0, 0, 0, 0, 0];
const pair = (up, low, heel, toe, bend, at) => sides((s, n) => [[up + n, low + n, heel && heel + n, toe + n, bend, (at + (s < 0 ? .5 : 0)) % 1]]);
REX.legs = pair('thigh', 'shin', 'heel', 'toe', 1, 0); REX.tail = ['tail1', 'tail2', 'tail3', 'tail4', 'tail5']; REX.gait = { stride: 21, duty: .6, lift: 4.2, weight: 6, sway: .28, slack: 3, most: 1 };
REX.necks = [{ bones: ['neck', 'nape', 'head'], share: [.24, .26, .5], head: 'head', jaw: 'jaw' }];
REX.pose = (b, dt, c, w) => {
b.whip(dt, .1, zeros); b.bend('chest', -sin(c) * .06 * w, sin(b.t * 1.5) * .008 - b.v('lean') * .15, 0); b.neck(REX.necks[0], .035);
sides((s, n) => { b.bend('arm' + n, 0, sin(b.t * 1.2 + s) * .08 + b.v('arms') * .7 + b.beat * .3, s * .1); b.bend('hand' + n, 0, sin(b.t * 1.7 + s) * .14 + b.v('arms') * .3, 0); return []; });
b.trunk(b.rest[0], sin(c * 2 + 1.2) * .35 * w, 0); b.legsOn(); b.send();
};
DRAGON.legs = pair('thigh', 'shin', 'heel', 'toe', 1, 0).concat(pair('arm', 'fore', 'wrist', 'hand', -1, .25)); DRAGON.tail = ['tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'tail6']; DRAGON.gait = { stride: 15, duty: .66, lift: 3, weight: 3, sway: .22, slack: 2.4, most: 1 };
DRAGON.necks = ['A', 'B', 'C'].map((g, i) => ({ tag: g, bones: [1, 2, 3, 4].map((k) => 'neck' + g + k).concat('head' + g), share: [.16, .18, .2, .2, .26], head: 'head' + g, jaw: 'jaw' + g, wide: [.9, 0, -.9][i], set: [[-.5, -.24, -.12, 0, .86], [.32, .15, .08, .02, -.52], [-.36, -.14, -.04, 0, .54]][i], lag: i * 2.1, gape: .7 }));
DRAGON.pose = (b, dt, c, w) => {
const o = b.v('wing'), f = sin(b.v('beat') * TAU) * b.v('flap');
b.whip(dt, .12, [0, 0, -.05, -.06, -.06, -.05]); b.bend('chest', -sin(c) * .05 * w, 0, 0); DRAGON.necks.forEach((n) => b.neck(n, .03));
sides((s, n) => { const q = (i, r, y) => { b.q[b.id['wing' + n + i]] = qmul(spin(0, 1, 0, -s * y), spin(1, 0, 0, -s * r)); }; q(1, mix(1.12, .32 + f * .75, o), mix(-.3, .05, o)); q(2, mix(-1.42, -.12 + f * .35, o), mix(-.12, 0, o)); q(3, mix(-.7, -.16 + f * .4, o), 0); return []; });
b.trunk(b.rest[0], sin(c * 2) * .2 * w, 0); b.legsOn(); b.send();
};
APE.legs = pair('thigh', 'shin', null, 'toe', 1, 0).concat(pair('arm', 'fore', null, 'hand', -1, .25)); APE.gait = { stride: 14, duty: .7, lift: 2, weight: 2, sway: .1, slack: 99, most: 1 };
APE.necks = [{ bones: ['head'], share: [1], head: 'head', jaw: 'jaw', gape: .5 }];
APE.pose = (b, dt) => { b.bend('chest', b.v('twist'), b.v('chest') + sin(b.t * 1.4) * .012, b.v('chestRoll')); b.neck(APE.necks[0], 0); b.trunk(b.rest[0], 0, 0); b.legsOn(); b.send(); };
TRIKE.legs = pair('thigh', 'shin', null, 'toe', 1, 0).concat(pair('arm', 'fore', null, 'hand', -1, .25)); TRIKE.tail = ['tail1', 'tail2', 'tail3', 'tail4']; TRIKE.gait = { stride: 13, duty: .66, lift: 2.2, weight: 2.4, sway: .2, slack: 2, most: 1 };
TRIKE.necks = [{ bones: ['neck', 'head'], share: [.4, .6], head: 'head', jaw: 'jaw', gape: .24 }];
TRIKE.pose = (b, dt, c, w) => { b.whip(dt, .1, zeros); b.bend('chest', -sin(c) * .05 * w, 0, 0); b.neck(TRIKE.necks[0], .05); b.trunk(b.rest[0], sin(c * 2) * .2 * w, 0); b.legsOn(); b.send(); };
LONG.legs = pair('thigh', 'shin', null, 'toe', 1, 0).concat(pair('arm', 'fore', null, 'hand', -1, .25)); LONG.tail = ['tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'tail6', 'tail7']; LONG.gait = { stride: 21, duty: .68, lift: 3.4, weight: 3.4, sway: .2, slack: 3, most: 1 };
LONG.necks = [{ bones: ['neck1', 'neck2', 'neck3', 'neck4', 'neck5', 'neck6', 'head'], share: [.1, .12, .14, .14, .14, .14, .22], head: 'head', jaw: 'jaw', gape: .5 }];
LONG.pose = (b, dt, c, w) => { b.whip(dt, .09, [0, 0, -.02, -.02, -.03, -.03, -.03]); b.bend('chest', -sin(c) * .03 * w, 0, 0); b.neck(LONG.necks[0], .02); b.trunk(b.rest[0], sin(c * 2) * .25 * w, 0); b.legsOn(); b.send(); };
const every = (l, f) => l.reduce((a, x, i) => a.concat(f(x, i)), []), QUART = PI / 4;
const wheel = (x, y, z, r, w) => [[1, x, y, z, r, w, r, 'dark', 0, SIDE], [1, x, y, z + sign(z) * w, r * .56, .1, r * .56, 'grey', 0, SIDE], [0, x, y, z + sign(z) * (w + .1), r * .48, .08, r * .14, 'white', 0, SIDE, 1]];
const track = (len, y, z, r, w) => [[0, 0, y, z, len, r, w, 'dark'], [1, len, y, z, r, w, r, 'dark', 0, SIDE], [1, -len, y, z, r, w, r, 'dark', 0, SIDE], ...every([-1, -.34, .34, 1], (k) => [[1, k * len, y, z + sign(z) * w, r * .68, .08, r * .68, 'grey', 0, SIDE], [0, k * len, y, z + sign(z) * (w + .1), r * .56, .08, r * .15, 'white', 0, SIDE, 1]])];
const antenna = [[1, 0, 2.5, 0, .08, .5, .08, 'grey'], [1, 0, 3.1, 0, .25, .23, .25, 'yellow', .3]], helmet = [[1, 0, 2.25, 0, 1.15, .28, 1.35, 'yellow'], [1, 0, 2.6, 0, .8, .2, .95, 'yellow']], phones = [[0, 0, 2.3, 0, .22, .14, 1.55, 'dark'], ...sides((s) => [[1, 0, 1.4, 1.62 * s, .62, .22, .62, 'magenta', 0, SIDE], [0, 0, 1.95, 1.62 * s, .2, .4, .12, 'dark']])];
const head = (c, hat) => [[1, 0, .2, 0, .42, .3, .42, 'dark'], [0, 0, 1.25, 0, 1.1, .88, 1.42, c], [0, 1.08, 1.25, 0, .07, .62, 1.16, 'ink'], ...sides((s) => [[1, 1.16, 1.33, s * .48, .25, .05, .25, 'lime', .9, FORE]]), ...(hat || antenna)];
const lamps = (x, y, z) => [[[1, x, y, z, .42, .34, .42, 'orange', 1.3]], [[1, x, y, z, .42, .34, .42, 'lime', 1.3]]];
const TUG = (c, d) => [[...sides((s) => [...track(3.1, 1.15, 2.7 * s, 1.1, .8), [0, 0, 2.5, 2.7 * s, 3.8, .2, 1, c]]), [0, 0, 2.1, 0, 3.6, .8, 1.9, 'grey'], [0, 1.7, 3.5, 0, 1.9, .8, 1.7, c], [0, 3.62, 3.2, 0, .1, .5, 1.3, 'ink'], [0, 3.72, 3.2, .8, .06, .22, .3, 'white', .8], [0, 3.72, 3.2, -.8, .06, .22, .3, 'white', .8], [0, 1.7, 4.42, 0, 1.5, .12, 1.3, d], [1, .7, 5, 1.2, .22, .9, .22, 'grey'],
[1, -3, 3.6, 0, .95, 1.25, .95, 'orange', 0, SIDE], ...sides((s) => [[0, -3, 3.4, 1.45 * s, .6, 1, .16, 'grey'], [3, 2.4, 4.64, .7 * s, .3, .1, .3, d]]), [0, -4.3, 2.4, 0, .5, .25, .6, 'dark']], head(d), ...lamps(2.9, 4.8, 0)];
const DRONE = (c) => [[[0, 0, 0, 0, 1.2, .5, .9, c], [0, -.1, .64, 0, .75, .14, .6, 'white'], [1, 1.12, 0, 0, .44, .12, .44, 'ink', 0, FORE], [1, 1.25, .02, 0, .23, .05, .23, 'lime', .9, FORE], [0, 0, .32, 0, 2.55, .13, .18, 'dark', 0, spin(0, 1, 0, QUART)], [0, 0, .32, 0, 2.55, .13, .18, 'dark', 0, spin(0, 1, 0, -QUART)],
...every([[1, 1], [1, -1], [-1, 1], [-1, -1]], ([x, z]) => [[1, x * 1.8, .5, z * 1.8, .24, .3, .24, 'grey'], [0, x * 1.8, .86, z * 1.8, 1.45, .05, .17, 'white', 0, UP, x * z]]), [1, 0, -.66, 0, .34, .2, .34, 'grey'], ...sides((s) => [[0, 0, -.72, .8 * s, 1, .08, .08, 'dark']])], ...lamps(-.75, .95, 0)];
const chassis = (c, d) => [...every([-3.3, -.6, 2.9], (x) => sides((s) => wheel(x, 1.05, 2.15 * s, 1.05, .5))), [0, -.2, 1.75, 0, 4.7, .35, 1.7, 'dark'], [0, 3.2, 3.2, 0, 1.35, 1.2, 1.9, c], [0, 4.5, 3.6, 0, .1, .6, 1.5, 'ink'], [0, 3.2, 4.5, 0, 1.2, .12, 1.7, d], ...sides((s) => [[0, 4.6, 2.4, 1.3 * s, .08, .24, .34, 'white', .8], [3, 3.2, 4.72, 1 * s, .3, .1, .3, d]])];
const ARM = (c, d) => [[...chassis(c, d), [0, -2.4, 2.4, 0, 2.2, .35, 1.8, 'grey']], [[1, 0, .3, 0, 1.5, .4, 1.5, 'dark'], [0, 0, 1.2, 0, .8, .8, .9, d]], [[0, 6, 0, 0, 6, .62, .5, d], [1, 0, 0, 0, .95, .85, .95, 'dark', 0, SIDE], [0, 5, .7, 0, 2.6, .16, .2, 'grey']], [[0, 5.2, 0, 0, 5.2, .45, .4, c], [1, 0, 0, 0, .85, .75, .85, 'dark', 0, SIDE]], [[1, 0, 0, 0, .5, .5, .5, 'dark'], [0, .8, 0, 0, .5, .3, 1.5, 'grey'], ...every([-1.2, -.6, 0, .6, 1.2], (z) => [[1, 1.8, 0, z, .24, .8, .24, z % 1.2 ? 'magenta' : 'orange', 0, FORE, 0, .8]])], head(c, helmet), ...lamps(3.2, 4.95, 0)];
const SOUND = (c, d) => [[...chassis(c, d), [0, -2.1, 2.5, 0, 3, .4, 2.1, 'grey'], [0, -3.4, 5.9, 0, 1.6, 3, 2, 'dark'], ...sides((s) => [[1, -3.4, 4.8, 2.05 * s, 1.35, .1, 1.35, 'grey', 0, SIDE], [1, -3.4, 7.6, 2.05 * s, .8, .1, .8, 'grey', 0, SIDE], [1, -3.4, 7.6, 2.18 * s, .45, .08, .45, 'magenta', 0, SIDE]]), [0, -.6, 3.6, 0, 1, .7, 1.9, d], [0, -.6, 4.36, 0, 1.05, .1, 1.95, 'ink']], every([1, -1], (s) => [[1, 0, 0, 2.2 * s, 1.08, .14, 1.08, 'purple', 0, SIDE], [1, 0, 0, 2.36 * s, .4, .1, .4, 'yellow', 0, SIDE]]), every([1, -1], (s) => [[1, 0, 0, s, .72, .07, .72, 'dark'], [0, 0, .09, s, .6, .03, .1, 'lime', .7]]), head('white', phones), ...lamps(3.2, 4.95, 0)];
const CARRIER = (c, d) => [[...every([-10.5, -6.3, -2.1, 2.1, 6.3, 10.5], (x) => sides((s) => wheel(x, 1.35, 7.4 * s, 1.35, .7))), [0, 0, 2.7, 0, 13, .45, 7.6, 'dark'], [0, 0, 3.6, 0, 13.4, .4, 8.8, 'slate'], ...every([-12, -8, -4, 0, 4, 8, 12], (x, i) => sides((s) => [[0, x, 3.6, 8.86 * s, 1, .34, .06, i % 2 ? 'ink' : 'yellow'], [0, x + 2, 3.6, 8.86 * s, 1, .34, .06, i % 2 ? 'yellow' : 'ink']])), ...sides((s) => [[1, 11, 4.6, 7 * s, .5, .7, .5, 'orange'], [1, -11, 4.6, 7 * s, .5, .7, .5, 'orange']]), [0, 15.6, 2.9, 0, 2.2, 1.2, 3.6, c], [0, 17.9, 3.1, 0, .1, .6, 3, 'ink'], [0, 15.6, 4.2, 0, 2, .12, 3.3, d], ...sides((s) => [[0, 17.95, 2.1, 2.7 * s, .08, .25, .5, 'white', .8]])], head(d, helmet), ...lamps(16.6, 4.7, 2.4)];
const LEADER = (c, d) => [[...sides((s) => [...track(4, 1.4, 3.4 * s, 1.35, 1), [0, 0, 3.1, 3.4 * s, 4.8, .22, 1.2, c]]), [0, 0, 2.8, 0, 4.6, 1, 2.5, 'grey'], [0, 2.4, 4.6, 0, 2.2, 1, 2.1, c], [0, 4.65, 4.2, 0, .1, .6, 1.6, 'ink'], [0, 2.4, 5.7, 0, 1.8, .12, 1.7, d], [0, -6.2, 3, 0, .3, 2.6, 5.4, 'yellow'], [0, -6.4, 5.4, 0, .55, .22, 5.5, 'orange'], [0, -6.4, .7, 0, .55, .22, 5.5, 'orange'], ...sides((s) => [[0, -5.2, 2.6, 2.4 * s, 1, .3, .3, 'dark']]), [0, -2.6, 4.2, 0, 1.1, .5, 1.1, 'dark']], [[0, 9, 0, 0, 9, .5, .45, d], [1, 0, 0, 0, 1, .9, 1, 'dark', 0, SIDE], [1, 18, 0, 0, .55, .6, .55, 'dark', 0, SIDE], ...every([3, 7, 11, 15], (x) => [[0, x, .1, 0, .5, .55, .5, 'ink']])], head(d, helmet), ...lamps(3.6, 6.1, 0)];
const FERN = [[[1, 0, -.4, 0, .5, .5, .5, 'orange'], ...every([0, 1, 2, 3, 4, 5, 6], (i) => { const q = qmul(spin(0, 1, 0, i * TAU / 7), spin(0, 0, 1, -.75 - i % 2 * .35)), at = turn(q, [1.7, 0, 0]); return [[0, at[0], at[1] - .8, at[2], 1.8, .1, .5, i % 2 ? 'moss' : 'lime', 0, q]]; })]];
const DOG = (c) => [[[0, 0, 0, 0, 1.7, .5, .72, c], [0, -.2, .56, 0, 1.1, .1, .5, 'dark'], [0, 2, .35, 0, .62, .46, .56, 'dark'], [0, 2.6, .42, 0, .06, .16, .42, 'lime', .9], [1, -1.9, .7, 0, .08, .6, .08, 'grey', 0, spin(0, 0, 1, .5)], [1, -2.2, 1.25, 0, .2, .2, .2, 'yellow', .3], ...sides((s) => [[0, 1.9, .95, .36 * s, .16, .22, .1, c]])], ...every([0, 1, 2, 3], () => [[[0, 0, -.62, 0, .3, .72, .24, c], [1, 0, 0, 0, .4, .3, .4, 'dark', 0, SIDE]], [[0, 0, -.6, 0, .2, .7, .18, 'dark'], [2, 0, -1.3, 0, .28, .24, .28, 'grey']]])];
const ROVER = (c, d, hat) => [[...every([1, -1], (x) => sides((s) => wheel(x * 1.05, .74, 1.5 * s, .74, .34))), [0, 0, 1.05, 0, 1.4, .36, 1.3, 'grey'], [0, 0, 2.05, 0, 1.05, .62, 1.45, c], [0, 0, 3.2, 0, 1.05, .56, 1.45, d], [0, 1.08, 2.7, 0, .05, .6, .85, 'ink'], [0, 1.14, 2.9, -.2, .03, .08, .42, 'lime', .9], [0, 1.14, 2.55, -.36, .03, .08, .24, 'lime', .9]], head(c, hat), ...every([0, 1], () => [[[1, 0, 0, 0, .42, .3, .42, 'dark', 0, SIDE], [0, 1.1, 0, 0, 1.2, .18, .18, 'grey'], [0, 2.4, 0, 0, .3, .32, .26, 'dark']]])];
const CAR = [[[0, 0, -1, 0, 3, .3, 1.6, 'white'], [0, .1, -.42, 0, 4, .36, 2.3, 'yellow'], [0, -.1, .22, 0, 4.4, .3, 2.6, 'yellow'], [0, 0, -.06, 0, 4.7, .1, 2.75, 'white'], [0, 4.5, -.2, 0, .6, .4, 1.6, 'yellow'], [0, 5.1, -.2, 0, .3, .24, 1.1, 'white'], ...sides((s) => [[1, 5, .16, 1.15 * s, .38, .14, .38, 'white', .9, FORE], [0, -3.9, 1, 2.35 * s, 1, .7, .16, 'orange', 0, spin(0, 0, 1, .6)], [0, -4.6, 1.75, 2.35 * s, .45, .16, .3, 'white'], [0, .4, .3, 2.72 * s, 1.6, .16, .08, 'orange'], [1, 2.6, -1.25, 1.3 * s, .72, .26, .72, 'grey'], [1, 2.6, -1.54, 1.3 * s, .5, .06, .5, 'sky', 1.2], [1, -2.6, -1.25, 1.3 * s, .72, .26, .72, 'grey'], [1, -2.6, -1.54, 1.3 * s, .5, .06, .5, 'sky', 1.2]]), [1, -4.8, .1, 0, .95, .3, .95, 'grey', 0, FORE], [1, -5.12, .1, 0, .66, .06, .66, 'sky', 1.2, FORE], [0, 1.75, .85, 0, .3, .4, 1.5, 'dark'], [0, 1.44, .95, .5, .04, .2, .5, 'sky', .7], [0, -1.4, 1, 0, .24, .8, .9, 'dark'], [0, -3, .75, 0, 1, .28, 1.4, 'white'], ...sides((s) => [[3, -3, 1.13, .7 * s, .3, .1, .3, 'white']])],
[[0, 0, .55, 0, .5, .7, .72, 'orange'], [0, -.42, 1.25, 0, .26, .24, .6, 'rust'], [0, .7, .1, .36, .6, .24, .26, 'blue'], [0, .7, .1, -.36, .6, .24, .26, 'blue'], [0, .53, .75, 0, .03, .3, .08, 'white']], [[0, 0, .55, 0, .56, .55, .58, 'tan'], [0, -.08, 1.16, 0, .64, .2, .66, 'ink'], [0, -.52, .7, 0, .14, .5, .64, 'ink'], [0, .5, 1.08, .1, .14, .16, .5, 'ink'], ...sides((s) => [[1, .57, .62, .22 * s, .09, .03, .09, 'ink', 0, FORE], [0, .02, .5, .62 * s, .16, .16, .06, 'tan']]), [0, .57, .28, 0, .02, .05, .2, 'wine']],
...every([0, 1], () => [[[0, .48, 0, 0, .56, .2, .2, 'orange'], [0, 1.18, 0, 0, .18, .19, .19, 'tan']]]), [[0, 0, 0, 0, .07, .46, .66, 'dark'], [0, -.09, 0, 0, .03, .38, .57, 'lime', .5]]];
const TREE = (h) => [[[1, 0, h * .3, 0, .5, h * .3, .5, 'bark'], [0, 0, h * .6, 0, 2.1, .6, 2.1, 'moss'], [0, 0, h * .6 + 1.2, 0, 1.6, .6, 1.6, 'lime'], [0, 0, h * .6 + 2.4, 0, 1.1, .6, 1.1, 'moss'], ...every([-1.5, -.5, .5, 1.5], (x) => every([-1.5, 1.5], (z) => [[3, x, h * .6 + .7, z, .3, .1, .3, 'moss'], [3, z, h * .6 + .7, x, .3, .1, .3, 'moss']])), ...every([-.5, .5], (x) => every([-.5, .5], (z) => [[3, x, h * .6 + 3.1, z, .3, .1, .3, 'moss']]))]];
const CONE = [[[0, 0, .15, 0, .9, .15, .9, 'orange'], [1, 0, 1.2, 0, .6, .9, .6, 'orange', 0, UP, 0, .3], [1, 0, 1.15, 0, .52, .22, .52, 'white', 0, UP, 0, .8]]];
const BLOOM = (c) => [[[1, 0, .8, 0, .12, .8, .12, 'moss'], [1, 0, 1.7, 0, .34, .14, .34, 'yellow'], ...every([0, 1, 2, 3, 4], (i) => [[1, cos(i * TAU / 5) * .55, 1.65, sin(i * TAU / 5) * .55, .32, .1, .32, c]])]];
class Kit {
constructor(stage, group, plan, size) { this.stage = stage; this.k = size || 1; this.bones = plan.map((l) => { const b = stage.bone(); furnish(stage, group, { m: b }, null, l.map((p) => ['m', ...p])); return b; }); this.p = [0, -99, 0]; this.q = UP; this.hop = 0; this.roll = 0; this.t = rnd() * 9; }
at(x, y, z) { return add(this.p, turn(this.q, [x * this.k, y * this.k, z * this.k])); }
put(i, x, y, z, q, wheel, lamp, size) { this.stage.set(this.bones[i], this.at(x, y, z), q ? qmul(this.q, q) : this.q, this.k * (size == null ? 1 : size), wheel, lamp); }
lamp(i, state) { this.put(i, 0, 0, 0, null, 0, 1, state === 1 ? 1 : 0); this.put(i + 1, 0, 0, 0, null, 0, 1, state === 1 ? 0 : 1); }
}
class Mover extends Kit {
constructor(world, set, plan, size, x, z, o) { super(world.stage, set.group, plan, size); this.w = world; this.set = set; this.x = new Spring(x, .5, .9); this.z = new Spring(z, .5, .9); this.pitch = new Spring(0, 1.6, .4); this.yaw = new Spring(0, .9, .8); this.y = new Spring(0, 1.8, .35); this.busy = 0; this.slip = 0; this.face = new Spring(0, 1.4, .8); this.nod = new Spring(0, 1.6, .5); Object.assign(this, o); }
go(x, z, f) { this.x.to = x; this.z.to = z; if (f) this.x.f = this.z.f = f; return this; }
step(dt) {
this.t += dt; const pace = this.w.pace.x, vx = this.x.v; [this.x, this.z, this.pitch, this.y, this.face, this.nod].forEach((s) => s.step(dt));
if (this.y.x < 0) { this.y.x = 0; this.y.v *= -.3; }
this.yaw.to = clamp(-atan2(this.z.v, max(6, pace + vx)), -.7, .7) + (this.aim || 0); this.yaw.step(dt); this.p = [this.set.x + this.x.x, this.y.x, this.set.z + this.z.x]; this.q = way(this.yaw.x, this.pitch.x); this.roll -= (pace + vx + this.slip) * dt / 1.1 / this.k;
if (this.slip > 4 && rnd() < dt * 26) this.w.bits.dust(this.at(-4, .4, pick([-2.7, 2.7])), 1, 6, -1);
this.draw(dt);
}
head(i, x, y, z) { this.put(i, x, y + abs(sin(this.t * 5.2)) * .06 * min(1, this.w.pace.x), z, qmul(spin(0, 1, 0, -this.face.x), spin(0, 0, 1, this.nod.x))); }
watch(p) { const d = turn(back(this.q), sub(p, this.p)); this.face.to = clamp(atan2(d[2], d[0]), -2.4, 2.4); }
}
class Flyer extends Kit {
constructor(world, set, plan, size, home) { super(world.stage, set.group, plan, size); this.w = world; this.set = set; this.home = home; this.goal = home.slice(); this.v = [0, 0, 0]; this.p = [set.x + home[0], home[1], set.z + home[2]]; this.lean = [0, 0]; this.yaw = 0; this.look = null; this.busy = 0; this.wild = this.hit = 0; this.force = 16; }
step(dt) {
this.t += dt; const t = this.t, to = [this.set.x + this.goal[0] + sin(t * .9) * .5, this.goal[1] + sin(t * 1.5) * .4, this.set.z + this.goal[2] + cos(t * .8) * .5], a = [0, 1, 2].map((i) => clamp((to[i] - this.p[i]) * this.force * (this.wild ? .25 : 1) - this.v[i] * (this.wild ? 1.6 : 5.6), -46, 46)), tilt = a.slice();
if (this.tie) { const [q, len] = this.tie(), d = sub(this.p, q), l = size3(d); if (l > len) { const u = unit(d), pull = min(l - len, 9) * 130 + max(0, dot(this.v, u)) * 13; for (let i = 0; i < 3; i++) a[i] -= u[i] * pull; } }
const away = this.w.around(this.p, this.v, 7.5, .2, this); for (let i = 0; i < 3; i++) { this.v[i] += (a[i] + away[i]) * dt; this.p[i] += this.v[i] * dt; }
if (this.p[1] < 1) { this.p[1] = 1; this.v[1] = abs(this.v[1]) * .4; }
this.wild = max(0, this.wild - dt); const s = min(1, dt * 5), hit = this.hit += (min(1, this.wild) - this.hit) * min(1, dt * 11); this.lean[0] += (clamp(tilt[0] * .013 + .08, -.5, .5) - this.lean[0]) * s; this.lean[1] += (clamp(tilt[2] * .013, -.5, .5) - this.lean[1]) * s;
const at = this.look && this.look(), yaw = at ? atan2(-(at[2] - this.p[2]), at[0] - this.p[0]) : 0, near = at ? min(1, hypot(at[0] - this.p[0], at[2] - this.p[2]) / 12) : 1; this.yaw += (((yaw - this.yaw + PI) % TAU + TAU) % TAU - PI) * min(1, dt * 3 * near * near);
this.q = qmul(qmul(spin(1, 0, 0, this.lean[1] + hit * sin(t * 12) * .55), spin(0, 0, 1, -this.lean[0] + hit * cos(t * 10) * .55)), spin(0, 1, 0, this.yaw)); this.roll += dt * 34; this.put(0, 0, 0, 0, null, this.roll); this.lamp(1, this.busy);
}
}
class Bits {
constructor() { this.l = []; }
put(p, v, life, size, c, o) { if (this.l.length < 240) this.l.push(Object.assign({ p, v, t: 0, life, size, c, glow: 0, heavy: 30, shape: 0, w: unit([some(-1, 1), some(-1, 1), some(-1, 1)]), s: some(3, 12) }, o)); }
dust(p, n, power, dir) { for (let i = 0; i < n; i++) { const a = rnd() * TAU; this.put([p[0] + cos(a) * .8, .4, p[2] + sin(a) * .8], [cos(a) * power * some(.5, 1) + (dir || 0) * power, some(3, 9) * (.5 + power * .06), sin(a) * power * some(.5, 1)], some(.7, 1.3), some(.24, .5), 'plate', { shape: rnd() < .5 ? 3 : 0 }); } }
flame(p, d) { this.put(p.slice(), add([some(-3, 3), some(-3, 3), some(-3, 3)], d, some(24, 34)), some(.55, .95), some(.6, 1.2), pick(['yellow', 'orange', 'orange', 'magenta', 'yellow']), { heavy: -9, glow: .9 }); }
step(dt, pace, pile, plate) {
this.l = this.l.filter((b) => (b.t += dt) < b.life);
this.l.forEach((b) => {
b.v[1] -= b.heavy * dt; b.p[0] += (b.v[0] - pace) * dt; b.p[1] += b.v[1] * dt; b.p[2] += b.v[2] * dt; if (b.p[1] < .3 && b.v[1] < 0) { b.p[1] = .3; b.v[1] *= -.35; b.v[0] *= .5; b.v[2] *= .5; }
const k = b.size * min(1, (1 - b.t / b.life) * 2.2), q = spin(b.w[0], b.w[1], b.w[2], b.t * b.s); pile[b.shape].put(0, b.p[0], b.p[1], b.p[2], b.shape === 3 ? k * .7 : k, b.shape === 3 ? k * .24 : k * .6, b.shape === 3 ? k * .7 : k, q, b.c === 'plate' ? plate : BOX[b.c], b.glow);
});
}
}
function rope(pile, a, b, len, c, r, wave) {
const d = size3(sub(b, a)), sag = sqrt(max(0, 3 * d * (len - d) / 8)), n = len > 20 ? 14 : 9; let from = a;
for (let i = 1; i <= n; i++) {
const t = i / n, p = mix3(a, b, t); p[1] = max(.35, p[1] - 4 * min(sag, 14) * t * (1 - t)); if (wave) p[1] += sin(t * PI * 2) * sin(wave[1]) * wave[0];
const s = sub(p, from), l = size3(s), m = mix3(from, p, .5); pile[1].put(0, m[0], m[1], m[2], r, l / 2 + r * .4, r, arc([0, 1, 0], unit(s)), BOX[c], 0); from = p;
}
}
function* wait(s) { while (s > 0) s -= yield; }
function* over(s, f) { for (let t = 0; t < s;) { const dt = yield; t += dt; f(min(1, t / s), dt, t); } }
class Car extends Kit {
constructor(world) { super(world.stage, world.stage.group(), CAR, 1.3); this.w = world; this.v = [0, 0, 0]; this.p = [60, 60, 40]; this.a = [0, 0, 0]; this.yaw = PI; this.goal = () => [0, 30, 0]; this.f = .4; this.look = null; this.wave = this.tap = this.loop = this.nodding = 0; this.neck = new Spring(0, 1.5, .85); this.up = new Spring(0, 1.7, .7); this.stage.groups[this.stage.groups.length - 1].piles.forEach((p) => p.send()); this.group = this.stage.groups[this.stage.groups.length - 1]; }
flip() { if (!this.loop) this.loop = 1; }
go(goal, f, look) { this.goal = goal; this.f = f || .4; this.look = look || null; }
step(dt) {
this.t += dt; const t = this.t, to = this.goal(dt), w = TAU * this.f, dome = this.stage.clear.piles[4], tau = min(1, dt * 5);
const away = this.w.around(this.p, this.v, 13, .55, this); for (let i = 0; i < 3; i++) { const a = clamp((to[i] - this.p[i]) * w * w - 1.7 * w * this.v[i], -110, 110) + away[i]; this.v[i] += a * dt; this.p[i] += this.v[i] * dt; this.a[i] += (a - this.a[i]) * tau; }
this.p[1] = max(4, this.p[1]);
const at = this.look && this.look(), vx = this.v[0] + this.w.pace.x * .7, h = at ? atan2(-(at[2] - this.p[2]), at[0] - this.p[0]) : hypot(vx, this.v[2]) > 2 ? atan2(-this.v[2], vx) : this.yaw, turnBy = ((h - this.yaw + PI) % TAU + TAU) % TAU - PI; this.yaw += turnBy * min(1, dt * 2.6);
const side = -sin(this.yaw) * this.a[0] - cos(this.yaw) * this.a[2], ahead = cos(this.yaw) * this.a[0] - sin(this.yaw) * this.a[2]; this.bank = (this.bank || 0) + (clamp(-side * .02 - turnBy * .22, -.7, .7) * (this.level || 1) - (this.bank || 0)) * min(1, dt * 4); this.dive = (this.dive || 0) + (clamp(-ahead * .008 + this.v[1] * .012, -.35, .35) - (this.dive || 0)) * min(1, dt * 4);
this.loop = max(0, this.loop - dt / 1.1); this.q = qmul(way(this.yaw, this.dive + sin(t * 1.7) * .02), spin(1, 0, 0, this.bank + ease(this.loop) * TAU)); const lift = sin(t * 2.1) * .25, p = this.p; this.p = [p[0], p[1] + lift, p[2]];
const big = 1.22; this.put(0, 0, 0, 0); this.put(1, -.7, .3, 0, null, 0, 1, big); const see = this.see ? turn(back(this.q), sub(this.see(), this.p)) : [1, 0, 0], side2 = atan2(see[2], see[0]), far = abs(side2); this.neck.to = far < 1.35 ? side2 : sign(side2) * 1.35 * clamp((PI - far) / .5, 0, 1); this.neck.step(dt);
this.nodding += ((this.tap > 0 ? 1 : 0) - this.nodding) * min(1, dt * 8); this.put(2, -.7, 1.84, 0, qmul(spin(0, 1, 0, -this.neck.x), spin(0, 0, 1, -.14 * this.nodding + sin(t * 1.3) * .03)), 0, 1, big);
this.wave = max(0, this.wave - dt); this.tap = max(0, this.tap - dt); this.up.to = this.wave > 0 ? 1 : 0; const up = this.up.step(dt);
this.put(3, -.6, 1.6, 1.04, qmul(spin(0, 0, 1, mix(-.25, 1.35, up)), spin(0, 1, 0, -.1 - sin(t * 13) * .5 * up)), 0, 1, big); this.put(4, -.6, 1.6, -1.04, qmul(spin(0, 1, 0, -.35), spin(0, 0, 1, -.25 + abs(sin(t * 16)) * .22 * this.nodding)), 0, 1, big);
this.put(5, .95, 1.5, -.15, spin(0, 0, 1, .45), 0, this.tap > 0 ? 2.4 : 1, 1.1);
const m = this.at(-.1, .5, 0), k = this.k; dome.put(0, m[0], m[1], m[2], 2.7 * k, 3 * k, 2.25 * k, this.q, BOX.white, -.07);
if (rnd() < dt * 13) this.w.bits.put(this.at(-5.6, .1, some(-.4, .4)), add(this.v.map((x) => x * .3), turn(this.q, [-1, 0, 0]), 9), some(.5, .8), some(.3, .5), pick(['sky', 'white', 'yellow', 'orange']), { shape: 3, heavy: 3 }); this.p = p;
}
}
class Set_ {
constructor(world, i, def) { this.w = world; this.i = i; this.def = def; this.x = 0; this.z = [0, -7, 5, -5, 3][i]; this.group = world.stage.group(); this.crew = []; this.ropes = []; this.hull = []; this.body = new Beast(world.stage, def, 0, this.z); this.ready = false; }
*build() {
const m = yield* sculpt(this.def), b = this.body, byName = {}, pivots = {}; m.names.forEach((n, i) => { byName[n] = b.slot[i]; pivots[n] = this.def.bones[n].slice(1); });
const hull = {}; this.tail = this.nose = this.back = this.high = 0;
m.boxes.forEach((o) => { const x = pivots[m.names[o[0]]][0] + o[1], h = hull[o[0]] = hull[o[0]] || { i: o[0], lo: [99, 99, 99], hi: [-99, -99, -99], was: [0, 0, 0], v: [0, 0, 0] }; this.tail = max(this.tail, -x); this.nose = max(this.nose, x); const y = pivots[m.names[o[0]]][1] + o[2]; this.high = max(this.high, y); if (x < 0) this.back = max(this.back, y); for (let j = 0; j < 3; j++) { h.lo[j] = min(h.lo[j], o[1 + j] - o[4 + j]); h.hi[j] = max(h.hi[j], o[1 + j] + o[4 + j]); } }); this.hull = Object.values(hull); yield; furnish(this.w.stage, this.group, b.slot, m); furnish(this.w.stage, this.group, byName, null, this.def.parts, pivots); yield; this.make(); yield; this.group.piles.forEach((p) => p.send()); this.ready = true;
}
add(k) { this.crew.push(k); return k; }
tie(a, b, len, c, r, winch) { const o = { a, b, len, c: c || 'orange', r: r || .17, wave: [0, 0], was: 0, winch }; this.ropes.push(o); return o; }
place(x) { const d = x - this.x; if (!d) return; this.x = x; const b = this.body; b.x += d; b.X += d; b.feet.forEach((f) => { f.p[0] += d; if (f.from) f.from[0] += d; }); this.hull.forEach((h) => { h.was[0] += d; }); this.crew.forEach((c) => { c.p[0] += d; }); if (this.moved) this.moved(d); }
step(dt) {
const W = this.w, b = this.body, live = W.stage.live.piles; b.step(dt, W.pace.x); this.hull.forEach((h) => { const p = b.P[h.i]; for (let j = 0; j < 3; j++) { h.v[j] = clamp((p[j] - h.was[j]) / dt, -50, 50); h.was[j] = p[j]; } }); if (this.each) this.each(dt);
if (b.fallen) W.thud([b.fallen.p[0], 0, b.fallen.p[2]], this.def.gait.weight * (b.def === APE ? .3 : 1), this);
this.crew.forEach((c) => c.step(dt)); const out = step01(this.group.grow, .74, 1); if (out) this.ropes.forEach((r) => { const p = r.a(), q = mix3(p, r.b(), out), d = size3(sub(q, p)), pull = max(0, d - r.len * .97); if (pull > .1) { if (r.was > .5) r.wave = [.55, 0]; r.was = 0; } else r.was += dt; r.wave[0] *= exp(-dt * 3.4); r.wave[1] += dt * 34; rope(live, p, q, r.winch ? min(r.len, d * 1.012 + .22) : mix(d, r.len, out), r.c, r.r * (1 - this.group.fade), r.wave[0] > .02 ? r.wave : null); });
}
busy(v) { this.crew.forEach((c) => { c.busy = v; }); }
}
class Reach extends Mover {
constructor(...a) { super(...a); this.goal = null; this.tip = [8, 10, 0].map((v) => new Spring(v, .9, .85)); this.hand = new Spring(.2, 1.4, .8); }
draw(dt) {
const to = this.goal ? turn(back(this.q), sub(this.goal(), this.p)).map((v) => v / this.k) : [8, 10, 0]; this.tip.forEach((s, i) => { s.to = to[i]; s.f += ((this.goal ? 1.5 : .8) - s.f) * min(1, dt * 4); s.step(dt); }); this.hand.to = this.goal ? 1.5 : .2; this.hand.step(dt);
const d = sub(this.tip.map((s) => s.x), [-2.4, 4.2, 0]), a = atan2(-d[2], d[0]), [K, A] = knee([0, 0, 0], [hypot(d[0], d[2]), d[1], 0], 12, 10.4, [-.4, 1, 0]), qa = spin(0, 1, 0, a), at = (p) => add([-2.4, 4.2, 0], turn(qa, p));
this.put(0, 0, 0, 0, null, this.roll); this.put(1, -2.4, 2.9, 0, qa); this.put(2, ...at([0, 0, 0]), qmul(qa, spin(0, 0, 1, atan2(K[1], K[0])))); this.put(3, ...at(K), qmul(qa, spin(0, 0, 1, atan2(A[1] - K[1], A[0] - K[0])))); this.put(4, ...at(A), qmul(qa, spin(0, 0, 1, this.hand.x)));
this.head(5, 3, 4.5, 0); this.lamp(6, this.busy);
}
}
class Tug extends Mover { draw() { this.put(0, 0, 0, 0, null, this.roll); this.head(1, -.7, 3, 0); this.lamp(2, this.busy); } hook() { return this.at(-4.6, 3, 0); } }
class Dog extends Mover {
draw(dt) {
const v = this.w.pace.x + this.x.v, w = min(1, abs(v) / 5), c = this.gone = (this.gone || 0) + dt * (3 + abs(v) * 1.05), up = 2.55 + abs(sin(c)) * .22 * w, sit = this.down = (this.down || 0) + ((this.sit || 0) - (this.down || 0)) * min(1, dt * 5); this.p = add(this.p, [0, up * this.k - sit * 1, 0]); this.put(0, 0, 0, 0, spin(0, 0, 1, sin(c * 2) * .03 * w + sit * .5));
[[1.25, .8, 0], [1.25, -.8, PI], [-1.25, .8, PI], [-1.25, -.8, 0]].forEach(([x, z, o], i) => { const s = sin(c + o), a = .5 + s * .55 * w + (x < 0 ? sit * .9 : -sit * .3), k = -1.15 - pow(max(0, cos(c + o)), 1.6) * .85 * w - (x < 0 ? sit * .7 : 0), q = spin(0, 0, 1, a), p = add([x, 0, z], turn(q, [0, -1.35, 0])); this.put(1 + i * 2, x, 0, z, q); this.put(2 + i * 2, p[0], p[1], p[2], spin(0, 0, 1, a + k)); });
}
}
class Sound extends Mover {
draw(dt) {
this.on = (this.on || 0) + ((this.play ? 1 : 0) - (this.on || 0)) * min(1, dt * 3); this.disc = (this.disc || 0) + dt * 4.5 * this.on; const b = this.w.beat, p1 = b % 1, k = exp(-p1 * 5) * (1 - exp(-p1 * 24)) * 1.4 * this.on, live = this.w.stage.live.piles[0]; this.put(0, 0, 0, 0, null, this.roll); [1, 2].forEach((i) => this.put(i, -3.4, 4.8, (i === 1 ? .22 : -.22) * k, null, 0, 1, 1 + k * .05)); [3, 4].forEach((i) => this.put(i, -.6, 4.5, 0, null, this.disc));
this.put(5, -2.05, 3.4 + k * .3, 0, qmul(spin(0, 1, 0, 0), spin(0, 0, 1, -k * .3))); this.lamp(6, this.busy);
this.bars = this.bars || [0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < 7; i++) { const h = this.bars[i] += (.25 + this.on * (1.1 + 1.05 * sin(b * PI * (1 + i % 3) + i * 1.9) * (.6 + k)) - this.bars[i]) * min(1, dt * 16), p = this.at(-3.4, 9 + max(.2, h), (i - 3) * .56), c = ['lime', 'lime', 'yellow', 'orange', 'yellow', 'lime', 'lime'][i]; live.put(0, p[0], p[1], p[2], .7, max(.2, h) * this.k, .24, this.q, BOX[c], .25 + .5 * this.on); }
}
}
class Rover extends Mover {
draw(dt) { this.cheer = max(0, (this.cheer || 0) - dt); this.up = this.up || new Spring(0, 1.7, .7); this.up.to = this.cheer > 0 ? 1 : 0; const up = this.up.step(dt); this.put(0, 0, 0, 0, null, this.roll); this.head(1, 0, 3.8, 0); [1, -1].forEach((s, i) => this.put(2 + i, 0, 3.2, s * 1.75, i ? spin(0, 0, 1, -.5) : qmul(spin(0, 0, 1, mix(-.5, 1.25, up)), spin(0, 1, 0, sin(this.t * 11) * .5 * up)))); }
}
const CALM = { dx: 0, dz: 0, up: 0, yaw: 0, lean: 0, roll: 0, turn: 0, nod: 0, tilt: 0, jaw: 0, lid: 0, whip: 0, curl: 0, wag: 1, arms: 0, stiff: 0 }, PACE = 8;
const free = (b) => { b.to(CALM); b.feet.forEach((f) => { f.hold = null; }); };
const VIEWS = [
{ at: [6, 17, 0], yaw: [.86, .42], pitch: [.13, .1], w: [64, 122], h: [48, 50] },
{ at: [2, 21, 0], yaw: [.92, .52], pitch: [.13, .12], w: [70, 126], h: [56, 58], back: 46 },
{ at: [3, 19, 0], yaw: [1.02, .98], pitch: [.12, .1], w: [52, 104], h: [52, 49] },
{ at: [8, 12, 0], yaw: [.88, .5], pitch: [.14, .12], w: [54, 100], h: [42, 42] },
{ at: [4, 25, 0], yaw: [.98, .52], pitch: [.1, .09], w: [74, 140], h: [62, 62] }
];
function* stamp(W, S, i) {
const b = S.body, f = b.feet[i], h = b.take(i), p = h.from, g = h.ground; b.to({ up: 1.2, roll: i % 2 ? .06 : -.06 });
yield* over(.48, (k) => { h.p = [p[0] + 2 * ease(k), mix(p[1], g + 7.5, ease(k)), p[2]]; h.pitch = -.4 * k; }); yield* over(.13, (k) => { h.p = [p[0] + 2, mix(g + 7.5, g, k * k), p[2]]; h.pitch = -.4 * (1 - k); });
f.hold = null; f.p = [h.p[0], g, p[2]]; f.k = 1; b.to({ up: 0, roll: 0 }); b.s.up.v -= 13; W.thud([f.p[0], 0, f.p[2]], 26, S);
}
function rexScene(W, S) {
const b = S.body, H = () => b.P[b.id.head], muzzle = (s) => b.at('head', [26.6, 28.3, 1.1 * s]), tugs = [1, -1].map((s) => S.add(new Tug(W, S, s > 0 ? TUG('yellow', 'orange') : TUG('sky', 'white'), 1.25, 50, 8.5 * s)));
const air = [1, -1].map((s) => S.add(new Flyer(W, S, DRONE(s > 0 ? 'magenta' : 'teal'), 1.5, [33, 38, 12 * s]))), arm = S.add(new Reach(W, S, ARM('orange', 'yellow'), 1.15, -34, 15));
tugs.forEach((t, i) => S.tie(() => t.hook(), () => b.at('chest', [8.8, 16.4, i ? -4.4 : 4.4]), 38)); air.forEach((d, i) => { const s = i ? -1 : 1; d.far = d.long = 14.6; d.tie = () => [muzzle(s), d.far]; d.look = H; S.tie(() => d.at(0, -.8, 0), () => muzzle(s), 30, 'orange', .13, true); d.high = () => { d.long = 27; d.goal = [15, 47.5, 9 * s]; }; }); S.each = (dt) => air.forEach((d) => { d.far += (d.long - d.far) * min(1, dt * (d.long > d.far ? 6 : 1.1)); });
S.rest = () => { free(b); tugs.forEach((t, i) => { t.slip = 0; t.go(50, i ? -8.5 : 8.5, .5); }); arm.goal = null; arm.go(-34, 15, .45); air.forEach((d) => { d.goal = d.home.slice(); d.long = 14.6; }); S.busy(0); };
S.act = function* () {
const car = W.car; car.see = H; car.go(() => add(H(), [23 + 3 * sin(W.t), 5 + 2 * sin(W.t * 1.7), 5]), .5);
yield* over(W.calm(2.6), () => b.look(car.p));
W.pace.to = 0; S.busy(1); b.to({ lean: .12, dx: -4, turn: 0, nod: .1 }, 1.3); tugs.forEach((t) => { t.slip = 16; }); yield* wait(.75);
b.to({ jaw: 1, nod: .4, lean: .22, arms: .6 }, 1.6, .6); air.forEach((d) => { d.wild = 1.6; }); W.shake = 1; car.go(W.spot(.86, .5, .84), .9);
yield* over(1.6, (k, dt) => { b.s.tilt.to = sin(k * 60) * .06; if (rnd() < dt * 45) { const m = b.at('head', [30, 24.4, 0]); W.bits.put(m, add([some(-5, 5), some(-5, 5), some(-5, 5)], turn(b.R[b.id.head], [1, 0, 0]), some(20, 34)), .7, some(.2, .5), pick(['white', 'cream', 'lime']), { shape: 3, heavy: 8 }); } });
b.to({ jaw: .3, lean: .1 }, 1.4); air.forEach((d) => { d.wild = 0; d.high(); }); yield* wait(.25);
for (let i = 0; i < 5; i++) { const s = i % 2 ? -1 : 1; b.to({ turn: 1.05 * s, tilt: -.3 * s, nod: -.12, dx: -5 - i * 1.7 }, 2, .55); b.to({ whip: -.35 * s }, 1.2, .6); tugs.forEach((t, j) => { t.x.to = 49 - i * 1.7; t.pitch.to = .16; t.y.v += 5 * (j === i % 2 ? 1 : .3); }); yield* wait(.44); }
b.to({ turn: 0, tilt: 0, nod: 0, whip: 0 }, 1.4); yield* wait(.2); yield* stamp(W, S, 0); yield* wait(.16); yield* stamp(W, S, 1); yield* wait(.3); air.forEach((d) => { d.goal = [30, 44.5, d.home[2] * 1.15]; });
car.go(W.spot(-.5, .56, .74), .62); yield* wait(.5); yield* W.tell(arm);
arm.go(20, 17, .62); b.to({ turn: .5, nod: -.2, jaw: 0 }); tugs.forEach((t) => { t.slip = 0; t.pitch.to = 0; }); yield* wait(1.15);
arm.goal = () => add(b.at('jaw', [22.6, 21.2, .6]), [sin(W.t * 15) * 1.2, 0, cos(W.t * 15) * .3]); yield* wait(.55);
b.to({ lid: 1, turn: .28, nod: .22, tilt: .4, jaw: .2, lean: -.02, dx: -4 }, .9, .85); W.close([12, 19, 4], 1.42); b.to({ wag: 3 }); S.busy(0);
const h = b.take(0), p = h.from; let ground = p[1];
yield* over(3.6, (k, dt, t) => { const up = step01(k, 0, .12) * (1 - step01(k, .92, 1)), kick = max(0, sin(t * 20)); ground += (h.ground - ground) * min(1, dt * 6); h.p = [p[0] - 1.4 * up, ground + up * (1.2 + 2.6 * kick * kick), p[2] + .6 * up]; h.pitch = -.35 * up; h.heel = -.3 * up; if (sin(t * 20) < -.9 && rnd() < .5) W.bits.dust([p[0], 0, p[2]], 1, 4); });
S.rest(); W.close(); W.pace.to = PACE; car.wave = 3.4; W.past(.64, .3, .8, .7); yield* over(3.2, () => b.look(car.p, '', .5)); b.to(CALM);
};
}
function dragonScene(W, S) {
const b = S.body, tags = ['A', 'B', 'C'], H = () => b.P[b.id.headB], mouth = (g) => b.at('head' + g, [25.6, 33.9, { A: 4.4, B: 0, C: -4.4 }[g]]), wingAt = (s, n) => b.at('wing' + n + 2, [3.4, 19.6, 16 * s]);
const tugs = [1, -1].map((s) => S.add(new Tug(W, S, s > 0 ? TUG('lime', 'yellow') : TUG('orange', 'white'), 1.25, 45, 8.5 * s))), box = S.add(new Sound(W, S, SOUND('sky', 'magenta'), 1.35, -42, 25));
const air = [[-11, 43, 24], [-6, 45, -24], [12, 48, 16], [16, 49, -18]].map((p, i) => S.add(new Flyer(W, S, DRONE(['yellow', 'sky', 'orange', 'lime'][i]), 1.45, p)));
tugs.forEach((t, i) => S.tie(() => t.hook(), () => b.at('chest', [3, 11.6, i ? -3.4 : 3.4]), 38));
air.forEach((d, i) => { const s = i % 2 ? -1 : 1, at = i < 2 ? () => wingAt(s, s > 0 ? 'L' : 'R') : () => b.at(i > 2 ? 'headC' : 'headA', [18.8, 36.9, 4.4 * s]); const l = i < 2 ? 34 : 30; d.tie = () => [at(), l]; d.held = at; d.high = 0; d.look = H; S.tie(() => d.at(0, -.8, 0), at, l + .3, 'orange', .13, true); });
b.set({ wing: 0, flap: 0, beat: 0 }); S.heads = tags;
S.each = (dt) => {
const o = box.on || 0, beat = W.beat; S.now = (S.now || 0) + ((S.rate || 0) - (S.now || 0)) * min(1, dt * 4); b.s.beat.x = b.s.beat.to = b.s.beat.x + dt * S.now;
if (o > .02) { tags.forEach((g, i) => { b.s['nod' + g].x += cos((beat - i * .08) * TAU) * o * dt * 3.1; b.s['turn' + g].x += sin(beat * PI / 2 + i * 1.1) * o * dt * 1.5; }); tugs.forEach((t) => { t.nod.to = cos(beat * TAU) * .24 * o; }); }
air.forEach((d, i) => { if (i > 1) { const p = sub(d.held(), [S.x, 0, S.z]), k = min(1, dt * 1.4); d.home = [d.home[0] + (p[0] - d.home[0]) * k, (i > 2 ? 50 : 47) + max(0, b.s.up.x), d.home[2] + (p[2] - d.home[2]) * k]; } const g = d.goal = add(d.home, [0, sin(beat * PI + i) * 1.6 * o, cos(beat * PI / 2) * 2.4 * o]); const w = i < 2 ? clamp(b.v('wing'), 0, 1) : 0, s = i % 2 ? -1 : 1; d.high += (d.held()[1] + (i < 2 ? 15 + 7 * w : 13) - d.high) * min(1, dt * 3); g[1] = max(g[1], d.high); g[2] = mix(g[2], 8.5 * s, w); });
if (S.fly) b.feet.forEach((f, i) => { const l = f.l, up = max(0, b.s.up.x - 1), h = f.hold || b.take(i); h.k = min(1, (h.k || 0) + dt * 1.8); h.p = mix3(h.from, add([b.X, 0, b.Z], turn(b.Y, [l.home[0] - min(2.4, up * .4) + sin(b.t * 4 + i * 2) * min(1, up * .2), l.home[1] + up, l.home[2]])), ease(h.k)); h.pitch = -.7 * min(1, up / 4); h.heel = -.3 * min(1, up / 4); });
};
tags.forEach((g) => b.set({ ['nod' + g]: 0, ['turn' + g]: 0, ['jaw' + g]: 0, ['tilt' + g]: 0, ['lid' + g]: 0 }));
const apart = { turn: { A: .62, B: .05, C: -.55 }, nod: { A: .1, B: -.24, C: .06 } }, heads = (o) => tags.reduce((a, g) => { for (const k in o) a[k + g] = o[k] + (apart[k] ? apart[k][g] : 0); return a; }, {});
S.rest = () => { S.fly = false; free(b); b.to({ wing: 0, flap: 0 }); b.to(heads({ nod: 0, turn: 0, jaw: 0, tilt: 0, lid: 0 })); S.rate = 0; box.play = false; box.go(-42, 25, .45); tugs.forEach((t, i) => { t.slip = 0; t.nod.to = 0; t.go(45, i ? -8.5 : 8.5, .5); t.pitch.to = 0; }); air.forEach((d) => { d.goal = d.home.slice(); }); S.busy(0); };
S.act = function* () {
const car = W.car; car.see = H; car.go(() => add(H(), [24, 5 + 2 * sin(W.t), 9 * cos(W.t * .8)]), .5);
yield* over(W.calm(2.4), () => { b.look(car.p, 'A'); b.look(air[2].p, 'B'); b.look(tugs[1].p, 'C'); });
W.pace.to = 0; S.busy(1); b.to({ wing: 1 }, .9, .7); b.to({ lean: .1, dx: -2 }); b.to(heads({ nod: .25, jaw: .5 }), 1.2); tugs.forEach((t) => { t.slip = 16; }); yield* wait(1);
b.to({ flap: .74 }, .8); S.rate = .84; S.fly = true; W.close([5, 29, 0], .8); W.shake = .6; car.go(W.spot(-.66, .5, .8), .7);
yield* over(2.1, (k, dt) => { b.s.up.to = 11 * ease(k) + sin(b.s.beat.x * TAU) * -1; b.s.up.f = .8; b.s.lean.to = .16; tugs.forEach((t, i) => { t.pitch.to = .5 * ease(k); t.x.to = 45 - 5 * k; t.y.to = 2.4 * ease(k); }); if (rnd() < dt * 30) W.bits.dust([b.X + some(-14, 8), 0, S.z + some(-22, 22)], 1, 14); });
for (let i = 0; i < 3; i++) { const g = tags[[1, 0, 2][i]]; b.to({ ['jaw' + g]: 1, ['nod' + g]: .3, ['turn' + g]: [0, .7, -.7][i] }, 2, .7); W.shake = .5; yield* over(.95, (k, dt, t) => { b.s.up.to = 11 - sin(b.s.beat.x * TAU); const d = turn(b.R[b.id['head' + g]], [1, .18, 0]); for (let n = dt * 75; n > rnd(); n--) W.bits.flame(mouth(g), d); }); b.to({ ['jaw' + g]: .2, ['nod' + g]: apart.nod[g] }); }
car.go(W.spot(-.6, .4, .68), .8); yield* over(.6, () => { b.s.up.to = 10.6 - sin(b.s.beat.x * TAU); }); yield* W.tell(box); box.play = true; box.go(17, 22, .6);
yield* over(1.5, () => { b.s.up.to = 8.6 - sin(b.s.beat.x * TAU); tags.forEach((g) => b.look(box.p, g, .8)); }); S.rate = .62; b.to({ flap: .4 }); b.to(heads({ jaw: 0 }));
yield* over(1.5, (k) => { b.s.up.to = 8.6 * (1 - ease(k)); tugs.forEach((t) => { t.pitch.to = .5 * (1 - k); t.y.to = 1.6 * (1 - k); t.slip = 0; }); }); S.fly = false; b.feet.forEach((f) => { f.hold = null; f.k = 1; }); W.thud([b.X, 0, S.z], 24, S); W.close(); b.s.up.v -= 9; b.to({ up: 0, lean: 0, wing: .25, flap: 0, dx: 0 }); S.rate = 0; S.busy(0);
b.to(heads({ turn: 0, nod: 0 })); yield* wait(2.6); b.to(heads({ lid: .5, jaw: .15 })); car.wave = 3; W.past(.66, .46, .8, .7); W.pace.to = PACE; box.go(19, 22, .5); yield* wait(3.6); S.rest();
};
}
const BUNCH = [[[1, 0, .5, 0, .22, .5, .22, 'bark'], ...every([-1.5, -.5, .5, 1.5], (k) => [[1, .35 + abs(k) * .1, -.5, k * .45, .36, .55, .36, 'yellow', 0, spin(0, 0, 1, .35)], [1, .95 + abs(k) * .1, -1.4, k * .62, .36, .6, .36, 'yellow', 0, spin(0, 0, 1, .75)], [1, 1.6, -2, k * .74, .3, .4, .3, 'moss', 0, spin(0, 0, 1, 1.15), 0, .5]])]];
class Carrier extends Mover { draw() { this.put(0, 0, 0, 0, null, this.roll); this.head(1, 15.4, 4.3, 0); this.lamp(2, this.busy); } }
function apeScene(W, S) {
const b = S.body, H = () => b.P[b.id.head], van = S.add(new Carrier(W, S, CARRIER('yellow', 'orange'), 1, 0, 0)), air = [[16, 41, -20], [-14, 41, 19], [-46, 47, 2], [27, 46, 19]].map((p, i) => S.add(new Flyer(W, S, DRONE(['sky', 'magenta', 'yellow', 'lime'][i]), i > 2 ? 1.2 : 1.45, p))), food = S.add(new Kit(W.stage, S.group, BUNCH, 1.7)); let grip = 0, mood = 'sit', given = 0, eaten = 0, left = 1;
air[3].look = H; air.slice(0, 2).forEach((d, i) => { d.look = H; S.tie(() => d.at(0, -.8, 0), () => b.at('chest', i ? [-2.4, 27, 3.4] : [4.4, 24, -3.6]), 34, 'orange', .13, true); }); [[11, 7], [11, -7], [-11, 7], [-11, -7]].forEach(([x, z]) => S.tie(() => van.at(x, 5.2, z), () => b.at('chest', [sign(x) * 5, 13.2, sign(z) * 5]), 11.5, 'grey', .2));
const hands = [1, -1].map((s) => ({ s, at: [0, 0, 0].map((v) => new Spring(v, 2.4, .7)), goal: null })), floorAt = (l) => add([b.X, b.y, b.Z], turn(b.Y, l.home)); b.set({ twist: 0, chest: 0, chestRoll: 0 }); b.s.stiff.to = 1;
food.step = (dt) => { const d = air[2]; if (grip) given = min(1, given + dt * 4); left += ((grip || !given ? 1 - eaten : 0) - left) * min(1, dt * 9); if (!grip && given && left < .04) given = left = 0; const k = ease(given); food.p = mix3(d.at(0, -1.3, 0), b.at('handL', [7, 1.4, 9.8]), k); const h = b.R[b.id.handL], q = UP.map((v, i) => mix(v, h[i] * (h[3] < 0 ? -1 : 1), k)), l = hypot(...q); food.q = q.map((v) => v / l); food.put(0, 0, 0, 0, null, 0, 1, max(0, left)); };
S.each = (dt) => {
b.y = 4 + van.y.x; b.s.roll.to = sin(b.t * 9) * .02 * W.shake;
b.feet.forEach((f, i) => { const h = f.hold || (f.hold = {}); if (i < 2) { h.p = floorAt(f.l); return; } const n = hands[i - 2], aim = n.goal ? n.goal(n.s) : add(floorAt(f.l), [0, .2, 0]), side = n.goal ? [-.5, -.35, n.s] : [-1, .1, .35 * n.s]; if (n.was !== n.goal) { n.was = n.goal; n.old = n.to || aim; n.out = n.side || side; n.k = 0; n.pace = n.f > 4.8 ? 5.5 : clamp(68 / (size3(sub(aim, n.old)) + 1), 2.3, 5.5); }
n.k = min(1, (n.k || 0) + dt * n.pace); const e = ease(n.k), to = n.to = mix3(n.old, aim, e); n.side = mix3(n.out, side, e); n.loose = (n.loose || 0) + ((n.goal ? 1 : 0) - (n.loose || 0)) * min(1, dt * 8); n.at.forEach((s, j) => { if (n.fresh === undefined) s.x = to[j]; s.to = to[j]; s.f += ((n.f || 2.4) - s.f) * min(1, dt * 12); s.step(dt); }); n.fresh = 1; h.p = n.at.map((s) => s.x); h.pole = turn(b.Y, n.side); h.pitch = n.pitch || 0; h.loose = n.loose; });
};
S.rest = () => { b.to(Object.assign({}, CALM, { stiff: 1, twist: 0, chest: 0, chestRoll: 0 })); hands.forEach((h) => { h.goal = null; h.f = 0; h.pitch = 0; }); grip = eaten = 0; van.go(0, 0); van.slip = 0; air.forEach((d) => { d.goal = d.home.slice(); d.tie = null; }); S.busy(0); mood = 'sit'; };
S.moved = (d) => { hands.forEach((h) => { h.at[0].x += d; if (h.to) h.to = add(h.to, [d, 0, 0]); if (h.old) h.old = add(h.old, [d, 0, 0]); }); };
const chest = (s, k) => mix3(b.at('chest', [13, 18.4, 10 * s]), b.at('chest', [9.4, 20.4, 6.4 * s]), k);
S.act = function* () {
const car = W.car; car.see = H; car.go(() => add(H(), [24, 1 + 2 * sin(W.t), -9]), .5); yield* over(W.calm(2.4), () => b.look(car.p));
W.pace.to = 0; S.busy(1); b.to({ chest: .16, nod: .25, jaw: .9, lean: .05, up: 1.4 }, 1.4, .6); W.shake = .5; yield* wait(.5); let hit = [0, 0]; car.go(W.spot(.7, .5, .86), .8);
hands.forEach((h, i) => { h.f = 4.6; h.goal = (s) => { const w = sin(W.t * 17 + i * PI); if (w > .96 && !hit[i] && h.k > .9) { hit[i] = 1; W.shake = max(W.shake, .55); van.y.v += 4; b.s.chest.v -= .5; } if (w < 0) hit[i] = 0; return chest(s, .5 + .5 * w); }; }); yield* over(2.4, () => { b.s.tilt.to = sin(W.t * 8) * .1; });
hands[1].goal = null; b.to({ jaw: .25, chest: 0, nod: .1, tilt: 0 }); const d = air[3]; d.goal = [16.5, 34, 9]; yield* over(.9, () => b.look(d.p)); hands[0].f = 2.6; hands[0].goal = (s) => b.at('chest', [2, 27, 15 * s]); b.to({ twist: .35 }, 1.6); yield* wait(.4);
hands[0].f = 5; hands[0].goal = () => add(d.p, [0, -1, -1]); b.to({ twist: -.45 }, 2.4, .6); yield* wait(.2); d.v = [46, 22, 26]; d.wild = 1.7; W.shake = .7; van.y.v += 7; for (let i = 0; i < 8; i++) W.bits.put(d.p.slice(), [some(-14, 22), some(4, 20), some(-14, 18)], .9, .4, pick(['sky', 'white', 'yellow']), { shape: 3 }); hands[0].goal = (s) => b.at('chest', [15, 21, -2 * s]); yield* wait(.45); d.goal = d.home.slice();
hands.forEach((h) => { h.f = 3.4; h.goal = (s) => add(floorAt(h.s > 0 ? b.legs[2] : b.legs[3]), [1, 7 * max(0, sin(W.t * 9)), 0]); }); b.to({ twist: 0, chest: -.12, jaw: .6 }); let low = 0; yield* over(1.5, () => { const w = sin(W.t * 9); if (w < 0 && !low) { low = 1; W.thud([b.X + 6, 0, b.Z], 13, S); van.y.v += 13; } if (w > 0) low = 0; }); hands.forEach((h) => { h.goal = null; h.f = 0; });
car.go(W.spot(-.6, .44, .72), .7); yield* W.tell(air[2]); const f = air[2]; f.look = H; f.goal = [17, 39, 12]; b.to({ jaw: 0, chest: .04 });
yield* over(1.9, () => b.look(add(f.p, [0, -3, 0]))); hands[0].f = 1.5; hands[0].goal = () => add(f.p, [-1, -4.5, 0]); b.to({ up: 1.6, chest: .08 }); yield* wait(.85); grip = 1; W.close([7, 23, 2], 1.4); f.goal = [-40, 56, -20]; S.busy(0); b.to({ up: 0, chest: 0 });
hands[0].goal = () => add(b.at('head', [13.4, 23.2, 8.4]), [0, sin(W.t * 7) * .5, 0]); b.to({ nod: -.1, turn: .12, lid: .35 }, 1); yield* wait(.7); yield* over(2.6, (k, dt) => { eaten = floor(k * 4 + .2) / 4; b.s.jaw.to = .3 + .3 * sin(W.t * 15); if (rnd() < dt * 7) W.bits.put(b.at('head', [10.5, 25.5, 0]), [some(4, 9), some(0, 5), some(-5, 5)], .8, .24, pick(['yellow', 'cream'])); }); eaten = 1.05; W.pace.to = PACE;
W.close(); b.to({ jaw: 0, lid: 0, nod: .05 }); hands[0].goal = (s) => add(b.at('chest', [9, 27, 13 * s]), [0, 0, sin(W.t * 9) * 2.4]); car.wave = 3.4; W.past(.64, .3, .72, .7); yield* over(3.1, () => b.look(car.p)); S.rest();
};
}
class Leader extends Mover {
draw(dt) { this.sw = this.sw || new Spring(.9, .6, .7); this.el = this.el || new Spring(1.25, .6, .8); this.sw.step(dt); this.el.step(dt); this.put(0, 0, 0, 0, null, this.roll); const q = qmul(spin(0, 1, 0, PI + this.sw.x), spin(0, 0, 1, this.el.x)); this.put(1, -2.6, 4.7, 0, q); this.end = this.at(...add([-2.6, 4.7, 0], turn(q, [18, -.4, 0]))); this.head(2, .3, 3.9, 0); this.lamp(3, this.busy); }
}
function trikeScene(W, S) {
const b = S.body, H = () => b.P[b.id.head], lead = S.add(new Leader(W, S, LEADER('sky', 'yellow'), 1.15, 40, 0)), dogs = [1, -1].map((s) => S.add(new Dog(W, S, DOG(s > 0 ? 'yellow' : 'lime'), 1.35, 13, 14 * s))), fern = S.add(new Kit(W.stage, S.group, FERN, 1.35)), fp = [0, 0, 0].map(() => new Spring(0, .9, .22)); let first = true; S.moved = (d) => { fp[0].x += d; };
fern.step = (dt) => { const e = lead.end || [0, 9, 0]; fp.forEach((s, i) => { const to = e[i] - (i === 1 ? 7.5 : 0); if (first) s.x = to; s.to = to; s.step(dt); }); first = false; fern.p = fp.map((s) => s.x); fern.q = arc([0, 1, 0], unit(sub(e, fern.p))); fern.put(0, 0, 0, 0); };
S.tie(() => lead.end || [0, 9, 0], () => fern.at(0, 0, 0), 7.6, 'grey', .12); dogs.forEach((d, i) => S.tie(() => d.at(-.4, .7, 0), () => b.at('chest', [4.6, 11.4, i ? -4.6 : 4.6]), 13, 'orange', .14));
S.rest = () => { free(b); lead.slip = 0; lead.go(40, 0, .5); lead.pitch.to = 0; lead.sw && (lead.sw.to = 1.3, lead.el.to = 1.15); dogs.forEach((d, i) => { d.sit = 0; d.go(13, i ? -14 : 14, .5); }); S.busy(0); };
S.act = function* () {
const car = W.car; car.see = H; car.go(() => add(H(), [15, 17 + 2 * sin(W.t), 2]), .5); lead.sw.to = 1.3; lead.el.to = 1.15; yield* over(W.calm(2.6), () => b.look(car.p));
W.pace.to = 0; S.busy(1); b.to({ turn: 0, nod: -.32, lean: -.03 }, 1.2); yield* wait(.5);
const f = b.feet[2]; for (let i = 0; i < 3; i++) { const h = b.take(2), p = h.from; yield* over(.24, (k) => { h.p = [p[0] + 2.4 * ease(k), mix(p[1], h.ground, k) + 1.8 * sin(k * PI), p[2]]; }); yield* over(.3, (k, dt) => { h.p = [p[0] + 2.4 - 2.4 * ease(k), h.ground, p[2]]; if (rnd() < dt * 40) W.bits.dust([p[0] - 2, 0, p[2]], 1, 8, -1); }); f.hold = null; }
car.go(W.spot(-.52, .6, .8), .7);
for (let i = 0; i < 2; i++) { b.to({ dx: 13 + i * 5, nod: -.36, whip: .3 }, 1.35, .8); yield* wait(.42); W.shake = .9; W.thud([S.x + 33 + i * 6, 0, S.z], 17, S); lead.x.v += 26; lead.x.to = 47 + i * 7; lead.pitch.v -= 4.5; lead.y.v += 15; lead.slip = 22; b.s.dx.v -= 9; dogs.forEach((d) => { d.x.to = 13 + 8 * i; d.y.v += 11; }); b.to({ jaw: .8, nod: .3 }, 2); yield* wait(.55); b.to({ dx: 4 + i * 5, jaw: 0, nod: -.3 }, .9); yield* wait(.75); }
b.to({ nod: -.1, turn: .4 }); yield* W.tell(lead); lead.slip = 0; lead.go(49.5, 0, .5); lead.el.to = .78; lead.sw.to = 0; dogs.forEach((d) => { d.sit = 1; }); yield* wait(1); W.close([20, 11, 2], 1.2);
yield* over(3.4, (k, dt, t) => { lead.sw.to = sin(t * 2.4) * .34 * (1 - k * .5); b.look(fern.p, '', 1); }); b.to({ lid: .25, wag: 3 }); S.busy(0); dogs.forEach((d) => { d.sit = 0; }); W.close(); W.pace.to = PACE; b.to({ dx: 7 }, .5); car.wave = 2.4; W.past(.1, .62, 1, .6);
yield* over(4.2, (k, dt, t) => { b.look(fern.p, '', 1); b.s.jaw.to = t % 1.5 < .32 ? 1 : 0; b.s.dx.to = 7 + (t % 1.5 < .32 ? 3.4 : 0); }); S.rest();
};
}
function longScene(W, S) {
const b = S.body, H = () => b.P[b.id.head], nose = () => b.at('head', [39.4, 45.4, 0]), air = [[46, 52, 12], [44, 54, -14]].map((p, i) => S.add(new Flyer(W, S, DRONE(i ? 'orange' : 'yellow'), 1.4, p))), cloth = S.add(new Kit(W.stage, S.group, [[[0, 0, -1.6, 0, .14, 1.4, 1.5, 'white'], [0, 0, -.1, 0, .2, .16, 1.6, 'magenta']]], 1.4)), scout = S.add(new Rover(W, S, ROVER('orange', 'yellow', helmet), 1.15, 40, 9)), scout2 = S.add(new Rover(W, S, ROVER('magenta', 'white'), 1.15, 44, -8));
const camp = S.add(new Kit(W.stage, S.group, [[[0, 0, 0, 0, 8.6, .36, 4.6, 'tan'], ...every([-8.2, -2.7, 2.7, 8.2], (x) => sides((s) => [[1, x, 1.3, 4.3 * s, .16, 1, .16, 'bark']])), ...sides((s) => [[0, 0, 2.2, 4.3 * s, 8.4, .12, .12, 'orange'], [0, -7.5, -1.6, 4 * s, .9, 1.4, .5, 'orange'], [0, 7.5, -1.6, 4 * s, .9, 1.4, .5, 'orange']]), ...every([0, 1, 2, 3, 4], (i) => [[0, -4.6, .75 + i * .8, 0, 2.6, .4, 3 - i * .62, i % 2 ? 'white' : 'magenta']]), [0, -1.95, 1.2, 0, .06, .8, .8, 'ink'], [1, 7.6, 3.6, 0, .14, 3.4, .14, 'grey'], [0, 6.2, 6, 0, 1.4, .8, .1, 'yellow'], [0, 6.2, 6, 0, .5, .3, .13, 'orange'], [1, 1.2, .7, -2.6, .7, .4, .7, 'grey'], [1, 1.2, 1.15, -2.6, .5, .1, .5, 'orange', .9]]], 1)), riders = [[3.4, 1.6, 'sky', 'white'], [5.6, -2, 'lime', 'yellow']].map(([x, z, c, d], i) => { const r = S.add(new Rover(W, S, ROVER(c, d), .95, 0, 0)); r.seat = [x, z]; r.step = function (dt) { this.t += dt; [this.y, this.face, this.nod].forEach((s) => s.step(dt)); if (this.y.x < 0) { this.y.x = 0; this.y.v *= -.3; } this.p = camp.at(x, .4 + this.y.x, z); this.q = qmul(camp.q, spin(0, 1, 0, i ? .5 : -.5)); this.draw(dt); }; return r; });
camp.step = () => { camp.p = b.at('hips', [-5.5, 29.4, 0]); camp.q = b.R[b.id.hips]; camp.put(0, 0, 0, 0); }; S.crew.splice(S.crew.indexOf(camp), 1); S.crew.unshift(camp); let wipe = false, open = 0;
cloth.step = (dt) => { const d = air[0]; open += ((wipe ? 1 : 0) - open) * min(1, dt * 8); cloth.p = d.at(0, -1, 0); cloth.q = UP; cloth.put(0, 0, 0, 0, null, 0, 1, open < .02 ? 0 : open); }; air.forEach((d) => { d.look = H; });
S.rest = () => { free(b); wipe = false; air.forEach((d) => { d.goal = d.home.slice(); }); scout.go(40, 9); scout2.go(44, -8); S.busy(0); };
S.act = function* () {
const car = W.car; car.see = H; car.go(W.spot(-.42, .52, .9), .5); car.see = () => riders[0].p; riders.forEach((r) => { r.cheer = 2.4; }); car.wave = 2; yield* wait(W.calm(2.6));
const d = air[0]; d.goal = [44, 47, 2]; b.look(d.p); yield* over(1.6, () => b.look(d.p, '', .9)); W.pace.to = 0; S.busy(1); b.to({ nod: .5, jaw: .35, lid: .6, turn: 0, lean: .03 }, .8); W.close([22, 34, 0], 1.32); yield* over(1.5, (k) => { b.s.nod.to = .35 + .4 * k; b.s.tilt.to = sin(k * 40) * .05 * k; });
b.to({ nod: -.75, jaw: 1, lid: 1, lean: -.03 }, 2.6, .55); yield* wait(.13); W.close(); W.shake = 1; air.forEach((a, i) => { a.wild = 2.4; a.goal = [80, 50, i ? -30 : 28]; }); riders.forEach((r) => { r.y.v += 17; });
yield* over(.5, (k, dt) => { const push = max(0, .16 - k * .5) / .16 * dt / .08; air.forEach((a, i) => { a.v = add(a.v, [70, 16, i ? -34 : 30], push); }); [scout, scout2].forEach((r) => { r.x.v += 40 * push; r.y.v += 16 * push; }); car.v = add(car.v, [-20, 16, 26], push); for (let n = dt * 120; n > rnd(); n--) W.bits.put(nose(), [some(24, 50), some(-16, 10), some(-15, 15)], some(.6, 1.1), some(.2, .42), pick(['sky', 'white', 'white', 'lime']), { shape: 3, heavy: 16 }); });
b.to({ jaw: 0, lid: 0, nod: -.05, lean: 0, tilt: .15 }, 1); yield* wait(.9); car.go(W.spot(-.2, .55, .7), .6); yield* wait(.5); yield* W.tell(d); wipe = true; d.goal = [43.5, 49, 1]; b.to({ tilt: 0 }); yield* wait(1.3);
yield* over(2, () => { const n = nose(); d.goal = [n[0] - S.x + 1.2, n[1] + 3.4, n[2] - S.z + sin(W.t * 11) * 2]; b.s.lid.to = 1; }); wipe = false; S.busy(0); air[0].goal = air[0].home.slice(); air[1].goal = air[1].home.slice();
W.pace.to = PACE; W.past(.7, .06, .86, .7); yield* wait(1.1); b.to({ lid: .2 }); car.wave = 3; yield* over(3.6, () => b.look(car.p, '', 1.1)); S.rest();
};
}
const FOV = .44, COUNT = 5;
const PLACE = [0, 106, 216, 314, 414], ROUND = 566, HOLES = [[-3, 4, 1.9], [4, 1, 2.3], [-5, -2, 1.3], [0, -5, 1.6], [5, -5, .9], [3, 6, .9], [-1, 0, .7]];
class World {
constructor(canvas, small) {
const st = this.stage = new Stage(canvas, small); this.pace = new Spring(PACE, .4, 1); this.pace.x = this.pace.to = PACE; this.bits = new Bits(); this.beat = 0; this.shake = 0; this.mail = []; this.t = 0; this.i = 0; this.focus = new Spring(0, .2, 1); this.first = true; this.zoom = [0, 0, 0, 1].map((v) => new Spring(v, .3, .95)); this.turn = this.turnTo = 0; this.lean = [0, 0]; this.leanTo = [0, 0];
this.sky = st.group(); this.sky.haze = 0; this.disc = st.bone(); this.sets = [REX, DRAGON, APE, TRIKE, LONG].map((d, i) => new Set_(this, i, d)); this.sets.forEach((s, i) => { s.view = VIEWS[i]; }); [rexScene, dragonScene, apeScene, trikeScene, longScene].forEach((f, i) => { this.sets[i].make = () => { f(this, this.sets[i]); this.sets[i].rest(); }; });
this.car = new Car(this); this.car.p = [70, 46, -50]; this.grow = 0; this.hurry = 1; this.pace.x = this.pace.to = 0; this.run = this.direct(); this.scenery(); [this.sky, this.way].concat(this.sets.map((s) => s.group)).forEach((g) => { g.grow = 0; });
this.job = (function* (sets) { for (const s of sets) yield* s.build(); })(this.sets);
}
way0(f) { const i = floor(f), k = (i % COUNT + COUNT) % COUNT, a = PLACE[k], b = k < COUNT - 1 ? PLACE[k + 1] : ROUND; return ROUND * floor(i / COUNT) + mix(a, b, f - i); }
build(ms) { const t = performance.now(); while (this.job && performance.now() - t < ms) if (this.job.next().done) this.job = null; }
scenery() {
const st = this.stage, g = this.way = st.group(), old = seed; seed = 5; this.props = [];
const add1 = (plan, x, z, size, yaw) => { const k = new Kit(st, g, plan, size); this.props.push({ k, x, z, yaw: yaw || 0 }); return k; };
for (let i = 0; i < 15; i++) add1(TREE(some(5, 11)), i * 27 + some(-8, 8), -some(44, 96), some(1.2, 1.9), some(0, 3)); for (let i = 0; i < 9; i++) add1(CONE, i * 45 + 10, i % 2 ? -27 : 31, 1.3); for (let i = 0; i < 12; i++) add1(BLOOM(pick(['magenta', 'sky', 'white', 'yellow'])), i * 34 + some(-9, 9), pick([-1, 1]) * some(33, 42), some(1.1, 1.6));
this.crowd = [['teal', 'white', antenna], ['magenta', 'yellow', helmet], ['sky', 'orange', antenna], ['lime', 'white', phones]].map(([c, d, h], i) => { const r = new Rover(this, { x: 0, z: 0, group: g }, ROVER(c, d, h), 1.25, 0, 0); this.props.push({ k: r, x: 60 + i * 101, z: -30 - i % 2 * 3, crowd: true }); return r; });
for (let i = -8; i < 9; i++) for (let j = -8; j < 9; j++) if (i * i + j * j < 73) { const o = HOLES.some((h) => hypot(i - h[0], j - h[1]) < h[2]); this.sky.piles[0].put(this.disc, i * 3.6, j * 3.6, o ? -.5 : 0, 1.77, 1.77, 1.2, UP, [1, 1, 1], o ? .3 : .4, 0, 1, 0); } seed = old; g.piles.concat(this.sky.piles).forEach((p) => p.send());
}
spot(u, v, k, drift) {
const o = drift == null ? 1 : drift; return () => { const c = this.cam || this.aim(), t = Math.tan(FOV / 2) * c.away * k, T = this.t, half = t * min(c.a, 2), rim = max(0, 1 - 8 / half), U = abs(u) < 1 ? clamp(u, -rim, rim) : u; return add(add(add(c.eye, c.z, -c.away * k), c.x, (U + sin(T * .55) * .03 * o) * half), c.y, (v + sin(T * .9) * .03 * o) * t); };
}
past(u, v, k, f) { const t0 = this.t; this.car.see = () => (this.cam || this.aim()).eye; this.car.go(() => (this.t - t0 < .95 ? this.spot(u * .2, .42, 1.34) : this.spot(u, v, k))(), f); }
close(p, k) { const v = this.sets[this.i].view.at, o = p ? sub(p, v) : [0, 0, 0]; this.zoom.forEach((s, i) => { s.to = i < 3 ? o[i] : k || 1; }); }
around(p, v, r, up, me) {
const a = [0, 0, 0], push = (n, k, by) => { const hits = min(0, dot(v, n) - (by ? dot(by, n) : 0)); for (let j = 0; j < 3; j++) a[j] += n[j] * (k * k * 460 - hits * k * 15); };
this.sets.forEach((s) => {
if (!s.group.on || abs(p[0] - s.x) > 80) return; const b = s.body;
s.hull.forEach((h) => { const R = b.R[h.i], l = turn(back(R), sub(p, b.P[h.i])), d = l.map((x, j) => x - clamp(x, h.lo[j], h.hi[j])), q = size3(d); if (q < r) push(unit(add(q > .01 ? turn(R, d.map((x) => x / q)) : [0, 1, 0], [0, up, 0])), 1 - q / r, h.v); });
s.crew.concat(this.car).forEach((c) => { if (c !== me && (c.wild != null || c === this.car)) { const far = me === this.car || c === this.car ? 12 : 9, d = sub(p, c.p), q = size3(d); if (q < far && q > .01) push(d.map((x) => x / q), (1 - q / far) * .6); } });
});
const l = size3(a); return l > 620 ? a.map((x) => x * 620 / l) : a;
}
thud(p, power, S) {
if (abs(S.x - this.X) > 60) return;
this.bits.dust(p, min(16, power * 1.2) | 0, 4 + power * .4); if (power > 10) { this.shake = max(this.shake, power / 26); S.crew.forEach((c) => { if (c.y && c.nod) { c.y.v += power * 1.15 / (1 + hypot(c.p[0] - p[0], c.p[2] - p[2]) / 26); c.nod.v += 4; } }); }
}
*tell(k) {
const c = this.car; c.see = () => k.p; c.tap = 1.5; yield* wait(.6); for (let i = 0; i < 9; i++) { this.mail.push({ t: 0, from: c.at(1, 1.5, 0), k }); yield* wait(.055); } yield* wait(.62); k.busy = 0; if (k.y) { k.y.v += 9; k.face.to = 0; } else k.v[1] += 14; yield* wait(.25);
}
*direct() {
for (;;) {
const S = this.sets[this.i]; while (!S.ready) yield; const b = S.body, see = () => b.P[b.id[b.def.necks[0].head]]; if (this.first) this.car.see = see;
yield* wait(this.first ? .2 : 3.3); this.car.see = see; this.first = false; yield* this.tour(S); yield* S.act(); do yield; while (!this.sets[(this.i + 1) % COUNT].ready); this.goOn(1);
}
}
*tour(S) {
const car = this.car, b = S.body, v = S.view, wide = clamp((this.aim().a - .95) / 1, 0, 1), far = mix(v.w[0], v.w[1], wide) * .33, low = v.at[1] * .63, top = max(v.at[1] * 1.85, S.back + 10), first = v.back || v.at[0] + far < S.nose + 12 ? S.high + 9 : top, face = car.see, yaw = mix(v.yaw[0], v.yaw[1], wide), side = (p) => (p[0] - S.x - v.at[0]) * sin(yaw) + (p[2] - S.z) * cos(yaw), from = side(car.p) > 0 ? -.5 : .5, end = 6.1; let near = false, a = from;
car.go((dt) => { const n = sin(a), r = far * cos(a), d = -(v.back || 34) * n, to = [S.x + v.at[0] + r * cos(yaw) + d * sin(yaw), a < 0 ? first : a < PI / 2 ? mix(first, top * .8, n) : n > 0 ? top * (1 - .2 * n) : mix(top, low, -n), S.z - r * sin(yaw) + d * cos(yaw)]; a += dt * (end - from) / 4.6 * clamp(1.6 - size3(sub(to, car.p)) / 38, .2, 1); return to; }, 1);
for (let t = 0; a < end && t < 6.4; t += yield) { if (side(car.p) > 15 !== near) { near = !near; car.see = near ? () => this.eye : face; car.level = near ? .2 : 1; if (near) { car.wave = 2; S.crew.concat(this.crowd).forEach((c) => { if ('cheer' in c) c.cheer = 1.6; }); } } (S.heads || ['']).forEach((g) => b.look(car.p, g, .55)); } car.see = face; car.level = 1;
}
calm(s) { return this.rush ? s * .3 : s; }
goOn(n) {
this.i = ((this.i + n) % COUNT + COUNT) % COUNT; this.focus.to += n; const t0 = this.t, car = this.car, by = [-1.5, -.35, .5, 1.35]; car.wave = 4.2; car.level = .12; car.see = () => (this.cam || this.aim()).eye; car.go(() => { const t = min(2.99, (this.t - t0) * .72), i = floor(t); return this.spot(mix(by[i], by[i + 1], t - i), -.2 + .1 * sin(t * 1.9), mix(.64, .42, sin(t / 3 * PI)))(); }, .75);
}
choose(i) { const old = this.sets[this.i]; let n = ((i - this.i) % COUNT + COUNT) % COUNT; if (n > 2) n -= COUNT; if (old.ready) old.rest(); this.close(); this.pace.to = PACE; if (n) this.goOn(n); this.first = this.rush = false; this.car.level = 1; this.run = this.direct(); }
wake() { const S = this.sets[this.i]; if (!S.ready) return; this.hurry = 4; S.rest(); this.close(); this.car.flip(); this.car.level = 1; this.rush = true; this.run = (function* (w) { yield* S.act(); w.rush = false; w.goOn(1); yield* w.direct(); })(this); }
whole() { this.stage.groups.forEach((g) => { g.grow = 1; }); if (this.grow < 1) { this.grow = 1; this.pace.to = PACE; } }
step(dt) {
[this.sky, this.way].concat(this.sets.filter((s) => s.ready).map((s) => s.group)).forEach((g) => { if (g.grow < 1) g.grow = min(1, g.grow + dt / 1.9 * this.hurry); }); if (this.grow < 1) { this.grow = this.sets[0].group.grow; if (this.grow === 1) this.pace.to = PACE; }
const st = this.stage, live = st.live.piles, f = this.focus; this.t += dt; live.concat(st.clear.piles).forEach((p) => { p.n = 0; }); this.pace.step(dt); st.run += this.pace.x * dt; this.beat += dt * 2.07; f.step(dt); this.zoom.forEach((s) => s.step(dt)); this.X = -this.way0(f.x); this.shake *= exp(-dt * 3.4);
this.sets.forEach((s, i) => { const k = i + COUNT * round((f.x - i) / COUNT), near = abs(k - f.x); s.place(-this.way0(k)); const d = s.x - this.X, g = s.group, body = abs(d) - (d > 0 ? s.tail : s.nose); g.fade = step01(near, 1.08, 1.44); g.on = s.ready && near < 1.45; g.fine = 1 - step01(body, 38, 60); g.far = body > 60; g.casts = abs(d) - (d > 0 ? max(s.tail, 45) : 57) < 64; });
this.run.next(dt); this.sets.forEach((s) => { if (s.group.on) s.step(dt); }); this.car.step(dt); this.bits.step(dt, this.pace.x, live, this.dirt);
this.mail = this.mail.filter((m) => { m.t += dt / .72; const t = min(1, m.t), p = mix3(m.from, add(m.k.p, [0, m.k.y ? 5 : 0, 0]), ease(t)); p[1] += sin(PI * t) * 7; live[0].put(0, p[0], p[1], p[2], .62, .17, .62, spin(.6, .8, 0, this.t * 6), BOX.lime, 1); return m.t < 1; });
const L = 405; this.props.forEach((o) => { const x = this.X + ((o.x - st.run - this.X + L / 2) % L + L) % L - L / 2, k = o.k; if (abs(x - this.X) > 200) { k.p = [0, -99, 0]; k.bones.forEach((b) => st.set(b, k.p, UP, 0)); return; } if (!o.crowd) { k.p = [x, 0, o.z]; k.q = spin(0, 1, 0, o.yaw); k.put(0, 0, 0, 0); return; } k.t += dt; k.y.step(dt); if (k.y.x < 0) { k.y.x = 0; k.y.v = 0; } if (abs(x - this.X) < 45) { k.cheer = 1; if (k.y.x < .02 && rnd() < dt * 1.6) k.y.v = 13; } k.p = [x, k.y.x, o.z]; k.q = spin(0, 1, 0, -PI / 2 + .3); k.face.step(dt); k.nod.step(dt); k.draw(dt); });
if (!this.held) this.turnTo *= exp(-dt * .7); this.turn += (this.turnTo - this.turn) * min(1, dt * 7); this.lean.forEach((v, i) => { this.lean[i] += (this.leanTo[i] - v) * min(1, dt * 4); });
}
aim() {
const c = this.stage.canvas, foot = this.foot || 0, high = max(9, this.high - foot), a = c.width / high, wide = clamp((a - .95) / 1, 0, 1), f = this.focus.x, i = floor(f), k = ease(f - i), at = (j) => this.sets[(j % COUNT + COUNT) % COUNT], A = at(i), B = at(i + 1), m = (g) => mix(g(A.view, A), g(B.view, B), k), pull = 1 + sin(k * PI) * .16;
const yaw = m((v) => mix(v.yaw[0], v.yaw[1], wide)) + this.turn + this.lean[0], pitch = clamp(m((v) => mix(v.pitch[0], v.pitch[1], wide)) + this.lean[1] + .37 * step01(yaw, 1.06, 1.5) * (1 - step01(yaw, 2.05, 2.45)), .03, .9), w = m((v) => mix(v.w[0], v.w[1], wide)), h = m((v) => mix(v.h[0], v.h[1], wide)), away = max(h / 2, w / 2 / a) / Math.tan(FOV / 2) * pull / this.zoom[3].x, s = this.shake, T = this.t, Q = this.zoom;
const mid = [this.X + m((v) => v.at[0]) + Q[0].x + sin(T * 61) * .28 * s, m((v) => v.at[1]) + Q[1].x + sin(T * 73) * .4 * s, m((v, x) => x.z) + Q[2].x], eye = add(mid, [sin(yaw) * cos(pitch) * away, sin(pitch) * away, cos(yaw) * cos(pitch) * away]), extra = c.height / high, z = unit(sub(eye, mid)), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
this.eye = eye; return this.cam = { eye, at: mid, x, y, z, a, away, fov: 2 * Math.atan(Math.tan(FOV / 2) * extra), shift: 1 - (2 * foot + high) / c.height, focus: [this.X + 4, 0, mid[2]], wide: 66, pool: 62, mist: [66, 205], yaw };
}
paint() {
const c = this.aim(), { x, y, z, a, away, yaw } = c, far = away * 2;
const p = add(add(add(c.at, z, -away * .9), x, far * Math.tan(FOV / 2) * (.42 * min(a, 1.9)) * cos(yaw - .5)), y, far * Math.tan(FOV / 2) * .4), q = qmul(arc([0, 0, 1], [z[0], 0, z[2]].map((v, j, l) => v / hypot(l[0], l[2]))), UP); this.stage.set(this.disc, p, q, away / 150 * mix(.74, 1, clamp(a - .95, 0, 1))); this.stage.paint(c);
}
mood(day, bg) { this.stage.mood(day, bg); this.dirt = this.stage.light.base; const p = this.sky.piles[0], c = hex(day ? '#ffcf4d' : '#a8a48f'), o = hex(day ? '#ffc233' : '#8b8776'); for (let i = 0; i < p.n; i++) p.data.set(p.data[i * SIZE + 13] < .35 ? o : c, i * SIZE + 10); p.send(); }
ray(nx, ny) { const c = this.cam, z = unit(sub(c.eye, c.at)), x = unit(cross([0, 1, 0], z)), y = cross(z, x), t = Math.tan(c.fov / 2), cv = this.stage.canvas; return unit(add(add(z.map((v) => -v), x, nx * t * cv.width / cv.height), y, (ny + c.shift) * t)); }
tap(nx, ny) {
const d = this.ray(nx, ny), e = this.eye, off = (p) => { const s = sub(p, e), k = dot(s, d); return size3(sub(s, d.map((v) => v * k))); }; if (off(add(this.car.p, [0, 1, 0])) < 7) { this.car.wave = 2.4; this.car.flip(); return 'car'; }
const S = this.sets[this.i], c = S.crew.concat(this.crowd).filter((k) => (k.y || k.v) && k.p[1] > -9).map((k) => [off(add(k.p, [0, k.y ? 3.4 * k.k : 0, 0])), k]).sort((a, b) => a[0] - b[0])[0]; if (c && c[0] < 4.6) { const k = c[1]; if (k.y) { k.y.v += 17; k.nod.v += 5; if ('cheer' in k) k.cheer = 1.5; } else k.v[1] += 22; return 'crew'; }
for (const s of this.sets) if (s.group.on) for (const n of ['hips', 'chest', 'head', 'headA', 'headB', 'headC', 'tail1', 'tail3', 'neck3', 'neck5']) { const i = s.body.id[n]; if (i != null && off(s.body.P[i]) < 8) { if (s === S) this.wake(); else this.choose(s.i); return s; } }
}
}
const root = document.documentElement, MOMENT = 9.2;
function start(box, tools) {
const canvas = box.querySelector('canvas') || box.appendChild(document.createElement('canvas')), over = new AbortController(), ear = { signal: over.signal, passive: true }, world = new World(canvas, Math.min(screen.width, screen.height) < 700);
const css = (n) => getComputedStyle(root).getPropertyValue(n).trim(), still = () => root.getAttribute('data-motion') === 'off'; let shown = true, tired = false, frame = 0, last = 0, seen = 0, dense = 1, from = null, W = 0, High = 0;
const mood = () => world.mood(root.getAttribute('data-theme') === 'paper', hex(css('--color-bg')));
const size = () => {
const r = canvas.getBoundingClientRect(), b = box.getBoundingClientRect(), old = canvas.width + canvas.height / 1e5; if (!r.width || !r.height) return;
const k = Math.min(window.devicePixelRatio || 1, 2, sqrt(2.4e6 / (r.width * r.height))) * dense, w = max(2, round(r.width * k)), h = max(2, round(r.height * k)); W = r.width; High = r.height; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } world.high = max(2, round(b.height * k)); world.foot = tools && r.width < 700 ? round(max(0, b.bottom - tools.getBoundingClientRect().top - 26) * k) : 0;
return old !== canvas.width + canvas.height / 1e5;
};
const paint = () => { if (canvas.width && world.sets[0].ready) world.paint(); };
const stand = () => {
if (box.classList.contains('is-live')) return paint();
const on = () => {
const t = performance.now(); frame = 0; if (!world.sets[0].ready) world.build(14); if (world.sets[0].ready) { world.whole(); if (!world.t) world.pace.x = PACE; while (world.t < MOMENT && performance.now() - t < 14) world.step(1 / 60); }
if (world.t < MOMENT) frame = requestAnimationFrame(on); else { paint(); box.classList.add('is-live'); }
};
frame = requestAnimationFrame(on);
};
const tick = (t) => {
if (world.t - seen > 150) { frame = 0; return; }
frame = requestAnimationFrame(tick); const gap = last ? t - last : 16; if (gap < 10) return;
last = t; if (!world.sets[0].ready) { world.build(12); if (world.sets[0].ready) { world.step(1e-4); paint(); box.classList.add('is-live'); } return; }
if (keepUp(gap)) return;
const n = ceil(min(gap, 50) / 17.5), dt = min(gap, 50) / 1000 / n; for (let i = 0; i < n; i++) world.step(dt); paint(); if (world.job && world.t > 1.8) world.build(gap < 22 ? 4 : 2);
};
let beat = 16, ask = 0, time = 0, count = 0, late = 0, each = 0, worse = 0;
const keepUp = (gap) => {
beat = min(beat, gap); const slow = max(25, beat * 1.5);
if (ask) {
if (--ask) return true;
if (each > slow && dense > .5) { dense = each > 90 ? .5 : max(.5, dense * (each > 45 ? .65 : .8)); size(); }
else if (each > 90 && ++worse > 1) { tired = true; sync(); box.dispatchEvent(new Event('tired')); }
return false;
}
time += min(gap, 1000); count++; if (gap > slow) late++; if (time < 1500 || count < 6) return false;
each = time / count; if (late * 2 > count) { if (dense > .5 || each > 90) { ask = 4; beat = 99; } } else worse = 0;
time = count = late = 0; return false;
};
const sync = () => { const go = shown && !tired && !document.hidden && !still(); if (go && !frame) { last = 0; frame = requestAnimationFrame(tick); } if (!go && frame) { cancelAnimationFrame(frame); frame = 0; } if (still() && shown) stand(); };
['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart'].forEach((e) => addEventListener(e, () => { seen = world.t; if (!frame) sync(); }, ear));
const spot = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }, let_go = () => { from = null; world.held = false; canvas.style.cursor = ''; };
canvas.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY, world.turnTo, false]; }, ear);
addEventListener('pointermove', (e) => {
if (!shown || still()) return; const n = spot(e);
if (from) { const dx = e.clientX - from[0]; if (abs(dx) > 8) { from[3] = world.held = true; canvas.style.cursor = 'grabbing'; } if (world.held) world.turnTo = clamp(from[2] - dx / W * 2.2, -1.5, 1.5); }
world.leanTo = e.pointerType === 'mouse' && abs(n[0]) < 1.4 && abs(n[1]) < 1.6 ? [-n[0] * .07, -n[1] * .035] : [0, 0];
}, ear);
addEventListener('pointerup', (e) => { if (from && !from[3] && e.target === canvas && !still() && world.sets[0].ready) world.tap(...spot(e)); let_go(); }, ear); addEventListener('pointercancel', let_go, ear);
mood(); size();
const wide = new ResizeObserver(() => { if (size() || !frame) paint(); }), on = new IntersectionObserver((l) => { shown = l[l.length - 1].isIntersecting; sync(); }); wide.observe(box); on.observe(box);
document.addEventListener('visibilitychange', sync, ear); document.addEventListener('stop', sync, ear); document.addEventListener('shift', () => { mood(); if (!frame) paint(); }, ear);
canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(frame); frame = 0; shown = false; box.classList.remove('is-live'); box.dispatchEvent(new Event('lost')); }, ear);
sync();
return { world, paint, size, step: (dt) => world.step(dt), ready() { while (world.job) world.build(1000); }, next: () => { world.hurry = 4; world.choose((world.i + 1) % COUNT); }, wake: () => world.wake(), end() { over.abort(); wide.disconnect(); on.disconnect(); cancelAnimationFrame(frame); frame = 0; shown = false; const x = world.stage.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
}
window.horizons = (window.horizons || []).filter((h) => { if (h.box.isConnected) return true; h.scene.end(); return false; });
document.querySelectorAll('[data-horizon]').forEach((box) => {
if (box.taken) return;
box.taken = true; const next = box.nextElementSibling, tools = next && next.classList.contains('horizon__tools') ? next : null; let scene = null;
try { scene = start(box, tools); } catch (e) { console.warn('The giants stay a picture:', e.message); }
const still = () => { const img = box.querySelector('.horizon__still') || box.insertBefore(document.createElement('img'), box.firstChild); img.className = 'horizon__still'; img.alt = ''; img.onload = () => box.classList.remove('is-live'); img.src = box.getAttribute('data-horizon') + (root.getAttribute('data-theme') === 'paper' ? 'day' : 'night') + (box.clientWidth < 700 ? '-phone' : '') + '.webp'; }, give_up = () => { still(); if (tools) tools.hidden = true; document.addEventListener('shift', still); };
if (!scene) return give_up();
window.horizons.push({ box, scene }); box.addEventListener('lost', give_up); box.addEventListener('tired', give_up);
if (tools) [['[data-next]', scene.next], ['[data-wake]', scene.wake]].forEach(([s, f]) => { const b = tools.querySelector(s); if (b) b.addEventListener('click', f); });
});
})();

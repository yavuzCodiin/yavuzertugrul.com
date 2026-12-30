(function () {
'use strict';
var H = 1.2, TAU = Math.PI * 2;
var CAPS = {
A: '.####. ##..## ##..## ###### ##..## ##..## ##..##', B: '#####. ##..## ##..## #####. ##..## ##..## #####.',
C: '.##### ##.... ##.... ##.... ##.... ##.... .#####', D: '#####. ##..## ##..## ##..## ##..## ##..## #####.',
E: '##### ##... ##... ####. ##... ##... #####', F: '##### ##... ##... ####. ##... ##... ##...',
G: '.##### ##.... ##.... ##.### ##..## ##..## .#####', H: '##..## ##..## ##..## ###### ##..## ##..## ##..##',
I: '## ## ## ## ## ## ##', J: '...## ...## ...## ...## ...## ##.## .###.', K: '##..## ##..## ##.##. ####.. ##.##. ##..## ##..##',
L: '##... ##... ##... ##... ##... ##... #####', M: '##....## ###..### ######## ##.##.## ##....## ##....## ##....##',
N: '##...## ###..## ####.## ##.#### ##..### ##...## ##...##', O: '.####. ##..## ##..## ##..## ##..## ##..## .####.',
P: '#####. ##..## ##..## #####. ##.... ##.... ##....', Q: '.####. ##..## ##..## ##..## ##..## ##.##. .###.#',
R: '#####. ##..## ##..## #####. ####.. ##.##. ##..##', S: '.##### ##.... ##.... .####. ....## ....## #####.',
T: '###### ..##.. ..##.. ..##.. ..##.. ..##.. ..##..', U: '##..## ##..## ##..## ##..## ##..## ##..## .####.',
V: '##..## ##..## ##..## ##..## ##..## .####. ..##..', W: '##....## ##....## ##....## ##.##.## ######## ###..### ##....##',
X: '##..## ##..## .####. ..##.. .####. ##..## ##..##', Y: '##..## ##..## ##..## .####. ..##.. ..##.. ..##..',
Z: '###### ....## ...##. ..##.. .##... ##.... ######',
0: '.####. ##..## ##..## ##..## ##..## ##..## .####.', 1: '..##.. .###.. ####.. ..##.. ..##.. ..##.. ######',
2: '.####. ##..## ....## ...##. ..##.. .##... ######', 3: '.####. ##..## ....## ..###. ....## ##..## .####.',
4: '...### ..#### .##.## ##..## ###### ....## ....##', 5: '###### ##.... #####. ....## ....## ##..## .####.',
6: '.####. ##.... ##.... #####. ##..## ##..## .####.', 7: '###### ....## ...##. ...##. ..##.. ..##.. ..##..',
8: '.####. ##..## ##..## .####. ##..## ##..## .####.', 9: '.####. ##..## ##..## .##### ....## ....## .####.', '-': '.... .... .... #### .... .... ....'
};
var OVER = { 'Ğ': ['G', '#..# .##.'], 'İ': ['I', '##'], 'Ö': ['O', '##.##'], 'Ü': ['U', '##.##'], 'Ş': ['S', '', 1], 'Ç': ['C', '', 1] };
function pieces(row, odd) {
var out = [], c = 0;
while (c < row.length) {
if (row[c] !== '#') { c++; continue; }
var e = c, first = true;
while (row[e] === '#') e++;
for (var left = e - c, k; left; left -= k, c += k, first = false) {
k = left <= 3 ? left : left === 4 ? (odd ? 4 : 2) : left === 5 ? (odd ? 3 : 2) : first ? (odd ? 4 : 2) : Math.min(4, left);
out.push([c, k]);
}
}
return out;
}
var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, mix = function (a, b, t) { return a + (b - a) * t; };
var ease = function (t) { return t * t * (3 - 2 * t); };
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function mul(a, b) { var o = new Float32Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) for (var k = 0; k < 4; k++) o[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j]; return o; }
function look(eye, at) {
var z = unit([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
}
function lens(f, aspect, n, r) { f = 1 / Math.tan(f / 2); return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); }
function flat(w, h, n, r) { return new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, 2 / (n - r), 0, 0, 0, (r + n) / (n - r), 1]); }
function qmul(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
function spin(x, y, z, a) { var s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; }
function turn(q, v) { var t = cross(q, v), u = [t[0] + q[3] * v[0], t[1] + q[3] * v[1], t[2] + q[3] * v[2]], w = cross(q, u); return [v[0] + 2 * w[0], v[1] + 2 * w[1], v[2] + 2 * w[2]]; }
function qmix(a, b, t) { var s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, o = [0, 1, 2, 3].map(function (i) { return a[i] + (b[i] * s - a[i]) * t; }), l = Math.hypot(o[0], o[1], o[2], o[3]) || 1; return o.map(function (v) { return v / l; }); }
var UP = [0, 0, 0, 1], LYING = spin(0, 0, 1, Math.PI / 2);
function rgb(hex) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(hex.substr(i, 2), 16) / 255, 2.2); }); }
var BOX = {}, NAMES = { yellow: '#ffc72c', orange: '#ff7a2f', magenta: '#f0468a', purple: '#9b6bff', blue: '#3d7bff', sky: '#45b8ff', teal: '#17b8a6', lime: '#a6d62f', white: '#ecebe4', tan: '#e3b983', dark: '#2b302e', grey: '#8d938e', ink: '#0d0f0e', red: '#ee4338' };
Object.keys(NAMES).forEach(function (k) { BOX[k] = rgb(NAMES[k]); });
var BRIGHT = ['yellow', 'orange', 'magenta', 'purple', 'blue', 'sky', 'teal', 'lime'];
function boxShape() {
var v = [], add = function (list) { [0, 1, 2, 0, 2, 3].slice(0, list.length === 3 ? 3 : 6).forEach(function (i) { v.push.apply(v, list[i]); }); };
var P = function (s, n) { var b = [0, 1, 2].map(function (i) { return n[i] ? 0 : -s[i]; }); return s.concat(b, n); };
var ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], corner = {}, key = function (s) { return s.join(); };
ax.forEach(function (n0, a) {
[1, -1].forEach(function (d) {
var n = n0.map(function (x) { return x * d; }), u = ax[(a + 1) % 3], w = ax[(a + 2) % 3];
var q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (c) { return P([0, 1, 2].map(function (i) { return n[i] + u[i] * c[0] + w[i] * c[1]; }), n); });
if (d < 0) q.reverse();
add(q);
q.forEach(function (p) { var k = key(p.slice(0, 3)); (corner[k] = corner[k] || {})[a] = p; });
});
});
var S = [1, -1];
for (var a = 0; a < 3; a++) S.forEach(function (i) { S.forEach(function (j) {
var b = (a + 1) % 3, c = (a + 2) % 3, at = function (t) { var s = [0, 0, 0]; s[a] = t; s[b] = i; s[c] = j; return corner[key(s)]; };
var q = [at(-1)[b], at(1)[b], at(1)[c], at(-1)[c]];
if (i * j < 0) q.reverse();
add(q);
}); });
S.forEach(function (x) { S.forEach(function (y) { S.forEach(function (z) { var k = corner[key([x, y, z])], q = [k[0], k[1], k[2]]; if (x * y * z < 0) q.reverse(); add(q); }); }); });
return new Float32Array(v);
}
function roundShape(n, closed) {
var v = [], ring = function (i) { var a = i / n * TAU; return [Math.cos(a), Math.sin(a)]; };
for (var i = 0; i < n; i++) {
var a = ring(i), b = ring(i + 1), p = function (c, y, by, n0) { return [c[0], y, c[1], n0 === 'top' ? -c[0] : 0, by, n0 === 'top' ? -c[1] : 0].concat(n0 === 'top' ? [0, y, 0] : [c[0], 0, c[1]]); };
var put = function (l) { l.forEach(function (x) { v.push.apply(v, x); }); };
var ends = closed ? [1, -1] : [1], lo = closed ? 1 : 0;
put([p(a, -1, lo), p(a, 1, -1), p(b, 1, -1), p(a, -1, lo), p(b, 1, -1), p(b, -1, lo)]);
ends.forEach(function (y) {
var rim = [p(a, y, -y), p(a, y, 0, 'top'), p(b, y, 0, 'top'), p(a, y, -y), p(b, y, 0, 'top'), p(b, y, -y)], mid = [0, y, 0, 0, 0, 0, 0, y, 0], top = [p(a, y, 0, 'top'), mid, p(b, y, 0, 'top')];
if (y < 0) { rim.reverse(); top.reverse(); }
put(rim); put(top);
});
}
return new Float32Array(v);
}
var VERT = `#version 300 es
  layout(location=0) in vec3 s; layout(location=1) in vec3 b; layout(location=2) in vec3 n;   // corner, way inwards, normal
  layout(location=3) in vec3 c; layout(location=4) in vec3 h; layout(location=5) in vec4 q; layout(location=6) in vec4 k;
  uniform mat4 V, L; out vec3 P, N; out vec4 K, S;
  vec3 turn(vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
  void main() {
    float e = min(.07, min(h.x, min(h.y, h.z)) * .45);
    P = c + turn(s * h + b * e); N = turn(n); K = k; S = L * vec4(P, 1.); gl_Position = V * vec4(P, 1.);
  }`;
var FRAG = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 P, N; in vec4 K, S; out vec4 o;
  uniform vec3 eye, sun, key, sky, low; uniform vec4 pool, area; uniform float soft, plate;
  uniform sampler2DShadow M; uniform sampler2D O;
  void main() {
    vec3 n = normalize(N), v = normalize(eye - P), r = normalize(sun + v), p = S.xyz * .5 + .5;
    float d = max(dot(n, sun), 0.), lit = 1.;
    if (d > 0. && p.z < 1.) {
      float a = 0.; p.z -= .0008 + .0014 * (1. - d);
      for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) a += texture(M, p + vec3(vec2(x, y) * soft, 0.));
      lit = a / 9.;
    }
    // what stands close by takes light away: a blurred map of heights, seen from above
    float high = texture(O, (P.xz + n.xz * 1.3 - area.xy) / area.zw).r * 14.;
    float ao = 1. - .6 * clamp((high - P.y + .5) / 5., 0., 1.);
    float w = exp(-dot(P.xz - pool.xy, P.xz - pool.xy) * pool.z);
    vec3 l = (mix(low, sky, n.y * .5 + .5) * ao + key * d * lit) * (1. + pool.w * w * plate);
    vec3 c = K.rgb * (l + max(K.a, 0.));
    float shine = plate > 1. ? .2 : 1.;
    c += shine * key * (pow(max(dot(n, r), 0.), 60.) * .3 * lit + pow(1. - max(dot(n, v), 0.), 4.) * .06 * ao);
    float a = K.a < 0. ? -K.a : 1.;
    o = vec4(pow(c, vec3(1. / 2.2)) * a, a);
  }`;
var DEEP = `#version 300 es
  precision mediump float; void main() {}`;
function program(gl, v, f) {
var p = gl.createProgram();
[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(p, s); });
gl.linkProgram(p);
if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
return { p: p, u: u };
}
var SIZE = 14;
function Pile(gl, shape, dynamic) {
this.gl = gl; this.n = 0; this.room = 256; this.data = new Float32Array(this.room * SIZE); this.lo = 1e9; this.hi = -1; this.use = dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW;
this.count = shape.length / 9; this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
var g = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g); gl.bufferData(gl.ARRAY_BUFFER, shape, gl.STATIC_DRAW);
for (var i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); }
this.buf = gl.createBuffer(); this.big = 0; gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
[3, 3, 4, 4].reduce(function (at, k, j) { gl.enableVertexAttribArray(3 + j); gl.vertexAttribPointer(3 + j, k, gl.FLOAT, false, SIZE * 4, at * 4); gl.vertexAttribDivisor(3 + j, 1); return at + k; }, 0);
}
Pile.prototype.add = function () {
if (this.n === this.room) { var d = new Float32Array((this.room *= 2) * SIZE); d.set(this.data); this.data = d; }
return this.n++;
};
Pile.prototype.set = function (i, x, y, z, a, b, c, q, col, glow) {
var d = this.data, o = i * SIZE;
d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = a; d[o + 4] = b; d[o + 5] = c; d[o + 6] = q[0]; d[o + 7] = q[1]; d[o + 8] = q[2]; d[o + 9] = q[3];
if (col) { d[o + 10] = col[0]; d[o + 11] = col[1]; d[o + 12] = col[2]; d[o + 13] = glow || 0; }
if (i < this.lo) this.lo = i;
if (i > this.hi) this.hi = i;
};
Pile.prototype.sync = function () {
var gl = this.gl;
if (this.hi < 0) return;
gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
if (this.big !== this.room) { gl.bufferData(gl.ARRAY_BUFFER, this.data, this.use); this.big = this.room; }
else gl.bufferSubData(gl.ARRAY_BUFFER, this.lo * SIZE * 4, this.data, this.lo * SIZE, (Math.min(this.hi, this.n - 1) - this.lo + 1) * SIZE);
this.lo = 1e9; this.hi = -1;
};
Pile.prototype.draw = function () { if (this.n) { this.gl.bindVertexArray(this.vao); this.gl.drawArraysInstanced(this.gl.TRIANGLES, 0, this.count, this.n); } };
window.yard = function (box, words, opt) {
opt = opt || {}; seed = 7;
var over = new AbortController(), ear = { signal: over.signal, passive: true }, pace = opt.pace || 1, anyway = opt.anyway;
var canvas = box.querySelector('canvas'), root = document.documentElement;
var gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'default', failIfMajorPerformanceCaveat: true });
if (!gl) return null;
var main = program(gl, VERT, FRAG), deep = program(gl, VERT.replace('gl_Position=V*', 'gl_Position=L*'), DEEP);
var SH = 2048, map = gl.createTexture(), fbo = gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D, map); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SH, SH);
[[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
var cube = boxShape(), boxes = new Pile(gl, cube, true), rounds = new Pile(gl, roundShape(14, false), true), plate = new Pile(gl, roundShape(10, false)), floor = new Pile(gl, cube), crewBoxes = new Pile(gl, cube, true), crewRounds = new Pile(gl, roundShape(16, true), true), clear = new Pile(gl, roundShape(18, true), true);
var things = [], half = 0, back = 0, rowsOf = words.map(function (w) {
var x = 0, letters = Array.from(w).map(function (ch) {
var over = OVER[ch], g = (CAPS[over ? over[0] : ch] || CAPS['-']).split(' '), l = { x: x, g: g, over: over && over[1], tail: over && over[2], w: g[0].length };
x += l.w + 1;
return l;
});
half = Math.max(half, (x - 1) / 2);
return { letters: letters, w: x - 1 };
});
half = Math.max(half, 19);
rowsOf.forEach(function (row) { row.x = words.length > 1 ? -Math.round(half) : -Math.round(row.w / 2); });
var gapZ = opt.gap || 14, z0 = -Math.round(gapZ * (words.length - 1) / 2), colours = opt.colours || ['yellow', 'orange', 'magenta', 'purple', 'blue', 'sky', 'teal', 'lime'];
function Thing(parts) {
this.p = [0, 0, 0]; this.q = UP; this.v = null; this.state = 'home'; this.parts = parts.map(function (a) { a.i = (a.round ? rounds : boxes).add(); return a; });
things.push(this);
}
Thing.prototype.draw = function () {
var p = this.p, q = this.q, k = this.size == null ? 1 : this.size;
this.parts.forEach(function (a) {
var o = a.at, w = q === UP ? o : turn(q, o);
(a.round ? rounds : boxes).set(a.i, p[0] + w[0] * k, p[1] + w[1] * k, p[2] + w[2] * k, a.h[0] * k, a.h[1] * k, a.h[2] * k, a.q ? qmul(q, a.q) : q, a.c, a.glow);
});
};
function brick(len, colour, deepN) {
var d = deepN || 2, parts = [{ at: [0, 0, 0], h: [len / 2 - .015, H / 2 - .01, d / 2 - .015], c: BOX[colour] }];
for (var x = 0; x < len; x++) for (var z = 0; z < d; z++) parts.push({ round: true, at: [x - (len - 1) / 2, H / 2 + .1, z - (d - 1) / 2], h: [.3, .1, .3], c: BOX[colour] });
var t = new Thing(parts);
t.len = len; t.d = d;
return t;
}
var jobs = [], bow = [], n = 0;
rowsOf.forEach(function (row, r) {
row.letters.forEach(function (l, i) {
var colour = colours[n++ % colours.length], x0 = l.x + row.x, z = z0 + r * gapZ;
l.g.forEach(function (s, y) {
pieces(s, y % 2).forEach(function (b) {
var t = brick(b[1], colour);
t.home = [x0 + b[0] + b[1] / 2, (l.g.length - 1 - y) * H + H / 2, z]; t.level = l.g.length - 1 - y; t.order = t.level + i * .62 + rnd() * .4 + (words.length - 1 - r) * -1.2; t.p = t.home.slice(); t.letter = r * 20 + i;
jobs.push(t);
});
});
if (l.tail) {
var tail = brick(2, colour);
tail.home = [x0 + l.w / 2, H / 2, z + 2]; tail.level = 0; tail.order = i * .62 + .8 + (words.length - 1 - r) * -1.2; tail.p = tail.home.slice(); tail.letter = r * 20 + i;
jobs.push(tail);
}
if (l.over) l.over.split(' ').reverse().forEach(function (s, y) {
pieces(s, 1).forEach(function (b) {
var t = brick(b[1], colour);
t.home = [x0 + (l.w - s.length) / 2 + b[0] + b[1] / 2, (7.7 + y) * H + H / 2, z]; t.p = t.home.slice(); t.held = true; t.level = 9; t.order = 99; t.over = r * 20 + i;
bow.push(t);
});
});
});
});
jobs.sort(function (a, b) { return a.order - b.order; });
var todo = opt.built === 0 ? jobs.slice() : jobs.slice(Math.round(jobs.length * (opt.built || .87)));
todo.forEach(function (t) { t.state = 'due'; t.size = 0; });
var W = 1, Hh = 1, view = null, light = null, eye = [0, 0, 1], at = [0, 3, 0], away = 100, yaw0 = -.42, pitch0 = .56, FOV = .34;
var turnTo = 0, turnNow = 0, lean = [0, 0], leanNow = [0, 0], sun = unit([-.5, .82, .62]), rowEnd = z0 + gapZ * (words.length - 1), studs = {}, base = null, mood = null, dense = 1;
floor.set(floor.add(), 0, -.5, 0, 400, .5, 400, UP, BOX.dark);
function setMood() {
var day = root.getAttribute('data-theme') === 'paper', bg = rgb((getComputedStyle(root).getPropertyValue('--color-bg').trim() || '#151817'));
mood = day ? { key: [1.12, 1.08, 1], sky: [.5, .53, .58], low: [.42, .4, .37], pool: 0, bg: bg } : { key: [1.02, .97, .9], sky: [.36, .4, .48], low: [.3, .28, .27], pool: .22, bg: bg };
var up = [0, 1, 2].map(function (i) { return mood.sky[i] + mood.key[i] * sun[1]; });
base = bg.map(function (v, i) { return v / up[i]; });
floor.data.set(base, 10); floor.lo = floor.hi = 0;
for (var i = 0; i < plate.n; i++) plate.data.set(base, i * SIZE + 10);
if (plate.n) { plate.lo = 0; plate.hi = plate.n - 1; }
}
function eyeAt(yaw, pitch, far) { return [at[0] + Math.sin(yaw) * Math.cos(pitch) * far, at[1] + Math.sin(pitch) * far, at[2] + Math.cos(yaw) * Math.cos(pitch) * far]; }
function see(yaw, pitch) { eye = eyeAt(yaw, pitch, away); view = mul(lens(FOV, W / Hh, away * .3, away * 3), look(eye, at)); }
function onto(m, p) { var w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w]; }
function fit() {
var narrow = W / Hh < 1.25;
yaw0 = narrow ? -.14 : -.23; pitch0 = narrow ? .68 : .5; at = [0, 3, (z0 + rowEnd) / 2]; away = 120;
var pts = [];
rowsOf.forEach(function (r, i) { [r.x - 1, r.x + r.w + 1].forEach(function (x) { [0, 7 * H + 2.6].forEach(function (y) { [-1, 1].forEach(function (z) { pts.push([x, y, z0 + i * gapZ + z]); }); }); }); });
pts.push([-half, 0, rowEnd + (narrow ? 13 : 7)], [half, 0, rowEnd + (narrow ? 13 : 7)]);
for (var k = 0; k < 14; k++) {
see(yaw0, pitch0);
var x = [9, -9], y = [9, -9];
pts.forEach(function (p) { var s = onto(view, p); x = [Math.min(x[0], s[0]), Math.max(x[1], s[0])]; y = [Math.min(y[0], s[1]), Math.max(y[1], s[1])]; });
var big = Math.max((x[1] - x[0]) / 1.88, (y[1] - y[0]) / 1.72), span = away * Math.tan(FOV / 2);
var mx = (x[0] + x[1]) / 2 * span * W / Hh, my = ((y[0] + y[1]) / 2) * span;
at = [at[0] + Math.cos(yaw0) * mx + Math.sin(yaw0) * Math.sin(pitch0) * -my, at[1] + Math.cos(pitch0) * my, at[2] - Math.sin(yaw0) * mx - Math.cos(yaw0) * Math.sin(pitch0) * my];
away *= big;
}
}
function ground(nx, ny) {
var f = Math.tan(FOV / 2), z = unit([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
var d = unit([0, 1, 2].map(function (i) { return x[i] * nx * f * W / Hh + y[i] * ny * f - z[i]; })), k = -eye[1] / d[1];
return { d: d, p: [eye[0] + d[0] * k, 0, eye[2] + d[2] * k] };
}
function layPlate() {
var c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (q) { return ground(q[0], q[1]).p; }), x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
c.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[2]); y1 = Math.max(y1, p[2]); });
plate.n = 0; studs = {};
for (var z = Math.floor(y0) - 3.5; z < y1 + 4; z++) for (var x = Math.floor(x0) - 3.5; x < x1 + 4; x++) {
var s = onto(view, [x, 0, z]);
if (Math.abs(s[0]) > 1.22 || Math.abs(s[1]) > 1.2) continue;
var i = plate.add(); studs[x + ',' + z] = i;
plate.set(i, x, .1, z, .3, .1, .3, UP, base, 0);
}
}
var glowing = {}, embers = [];
function shineStud(x, z, col, on) {
var i = studs[x + ',' + z];
if (i == null) return;
var o = i * SIZE + 10;
plate.data.set(on ? col : base, o); plate.data[o + 3] = on ? .85 : 0;
plate.lo = Math.min(plate.lo, i); plate.hi = Math.max(plate.hi, i);
}
var OW = 160, OH = 96, area = [0, 0, 1, 1], heights = new Float32Array(OW * OH), shade = gl.createTexture(), shadeOld = true;
gl.bindTexture(gl.TEXTURE_2D, shade); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, OW, OH, 0, gl.RED, gl.UNSIGNED_BYTE, null);
[[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
function mapHeights() {
shadeOld = false; heights.fill(0);
area = [-half - 14, z0 - 14, 2 * half + 28, rowEnd - z0 + 34];
things.forEach(function (t) {
if (t.state !== 'home' || t.held || !t.len) return;
var x0 = Math.floor((t.p[0] - t.len / 2 - area[0]) / area[2] * OW), x1 = Math.ceil((t.p[0] + t.len / 2 - area[0]) / area[2] * OW), y0 = Math.floor((t.p[2] - t.d / 2 - area[1]) / area[3] * OH), y1 = Math.ceil((t.p[2] + t.d / 2 - area[1]) / area[3] * OH);
for (var y = Math.max(0, y0); y < Math.min(OH, y1); y++) for (var x = Math.max(0, x0); x < Math.min(OW, x1); x++) heights[y * OW + x] = Math.max(heights[y * OW + x], t.p[1] + H / 2);
});
var a = heights, tmp = new Float32Array(a.length), blur = function (from, to, step, len, lines, next) {
for (var l = 0; l < lines; l++) for (var i = 0; i < len; i++) { var s = 0; for (var k = -3; k < 4; k++) { var j = i + k; if (j >= 0 && j < len) s += from[l * next + j * step] * (4 - Math.abs(k)); } to[l * next + i * step] = s / 16; }
};
blur(a, tmp, 1, OW, OH, OW); blur(tmp, a, OW, OH, OW, 1);
gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shade); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, OW, OH, gl.RED, gl.UNSIGNED_BYTE, Uint8Array.from(a, function (v) { return clamp(v / 14 * 255, 0, 255); }));
}
function paint() {
see(yaw0 + turnNow + leanNow[0], clamp(pitch0 + leanNow[1], .2, 1.2));
if (shadeOld) mapHeights();
var r = half + 17, mid = [0, 0, (z0 + rowEnd) / 2 + 3];
light = mul(flat(r, r * .82, 1, 140), look([mid[0] + sun[0] * 70, sun[1] * 70, mid[2] + sun[2] * 70], mid));
[boxes, rounds, plate, floor, crewBoxes, crewRounds, clear].forEach(function (p) { p.sync(); });
gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(deep.p);
gl.uniformMatrix4fv(deep.u.L, false, light); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
boxes.draw(); crewBoxes.draw(); crewRounds.draw(); clear.draw();
gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
var g = mood.bg.map(function (v) { return Math.pow(v, 1 / 2.2); });
gl.clearColor(g[0], g[1], g[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
var u = main.u; gl.useProgram(main.p);
gl.uniformMatrix4fv(u.V, false, view); gl.uniformMatrix4fv(u.L, false, light); gl.uniform3fv(u.eye, eye); gl.uniform3fv(u.sun, sun); gl.uniform3fv(u.key, mood.key); gl.uniform3fv(u.sky, mood.sky); gl.uniform3fv(u.low, mood.low);
gl.uniform4f(u.pool, 0, mid[2] - 2, 1 / Math.pow(half * .95, 2), mood.pool); gl.uniform4fv(u.area, area); gl.uniform1f(u.soft, 1.15 / SH);
gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, map); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shade); gl.uniform1i(u.M, 0); gl.uniform1i(u.O, 1);
gl.uniform1f(u.plate, 1); boxes.draw(); rounds.draw(); crewBoxes.draw(); crewRounds.draw();
gl.uniform1f(u.plate, 20); floor.draw(); plate.draw(); gl.uniform1f(u.plate, 1);
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); clear.draw(); gl.depthMask(true);
gl.bindVertexArray(null);
}
function size() {
var r = box.getBoundingClientRect();
if (!r.width || !r.height) return false;
var k = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (r.width * r.height))) * dense, w = Math.round(r.width * k), h = Math.round(r.height * k), changed = Math.abs(W - r.width) > 1 || Math.abs(Hh - r.height) > 1;
if (canvas.width === w && canvas.height === h && !changed) return false;
canvas.width = w; canvas.height = h;
if (changed) { W = r.width; Hh = r.height; fit(); see(yaw0, pitch0); layPlate(); if (pads.length) places(); }
return true;
}
var FACE = spin(1, 0, 0, Math.PI / 2), K = .74;
function plan(c, d, kind) {
var base = kind % 3 === 1
? [[0, 0, .1, 0, 1.3, .4, 1.2, 'dark'], [0, -1.5, -.1, 0, .42, .72, 1.9, 'dark'], [0, 1.5, -.1, 0, .42, .72, 1.9, 'dark'], [1, -1.95, -.1, 1.1, .4, .06, .4, 'grey', 0, LYING], [1, 1.95, -.1, 1.1, .4, .06, .4, 'grey', 0, LYING], [1, -1.95, -.1, -1.1, .4, .06, .4, 'grey', 0, LYING], [1, 1.95, -.1, -1.1, .4, .06, .4, 'grey', 0, LYING]]
: [[0, 0, .1, 0, 1.4, .36, 1.35, 'grey'], ['w', -1.75, -.15, 1.05, .74, .34, .74, 'dark'], ['w', 1.75, -.15, 1.05, .74, .34, .74, 'dark'], ['w', -1.75, -.15, -1.05, .74, .34, .74, 'dark'], ['w', 1.75, -.15, -1.05, .74, .34, .74, 'dark']];
var head = kind % 3 === 2
? [[1, 0, -.95, 0, .4, .25, .4, 'dark'], [1, 0, -.1, 0, 1.25, .8, 1.25, c], [1, 0, .05, 1.1, .62, .22, .62, 'white', 0, FACE], ['e', 0, .05, 1.36, .3, .06, .3, 'ink', 0, FACE]]
: [[1, 0, -1.05, 0, .4, .25, .4, 'dark'], [0, 0, 0, 0, 1.45, .85, 1.1, c], [0, 0, 0, 1.12, 1.18, .62, .05, 'ink'], ['e', -.48, .08, 1.2, .24, .05, .24, 'lime', .9, FACE], ['e', .48, .08, 1.2, .24, .05, .24, 'lime', .9, FACE]];
var hat = kind % 4 === 3
? [[0, 0, -.12, 0, .95, .3, .75, d], [1, -.5, .28, 0, .28, .1, .28, d], [1, .5, .28, 0, .28, .1, .28, d]]
: kind % 4 === 2 ? [[1, 0, -.1, 0, .16, .35, .16, 'grey'], ['l', 0, .42, 0, .75, .26, .5, d], [0, 0, .42, .5, .5, .1, .06, 'lime', .7]]
: [[1, 0, 0, 0, .07, .5, .07, 'grey'], [1, 0, .62, 0, .24, .22, .24, 'yellow', .35]];
return [
[.9, base],
[2.45, [[0, 0, -.6, 0, 1.5, .585, 1.05, c], [0, 0, .6, 0, 1.5, .585, 1.05, kind % 2 ? d : c], [0, 0, .1, 1.08, .85, .55, .05, 'ink'], [0, -.2, .22, 1.14, .42, .07, .02, 'lime', .9], [0, -.38, -.1, 1.14, .24, .07, .02, 'lime', .9]]],
[2.35, [[1, -1.72, .3, .1, .42, .28, .42, 'dark', 0, LYING], [1, 1.72, .3, .1, .42, .28, .42, 'dark', 0, LYING], [0, -1.78, -.15, 1.35, .17, .17, 1.4, 'grey'], [0, 1.78, -.15, 1.35, .17, .17, 1.4, 'grey']]],
[4.85, head], [6.05, hat]
];
}
function putParts(list, p, q, k, more) {
for (var i = 0; i < list.length; i++) {
var a = list[i], w = turn(q, [a[1] * k, a[2] * k, a[3] * k]), kindOf = a[0], r = a[9] ? qmul(q, a[9]) : q, hy = a[5];
if (kindOf === 'w') r = qmul(qmul(q, spin(1, 0, 0, more.roll)), LYING);
if (kindOf === 'l') r = qmul(q, spin(0, 1, 0, more.time * 5));
if (kindOf === 'e' && more.blink) { r = qmul(q, FACE); }
var pile = kindOf === 0 ? crewBoxes : crewRounds, round = kindOf !== 0 && kindOf !== 'l';
if (kindOf === 'l') pile = crewBoxes;
pile.set(pile.add(), p[0] + w[0], p[1] + w[1], p[2] + w[2], a[4] * k, hy * k, (kindOf === 'e' && more.blink ? .12 : 1) * a[6] * k, r, BOX[a[7]], round || kindOf === 0 || kindOf === 'l' ? a[8] || 0 : 0);
}
}
var now = 0, rovers = [], drones = [], couriers = [], point = null, bench = null, falling = false, live = [];
function far2(a, b) { var x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return x * x + y * y + z * z; }
function* wait(s) { while (s > 0) s -= yield; }
var GW, GH, gx, gz;
function gridFor(me) {
gx = Math.floor(-half - 40); gz = Math.floor(z0 - 22); GW = Math.ceil(2 * half + 80); GH = Math.ceil(rowEnd - z0 + 60);
var g = new Uint8Array(GW * GH), block = function (x0, x1, y0, y1) { for (var z = Math.max(0, Math.floor(y0 - gz)); z < Math.min(GH, y1 - gz); z++) for (var x = Math.max(0, Math.floor(x0 - gx)); x < Math.min(GW, x1 - gx); x++) g[z * GW + x] = 1; };
things.forEach(function (t) { if (t.len && !t.held && t.p[1] < 5 && (t.state === 'home' || t.state === 'due')) block(t.home[0] - t.len / 2 - 2.6, t.home[0] + t.len / 2 + 2.6, t.home[2] - 3.4, t.home[2] + 3.4); });
rovers.forEach(function (r) { if (r !== me && !r.moving) block(r.p[0] - 4, r.p[0] + 4, r.p[2] - 4, r.p[2] + 4); });
if (made && !(bench && me === bench.robot)) block(corner[0] - 4.4, corner[0] + 4.4, corner[2] - 4.4, corner[2] + 4.4);
return g;
}
function route(a, b, me) {
var g = gridFor(me), cell = function (p) { return clamp(Math.round(p[2] - gz), 0, GH - 1) * GW + clamp(Math.round(p[0] - gx), 0, GW - 1); }, s = cell(a), e = cell(b);
var cost = new Int32Array(GW * GH).fill(1e9), from = new Int32Array(GW * GH).fill(-1), done = new Uint8Array(GW * GH), heap = [], ex = e % GW, ey = (e / GW) | 0;
var push = function (i, f) { heap.push([f, i]); for (var c = heap.length - 1; c;) { var u = (c - 1) >> 1; if (heap[u][0] <= heap[c][0]) break; var h = heap[u]; heap[u] = heap[c]; heap[c] = h; c = u; } };
var pop = function () { var top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (var i = 0; ;) { var c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; var h = heap[c]; heap[c] = heap[i]; heap[i] = h; i = c; } } return top[1]; };
cost[s] = 0; push(s, 0); g[s] = 0; g[e] = 0;
while (heap.length) {
var i = pop();
if (i === e) break;
if (done[i]) continue;
done[i] = 1;
var x = i % GW, y = (i / GW) | 0;
for (var dy = -1; dy < 2; dy++) for (var dx = -1; dx < 2; dx++) {
var X = x + dx, Y = y + dy, j = Y * GW + X;
if ((!dx && !dy) || X < 0 || Y < 0 || X >= GW || Y >= GH) continue;
if (done[j]) continue;
var c = cost[i] + (dx && dy ? 14 : 10) * (g[j] ? 30 : 1);
if (c < cost[j]) { cost[j] = c; from[j] = i; push(j, c + 10 * Math.hypot(X - ex, Y - ey)); }
}
}
var path = [];
for (var k = e; k !== -1; k = from[k]) path.push([k % GW + gx, 0, ((k / GW) | 0) + gz]);
path.reverse();
var free = function (p, q) { var n = Math.ceil(Math.hypot(q[0] - p[0], q[2] - p[2]) * 2); for (var i = 1; i < n; i++) { var u = i / n; if (g[Math.round(mix(p[2], q[2], u) - gz) * GW + Math.round(mix(p[0], q[0], u) - gx)]) return false; } return true; };
var out = [path[0]];
for (var m = 0; m < path.length - 1;) { var n = path.length - 1; while (n > m + 1 && !free(path[m], path[n])) n--; out.push(path[n]); m = n; }
out[out.length - 1] = [b[0], 0, b[2]];
return out;
}
function lights(path, col) {
var l = [], seen = {};
for (var i = 1; i < path.length; i++) {
var a = path[i - 1], b = path[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2])));
for (var k = 0; k <= n; k++) { var x = Math.floor(mix(a[0], b[0], k / n)) + .5, z = Math.floor(mix(a[2], b[2], k / n)) + .5, id = x + ',' + z; if (!seen[id] && !glowing[id]) { seen[id] = 1; l.push([x, z, col, i]); glowing[id] = 1; } }
}
return l;
}
function dim(l, i) { delete glowing[l[i][0] + ',' + l[i][1]]; shineStud(l[i][0], l[i][1], null, false); l.splice(i, 1); }
function Rover(c, d, kind, p, yaw) {
this.c = c; this.d = d; this.plan = plan(c, d, kind); this.p = p; this.yaw = yaw; this.speed = 0; this.roll = 0; this.look = 0; this.hop = 0; this.load = []; this.lit = []; this.blink = rnd() * 5; this.moving = false; this.ready = false; this.full = 1; this.bay = null;
rovers.push(this);
}
Rover.prototype.turnTo = function (yaw, dt, rate) { var d = ((yaw - this.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; this.yaw += clamp(d, -rate * dt, rate * dt); return Math.abs(d); };
Rover.prototype.drive = function* (to, pace) {
var path = route(this.p, to, this), i = 1, r = this;
r.moving = true; r.lit = lights(path, BOX[r.c]); var dark = r.lit.slice(), beam = 0;
while (i < path.length) {
var dt = yield; for (beam += dt * 120; dark.length && beam >= 1; beam--) { var s = dark.shift(); if (r.lit.indexOf(s) >= 0) shineStud(s[0], s[1], s[2], true); }
var q = path[i], x = q[0] - r.p[0], z = q[2] - r.p[2], left = Math.hypot(x, z), last = i === path.length - 1;
if (left < (last ? .18 : 1.6)) { i++; continue; }
var aim = Math.atan2(x, z), sy = Math.sin(aim), cy = Math.cos(aim);
rovers.forEach(function (o) { if (o === r) return; var dx = o.p[0] - r.p[0], dz = o.p[2] - r.p[2], ahead = dx * sy + dz * cy, side = dx * cy - dz * sy; if (ahead > -1.5 && ahead < Math.min(10, left + 1.5) && Math.abs(side) < 5) aim += (side > .8 ? -1.15 : 1.15) * (1 - Math.abs(side) / 5) * Math.min(1, (10 - ahead) / 6); });
var off = r.turnTo(aim, dt, 3.4), want = off > 1 ? 0 : (pace || 9) * (1 - off * .6) * (last ? clamp(left / 3.5, .22, 1) : 1);
rovers.forEach(function (o) { if (o === r || o.rank < r.rank) return; var dx = o.p[0] - r.p[0], dz = o.p[2] - r.p[2], d = Math.hypot(dx, dz); if (d < 5.6 && dx * Math.sin(r.yaw) + dz * Math.cos(r.yaw) > d * .5) want = 0; });
r.speed += clamp(want - r.speed, -26 * dt, 14 * dt);
r.p[0] += Math.sin(r.yaw) * r.speed * dt; r.p[2] += Math.cos(r.yaw) * r.speed * dt; r.roll += r.speed * dt / (.74 * K);
for (var k = r.lit.length - 1; k >= 0; k--) if (Math.hypot(r.lit[k][0] - r.p[0], r.lit[k][1] - r.p[2]) < 2) dim(r.lit, k);
if (r.lit.length && r.lit[0][3] < i) dim(r.lit, 0);
}
embers = embers.concat(r.lit); r.lit = [];
r.speed = 0; r.moving = false;
};
Rover.prototype.carry = function (dt) {
this.full = Math.min(1, this.full + dt * 2.6); var r = this, f = [Math.sin(r.yaw), Math.cos(r.yaw)], q = spin(0, 1, 0, r.yaw);
r.load.forEach(function (t, i) { t.p = [r.p[0] + f[0] * 3, 1.75 + r.p[1] + i * H + (t.bottom || 0), r.p[2] + f[1] * 3]; t.q = q; t.size = ease(r.full); t.draw(); });
};
Rover.prototype.draw = function (dt) {
var r = this, y = r.p[1];
if (r.hop > 0) { r.hop = Math.max(0, r.hop - dt * 2.2); y += Math.abs(Math.sin(r.hop * Math.PI * 2)) * 1.6 * r.hop; }
r.blink -= dt; if (r.blink < -.13) r.blink = 2 + rnd() * 5;
var q = spin(0, 1, 0, r.yaw), more = { roll: r.roll, time: now, blink: r.blink < 0 };
var goal = point && !r.moving ? clamp(((Math.atan2(point[0] - r.p[0], point[2] - r.p[2]) - r.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI, -1.1, 1.1) : 0;
r.look += (goal - r.look) * Math.min(1, dt * 5);
r.plan.forEach(function (m, i) {
var up = m[0] * K, bounce = i > 0 ? Math.sin(now * 9 + r.rank) * .03 * Math.min(1, r.speed / 5) : 0;
putParts(m[1], [r.p[0], y + up + bounce, r.p[2]], i > 2 ? qmul(q, spin(0, 1, 0, r.look)) : q, K, more);
});
};
function Drone(c, p) { this.c = c; this.p = p; this.v = [0, 0, 0]; this.yaw = rnd() * TAU; this.cargo = null; this.home = p.slice(); this.power = 1; this.late = this.left = 0; this.angle = rnd() * 9; drones.push(this); }
Drone.prototype.steer = function (to, dt) {
var d = this, x = to[0] - d.p[0], y = to[1] - d.p[1], z = to[2] - d.p[2], l = Math.hypot(x, y, z), k = l > 9 ? 9 / l : 1;
[x, y, z].forEach(function (s, i) { d.v[i] += clamp(s * k * 20 - d.v[i] * 8.4, -90, 90) * dt; });
d.left = l;
drones.forEach(function (o) {
var X = d.p[0] - o.p[0] + (d.v[0] - o.v[0]) * .17, Y = d.p[1] - o.p[1] + (d.v[1] - o.v[1]) * .17, Z = d.p[2] - o.p[2] + (d.v[2] - o.v[2]) * .17, l2 = Math.hypot(X, Y * .8, Z);
if (o === d || d.holds || l2 > 6 || (o.holds && d.cargo && d.cargo.letter === o.over) || o.power < .3 || d.power < .3 || (d.pad != null && !o.holds && o.left > d.left)) return;
var f = (6 - l2) * 40 * dt / (l2 + .4) * Math.pow(Math.min(1, l / 6), 2) * (d.late < 4 ? 1 : 0);
d.v[0] += X * f + Z * f * .4; d.v[1] += (Math.abs(Y) + 1) * f; d.v[2] += Z * f - X * f * .4;
});
for (var i = 0; i < 3; i++) d.p[i] += d.v[i] * dt;
if (d.p[1] < .7) d.p[1] = .7;
return l;
};
Drone.prototype.fly = function* (to, near) { this.late = 0; for (;;) { var dt = yield; this.late += dt; if (this.steer(typeof to === 'function' ? to() : to, dt) <= (near || .5)) break; } this.late = 0; };
Drone.prototype.rest = function (dt) {
var d = this, over = Math.hypot(d.p[0] - d.home[0], d.p[2] - d.home[2]) < .5, y = over ? d.home[1] : d.home[1] + 7;
d.steer([d.home[0], y, d.home[2]], dt);
if (over && d.p[1] < d.home[1] + .3) d.power = Math.max(0, d.power - dt * .8);
};
Drone.prototype.draw = function (dt) {
var d = this; d.angle += dt * 41 * d.power;
var tip = qmul(spin(1, 0, 0, clamp(d.v[2] * .028, -.4, .4)), spin(0, 0, 1, clamp(-d.v[0] * .028, -.4, .4))), q = qmul(tip, spin(0, 1, 0, d.yaw)), k = .86, p = d.p;
var box1 = function (x, y, z, a, b, c, col, glow, r) { var w = turn(q, [x * k, y * k, z * k]); crewBoxes.set(crewBoxes.add(), p[0] + w[0], p[1] + w[1], p[2] + w[2], a * k, b * k, c * k, r ? qmul(q, r) : q, BOX[col], glow || 0); };
box1(0, 0, 0, 1.05, .36, .8, d.c); box1(0, .5, 0, .6, .16, .5, 'dark'); box1(0, -.05, .82, .6, .22, .05, 'ink'); box1(-.22, -.02, .88, .12, .12, .03, 'lime', .9); box1(.22, -.02, .88, .12, .12, .03, 'lime', .9);
box1(0, .12, 0, 2.15, .1, .14, 'grey', 0, spin(0, 1, 0, Math.PI / 4)); box1(0, .12, 0, 2.15, .1, .14, 'grey', 0, spin(0, 1, 0, -Math.PI / 4));
[[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(function (s, i) {
var w = turn(q, [s[0] * 1.5 * k, .32 * k, s[1] * 1.5 * k]);
crewRounds.set(crewRounds.add(), p[0] + w[0], p[1] + w[1], p[2] + w[2], .2, .2, .2, q, BOX.dark, 0);
crewBoxes.set(crewBoxes.add(), p[0] + w[0], p[1] + w[1] + .24, p[2] + w[2], 1.02, .025, .09, qmul(q, spin(0, 1, 0, d.angle * (i % 2 ? 1 : -1) + i)), BOX.white, 0);
clear.set(clear.add(), p[0] + w[0], p[1] + w[1] + .24, p[2] + w[2], 1.05, .02, 1.05, q, BOX.white, -.001 - .16 * d.power);
});
if (d.cargo || d.holds) {
var len = d.cargo ? d.hang : .5;
crewBoxes.set(crewBoxes.add(), p[0], p[1] - .3 - len / 2, p[2], .07, len / 2, .07, UP, BOX.grey, 0);
}
if (d.cargo) { var t = d.cargo; t.p = [p[0], p[1] - .3 - d.hang - (t.top || H / 2 + .2), p[2]]; t.q = qmix(t.q, UP, Math.min(1, dt * 7)); t.size = 1; t.draw(); }
};
Drone.prototype.hang = .7;
Drone.prototype.lift = function (t) { return .3 + this.hang + (t.top || H / 2 + .2); };
function ready(t) { return !things.some(function (o) { return o.letter === t.letter && o.level < t.level && o.state !== 'home'; }); }
function lay(t) { t.state = 'click'; t.t = 0; t.from = t.p.slice(); live.push(t); }
Drone.prototype.life = function* () {
var d = this;
for (;;) {
var r = rovers.find(function (o) { return o.ready && o.load.length && !o.taken && ready(o.load[o.load.length - 1]); });
if (!r || falling) { d.rest(yield); continue; }
var t = r.load[r.load.length - 1]; r.taken = d;
while (d.power < 1) d.power = Math.min(1, d.power + (yield) * 3);
yield* d.fly(function () { return [t.p[0], t.p[1] + 5 + clamp((Math.hypot(t.p[0] - d.p[0], t.p[2] - d.p[2]) - 2) * 1.3, 0, 9), t.p[2]]; }, 1.2);
yield* d.fly(function () { return [t.p[0], t.p[1] + d.lift(t), t.p[2]]; }, .16);
r.load.pop(); r.taken = null; d.cargo = t; t.state = 'air';
var high = Math.max(13, t.home[1] + 5);
yield* d.fly([d.p[0], high * .6, d.p[2]], 2);
yield* d.fly([t.home[0], Math.max(high, t.home[1] + 5), t.home[2]], 1.6);
while (!ready(t)) d.steer([t.home[0] + (d.pad - 1) * 5, high + 5, t.home[2] + 2], yield);
yield* d.fly([t.home[0], t.home[1] + d.lift(t) + .45, t.home[2]], .13);
d.cargo = null; lay(t);
yield* d.fly([d.p[0], high, d.p[2] + 2], 3);
}
};
var bays = []; [-1, 1].forEach(function (s) { for (var i = 0; i < 6; i++) bays.push({ side: s, z: rowEnd + 6 + i * 4.8 }); });
var docks = [-.62, 0, .6].map(function (f) { return [Math.round(f * half), 0, rowEnd + 7]; });
Rover.prototype.life = function* (first) {
var r = this, side = r.p[0] < 0 ? -1 : 1;
for (;;) {
if (!first) {
while (!todo.length || falling) {
if (r.retired) { yield* r.drive([side * (half + 32), 0, r.p[2]], 11); if (r.bay) r.bay.by = null; rovers.splice(rovers.indexOf(r), 1); return; }
if (!todo.length && !bench) nextRobot();
yield* wait(.4);
}
r.load = todo.splice(0, 3).reverse(); r.load.forEach(function (t) { t.state = 'load'; }); r.full = 0;
var back = 1; while (back > .06) back = r.turnTo(-side * Math.PI / 2, yield, 4.4);
}
first = false;
var dock;
while (!(dock = docks.filter(function (a) { return !a.by; }).sort(function (a, b) { return Math.abs(a[0] - r.p[0]) - Math.abs(b[0] - r.p[0]); })[0])) yield* wait(.5);
dock.by = r; if (r.bay) r.bay = r.bay.by = null;
yield* r.drive([dock[0], 0, dock[2] + 1.5]);
var away1 = 1; while (away1 > .06) away1 = r.turnTo(dock[0] < 0 ? 1.1 : -1.1, yield, 4);
r.ready = true;
while (r.load.length) yield;
r.ready = false; r.hop = .5; yield* wait(.35);
dock.by = null;
r.bay = bays.filter(function (a) { return a.side === side && !a.by; })[0]; r.bay.by = r;
yield* r.drive([side * (half + 16), 0, r.bay.z], 11);
yield* wait(.3 + rnd() * .8);
}
};
var made = 0, stand = 0, corner, pads = [];
function edge(z) { var a = 0, b = half * 3; for (var i = 0; i < 24; i++) { var m = (a + b) / 2; if (onto(view, [m, 0, z])[0] < .9) a = m; else b = m; } return a; }
function places() {
see(yaw0, pitch0);
var end = rowsOf[0].x + rowsOf[0].w + 1, right = edge(z0 - 6), room = right - end;
if (words.length > 1 && room > 34) { corner = [Math.round(end + 9), 0, z0 - 5]; }
else corner = [Math.round(half * (W / Hh < 1.25 ? .52 : .3)), 0, rowEnd + (W / Hh < 1.25 ? 13 : 14)];
var gap = Math.min(6, (room - (corner[2] < 0 ? 15 : 4)) / 3), back = gap < 4.6 ? 13 : 5;
if (back > 5) { gap = 5.6; right = edge(z0 - back); }
drones.forEach(function (d) { if (d.pad != null) d.home = [right - (2.2 - d.pad) * gap, .75, z0 - back - d.pad]; });
}
function nextRobot() {
var c = BRIGHT[(made * 3 + 4) % 8], d = BRIGHT[(made * 5 + 2) % 8], kind = made + 1, spot = corner.slice();
made++;
bench = { p: spot, parts: [], c: c, d: d, kind: kind };
plan(c, d, kind).forEach(function (m, i) {
var t = new Thing(m[1].map(function (a) { return { round: a[0] !== 0 && a[0] !== 'l', at: [a[1] * K, a[2] * K, a[3] * K], h: [a[4] * K, a[5] * K, a[6] * K], c: BOX[a[7]], glow: 0, q: a[0] === 'w' ? LYING : a[9] }; }));
t.home = [spot[0], m[0] * K, spot[2]]; t.level = i; t.letter = 'robot' + made; t.state = 'due'; t.size = 0; t.top = [.9, 1.3, .7, 1, .9][i]; t.bottom = .1; t.draw();
bench.parts.push(t); todo.push(t);
});
}
function wake() {
var b = bench, r;
b.parts.forEach(function (t) { t.state = 'gone'; t.size = 0; t.draw(); });
r = new Rover(b.c, b.d, b.kind, b.p.slice(), 0); r.rank = 9 + made; r.plan = plan(b.c, b.d, b.kind); b.robot = r; r.hop = 1;
var old = rovers.filter(function (o) { return o !== r && !o.retired; });
while (old.length > 3) old.shift().retired = true;
r.run = (function* () {
yield* wait(1.1);
var a = 0; while (a < TAU) { var dt = yield; a += dt * 5; r.yaw += dt * 5; }
r.hop = 1; yield* wait(1.2);
for (var way = r.drive([half + 18, 0, z0 + 5], 8), go = way.next(); !go.done; go = way.next(yield)) if (bench === b && Math.hypot(r.p[0] - b.p[0], r.p[2] - b.p[2]) > 8) bench = null;
if (bench === b) bench = null;
r.bay = bays.filter(function (a) { return a.side > 0 && !a.by; })[0]; r.bay.by = r; yield* r.drive([half + 16, 0, r.bay.z]);
yield* r.life(false);
})();
r.run.next();
}
var ordered = [];
function heightAt(x, z, len, d) { var h = 0; things.forEach(function (t) { if (t.len && (t.state === 'home' || t.state === 'click' || t.booked) && !t.held && Math.abs(t.home[0] - x) < (t.len + len) / 2 - .05 && Math.abs(t.home[2] - z) < (t.d + d) / 2 - .05) h = Math.max(h, t.home[1] + H / 2); }); return h; }
function order(x, z) {
var len = 2 + (rnd() * 3 | 0), X = Math.round(x - len / 2) + len / 2, Z = Math.round(z), up = heightAt(X, Z, len, 2) + H / 2, t = brick(len, BRIGHT[rnd() * 8 | 0]);
t.home = [X, up, Z]; t.booked = true; t.letter = 'order' + things.length; t.level = 0; t.order = 50 + ordered.length; t.state = 'air'; ordered.push(t);
var side = X < 0 ? -1 : 1, d = new Drone(t.home[1] > 5 ? 'white' : 'yellow', [clamp(X + side * 26, -half - 22, half + 22), 20, Z + 6]);
drones.pop(); couriers.push(d); d.cargo = t; d.v = [-side * 14, -4, 0];
d.run = (function* () {
yield* d.fly([X, t.home[1] + 6, Z], 1.5);
yield* d.fly([X, t.home[1] + d.lift(t) + .45, Z], .16);
d.cargo = null; t.booked = false; lay(t);
yield* d.fly([X + side * 3, 17, Z], 3);
yield* d.fly([side * (half + 26), 24, Z - 4], 6);
d.gone = true;
})();
d.run.next();
if (ordered.length > 36) { var o = ordered.shift(); o.state = 'gone'; o.size = 0; o.home = [0, -99, 0]; o.draw(); shadeOld = true; }
}
function drop(t, v) { if (t.state === 'gone' || t.state === 'due' || t.state === 'load' || t.state === 'air' || t.state === 'fall') return; t.state = 'fall'; t.v = v; t.w = [0, 1, 2].map(function () { return (rnd() - .5) * 9; }); t.t = 0; t.rest = 0; if (live.indexOf(t) < 0) live.push(t); shadeOld = true; }
function knock(p, reach, force) {
var hit = {};
things.forEach(function (t) {
if (!t.len || t.state !== 'home') return;
var x = t.p[0] - p[0], y = t.p[1] - p[1], z = t.p[2] - p[2], l = Math.hypot(x, y, z);
if (l > reach) return;
hit[t.letter] = Math.min(hit[t.letter] == null ? 99 : hit[t.letter], t.level);
drop(t, [x / (l + .6) * force + (rnd() - .5) * 4, 5 + rnd() * force, 3 + rnd() * force * (z < 0 && rnd() < .3 ? -1 : 1)]);
});
things.forEach(function (t) { if (t.state === 'home' && !t.held && hit[t.letter] < t.level) drop(t, [(rnd() - .5) * 5, rnd() * 3, 2 + rnd() * 5]); });
}
function knockAll() {
if (falling) return;
falling = true;
live.push({ state: 'wave', t: 0 });
}
var heap = {}, QUIET = 1.5;
function live1(t, dt) {
t.t += dt;
if (t.state === 'click') {
var k = Math.min(1, t.t / .09); t.p = [t.home[0], mix(t.from[1], t.home[1], k * k), t.home[2]]; t.q = UP; t.draw();
if (k === 1) { t.state = 'home'; t.p = t.home.slice(); shadeOld = true; if (bench && bench.parts.every(function (o) { return o.state === 'home'; })) { var b = bench; live.push({ state: 'wake', t: 0, b: b }); } return true; }
} else if (t.state === 'wake') { if (t.t > .5) { if (bench === t.b && !bench.robot) wake(); return true; } }
else if (t.state === 'wave') {
var x = -half - 4 + t.t * 95;
things.forEach(function (o) { if ((o.state === 'home' || o.state === 'click') && o.p[0] < x) drop(o, [3 + rnd() * 9, 4 + rnd() * 13, (rnd() - .35) * 15]); });
return x > half + 12;
} else if (t.state === 'fall') {
if (!t.rest) {
t.v[1] -= 46 * dt;
t.p = [t.p[0] + t.v[0] * dt, t.p[1] + t.v[1] * dt, t.p[2] + t.v[2] * dt];
var w = t.w, a = Math.hypot(w[0], w[1], w[2]); if (a > .01) t.q = qmix(UP, qmul(spin(w[0] / a, w[1] / a, w[2] / a, a * dt), t.q), 1);
var X = turn(t.q, [1, 0, 0]), Y = turn(t.q, [0, 1, 0]), Z = turn(t.q, [0, 0, 1]), hx = (t.len || 2) / 2, hz = (t.d || 2) / 2, low = Math.abs(X[1]) * hx + Math.abs(Y[1]) * H / 2 + Math.abs(Z[1]) * hz;
var id = Math.round(t.p[0] / 1.5) + ',' + Math.round(t.p[2] / 1.5), floorAt = heap[id] || 0;
if (floorAt > 2.3) { floorAt = 2.3; if (t.p[1] - low < 2.6) { t.v[0] += (rnd() - .5) * 9; t.v[2] += (rnd() - .3) * 9; } }
if (t.p[1] - low < floorAt) {
t.p[1] = floorAt + low; if (t.v[1] < 0) t.v[1] *= -.3;
t.v[0] *= .72; t.v[2] *= .72; t.w = w.map(function (v) { return v * .55; });
var best = [X, Y, Z].reduce(function (m, v) { return Math.abs(v[1]) > Math.abs(m[1]) ? v : m; }), up = best[1] < 0 ? best.map(function (v) { return -v; }) : best, ax = cross(up, [0, 1, 0]), s = Math.hypot(ax[0], ax[1], ax[2]);
if (s > .001) t.q = qmul(spin(ax[0] / s, 0, ax[2] / s, Math.asin(Math.min(1, s)) * Math.min(1, dt * 16)), t.q);
if (Math.abs(t.v[1]) < 1.6 && s < .06) { t.rest = t.t; heap[id] = floorAt + low * 2 * .9; }
}
t.draw();
} else if (t.t > t.rest + QUIET && (!falling || t.go)) { t.state = 'hop'; t.t = -(t.go || 0); t.from = t.p.slice(); t.q0 = t.q; }
} else if (t.state === 'hop') {
if (t.t < 0) return false;
var span = Math.hypot(t.home[0] - t.from[0], t.home[2] - t.from[2]), u = Math.min(1, t.t / (.42 + span * .012)), e = ease(u), top = Math.max(t.from[1], t.home[1]) + 2.5 + span * .12;
t.p = [mix(t.from[0], t.home[0], e), u < .6 ? mix(t.from[1], top, Math.sin(u / .6 * Math.PI / 2)) : mix(top, t.home[1], Math.pow((u - .6) / .4, 2)), mix(t.from[2], t.home[2], e)]; t.q = qmix(t.q0, UP, e); t.draw();
if (u === 1) { t.state = 'home'; t.p = t.home.slice(); t.q = UP; t.draw(); shadeOld = true; return true; }
}
return false;
}
function loose(dt) {
var down = false;
for (var i = live.length - 1; i >= 0; i--) { if (live1(live[i], dt)) live.splice(i, 1); }
live.forEach(function (t) { if (t.state === 'fall' || t.state === 'hop' || t.state === 'wave') down = true; });
if (falling) {
var fallen = live.filter(function (t) { return t.state === 'fall'; });
if (!live.some(function (t) { return t.state === 'wave'; }) && fallen.length && fallen.every(function (t) { return t.rest && !t.go; })) {
fallen.sort(function (a, b) { return a.level - b.level || a.home[0] - b.home[0]; }).forEach(function (t, k) { t.go = .01 + k * .013; });
}
if (!down) falling = false;
}
if (!down && Object.keys(heap).length) { heap = {}; live.forEach(function (t) { t.go = 0; }); }
}
function step(dt) {
now += dt;
crewBoxes.n = crewRounds.n = clear.n = 0;
if (embers.length) dim(embers, 0);
rovers.slice().forEach(function (r) { r.run.next(dt); });
drones.forEach(function (d) { d.run.next(dt); });
couriers = couriers.filter(function (d) { d.run.next(dt); return !d.gone; });
loose(dt);
rovers.forEach(function (r) { r.carry(dt); r.draw(dt); });
drones.concat(couriers).forEach(function (d) { d.draw(dt); });
bow.forEach(function (t) { var h = t.holder; if (t.state === 'home') { t.p = [t.home[0] + h.p[0] - h.home[0], t.home[1] + h.p[1] - h.home[1], t.home[2] + h.p[2] - h.home[2]]; t.draw(); } });
pads.forEach(function (d) { crewRounds.set(crewRounds.add(), d.home[0], .13, d.home[2], 2.1, .13, 2.1, UP, BOX.grey, 0); crewRounds.set(crewRounds.add(), d.home[0], .27, d.home[2], 1.5, .02, 1.5, UP, BOX[d.c], 0); });
if (made) { stand = Math.min(1, stand + dt * 2.2); var k = ease(stand); crewBoxes.set(crewBoxes.add(), corner[0], .12, corner[2], 3.5 * k, .12, 3.5 * k, UP, BOX.grey, 0); }
var s = Math.min(1, dt * 5);
leanNow[0] += (lean[0] - leanNow[0]) * s; leanNow[1] += (lean[1] - leanNow[1]) * s;
if (!held) turnTo *= Math.exp(-dt * .9);
turnNow += (turnTo - turnNow) * Math.min(1, dt * 9);
}
var held = false, frame = 0, last = 0, shown = true;
bow.map(function (t) { return t.over; }).filter(function (o, i, all) { return all.indexOf(o) === i; }).forEach(function (o) {
var mine = bow.filter(function (t) { return t.over === o; }), mid = mine.reduce(function (s, t) { return s + t.home[0] / mine.length; }, 0);
var d = new Drone('white', [mid, mine[mine.length - 1].home[1] + 1.9, mine[0].home[2]]); d.holds = true; d.over = o; d.yaw = .3;
mine.forEach(function (t) { t.holder = d; });
d.run = (function* () {
for (;;) {
var dt = yield, room = drones.some(function (x) { return x.cargo && x.cargo.letter === o; }) ? 7 : 0;
d.steer([d.home[0] + Math.sin(now * .9 + o) * .28, d.home[1] + room + Math.sin(now * 1.7 + o) * .2, d.home[2] + Math.cos(now * .8 + o) * .22], dt);
}
})();
d.run.next();
});
['yellow', 'magenta', 'sky'].forEach(function (c, i) {
var d = new Drone(c, [0, 0, 0]); d.pad = i; d.run = d.life(); d.run.next(); pads.push(d);
if (i === 2) places();
if (i === 2) pads.forEach(function (o, k) { o.p = k < 2 ? [[-half * .3, 14, rowEnd + 3], [half * .5, 12, rowEnd + 2]][k] : o.home.slice(); });
});
[['blue', 'yellow', 0], ['orange', 'sky', 2], ['teal', 'magenta', 1]].forEach(function (x, i) {
var dock = docks[[0, 2, 1][i]], r = new Rover(x[0], x[1], x[2], [[dock[0], 0, dock[2] + 1.5], [half * .82, 0, rowEnd + 10], [-half - 8, 0, rowEnd + 13]][i], [1.1, -1.3, Math.PI / 2][i]);
r.rank = i; r.load = todo.splice(0, 3).reverse(); r.load.forEach(function (t) { t.state = 'load'; });
r.run = r.life(true); r.run.next();
});
function still() { return root.getAttribute('data-motion') === 'off' && !anyway; }
var seen = 0;
function wakeUp() { seen = now; if (!frame) sync(); }
['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart'].forEach(function (e) { addEventListener(e, wakeUp, ear); });
function tick(t) {
if (now - seen > 150) { frame = 0; return; }
frame = requestAnimationFrame(tick);
var gap = last ? t - last : 16;
if (gap < 11) return;
last = t;
if (keepUp(gap)) return;
for (var k = 0; k < pace; k++) step(Math.min(gap, 40) / 1000);
paint();
}
var beat = 16, ask = 0, time = 0, count = 0, late = 0, each = 0, worse = 0, tired = false;
function keepUp(gap) {
beat = Math.min(beat, gap);
var slow = Math.max(25, beat * 1.5);
if (ask) {
if (--ask) return true;
if (each > slow && dense > .5) { dense = each > 90 ? .5 : Math.max(.5, dense * (each > 45 ? .65 : .8)); size(); }
else if (each > 90 && ++worse > 1) { tired = true; sync(); box.dispatchEvent(new Event('tired')); }
return false;
}
time += Math.min(gap, 1000); count++; if (gap > slow) late++;
if (time < 1500 || count < 6) return false;
each = time / count;
if (late * 2 > count) { if (dense > .5 || each > 90) { ask = 4; beat = 99; } } else worse = 0;
time = count = late = 0;
return false;
}
function sync() {
var go = shown && !tired && !document.hidden && !still();
if (go && !frame) { last = 0; frame = requestAnimationFrame(tick); }
if (!go && frame) { cancelAnimationFrame(frame); frame = 0; }
}
var from = null;
function spot(e) { var r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }
function tap(n) {
var g = ground(n[0], n[1]), best = null, near = Infinity;
rovers.concat(drones).forEach(function (r) {
var c = [r.p[0], r.p[1] + (r.plan ? 2.4 : 0), r.p[2]], k = (c[0] - eye[0]) * g.d[0] + (c[1] - eye[1]) * g.d[1] + (c[2] - eye[2]) * g.d[2];
if (Math.sqrt(far2(c, [eye[0] + g.d[0] * k, eye[1] + g.d[1] * k, eye[2] + g.d[2] * k])) < 2.3 && k < near) { near = k; best = r; }
});
if (best) { if (!best.plan) best.v[1] += 16; else if (!best.hop) best.hop = 1; return; }
things.forEach(function (t) {
if (!t.len || t.state !== 'home') return;
var lo = 0, hi = near, h = [t.len / 2, H / 2, t.d / 2];
for (var i = 0; i < 3; i++) { var a = (t.p[i] - h[i] - eye[i]) / g.d[i], b = (t.p[i] + h[i] - eye[i]) / g.d[i]; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); }
if (lo < hi && lo < near) { near = lo; best = t; }
});
if (best) knock([eye[0] + g.d[0] * near, eye[1] + g.d[1] * near, eye[2] + g.d[2] * near], 3.1, 11);
else order(g.p[0], g.p[2]);
}
canvas.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY, turnTo, false]; }, ear);
addEventListener('pointermove', function (e) {
if (!shown || still()) return;
var n = spot(e);
if (from) {
var dx = e.clientX - from[0];
if (Math.abs(dx) > 8) { from[3] = held = true; canvas.style.cursor = 'grabbing'; }
if (held) turnTo = clamp(from[2] - dx / W * 1.6, -1.05, 1.05);
}
if (e.pointerType === 'mouse' && Math.abs(n[0]) < 1.4 && Math.abs(n[1]) < 1.6) { lean = [-n[0] * .07, -n[1] * .035]; point = ground(n[0], n[1]).p; } else { lean = [0, 0]; point = null; }
}, ear);
addEventListener('pointerup', function (e) { if (from && !from[3] && e.target === canvas && !still()) tap(spot(e)); from = null; held = false; canvas.style.cursor = ''; }, ear);
addEventListener('pointercancel', function () { from = null; held = false; canvas.style.cursor = ''; }, ear);
setMood(); size();
things.forEach(function (t) { t.draw(); });
step(.0001); paint();
box.classList.add('is-live');
var wide = new ResizeObserver(function () { if (size()) paint(); }), onScreen = new IntersectionObserver(function (l) { shown = l[0].isIntersecting; sync(); });
wide.observe(box); onScreen.observe(box);
document.addEventListener('visibilitychange', sync, ear);
document.addEventListener('stop', function () { if (root.getAttribute('data-motion') === 'off') anyway = false; sync(); }, ear);
document.addEventListener('shift', function () { setMood(); if (!frame) paint(); }, ear);
canvas.addEventListener('webglcontextlost', function () { cancelAnimationFrame(frame); frame = 0; shown = false; box.classList.remove('is-live'); box.dispatchEvent(new Event('lost')); }, ear);
rnd = Math.random;
if (still()) setTimeout(function () { for (var i = 0; i < 1650; i++) step(.04); paint(); }, 60);
sync();
return {
knock: knockAll, order: order, step: step, paint: paint, crew: rovers, air: drones, things: things,
pace: function (n) { pace = n; }, left: function () { return jobs.filter(function (t) { return t.state !== 'home'; }).length; }, all: jobs.length,
end: function () { over.abort(); wide.disconnect(); onScreen.disconnect(); cancelAnimationFrame(frame); frame = 0; shown = false; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
};
};
window.yard.can = function (c) { return !!(CAPS[c] || OVER[c]); };
window.yards = (window.yards || []).filter(function (y) { if (y.box.isConnected) return true; y.site.end(); return false; });
Array.prototype.forEach.call(document.querySelectorAll('[data-yard]'), function (here) {
if (here.taken) return;
here.taken = true;
var site = null, next = here.nextElementSibling, tools = next && next.classList.contains('yard__tools') ? next : null;
try { site = window.yard(here, here.getAttribute('data-yard').split('|')); } catch (e) { console.warn('The building site stays a picture:', e.message); }
var knock = tools && tools.querySelector('[data-knock]');
var still = function () {
if (!here.hasAttribute('data-still')) { if (!here.classList.contains('is-live')) here.style.display = 'none'; return; }
var img = here.querySelector('.yard__still') || here.insertBefore(document.createElement('img'), here.firstChild);
img.className = 'yard__still'; img.alt = ''; img.onload = function () { here.classList.remove('is-live'); };
img.src = here.getAttribute('data-still') + (document.documentElement.getAttribute('data-theme') === 'paper' ? 'day' : 'night') + (here.clientWidth < 700 ? '-phone' : '') + '.webp';
};
if (site) {
window.yards.push({ box: here, site: site });
if (knock) { knock.hidden = false; knock.addEventListener('click', function () { site.knock(); }); }
['lost', 'tired'].forEach(function (e) { here.addEventListener(e, function () { still(); if (tools) tools.hidden = true; document.addEventListener('shift', still); }); });
} else {
still(); document.addEventListener('shift', still);
if (tools) tools.hidden = true;
}
});
})();

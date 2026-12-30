(function () {
'use strict';
var edition = (document.currentScript ? document.currentScript.src : '').replace(/^[^?]*/, '');
var root = document.documentElement, base = root.getAttribute('data-base') || '', TAU = Math.PI * 2, toys = window.toys = {};
var BRIGHT = ['yellow', 'orange', 'magenta', 'purple', 'blue', 'sky', 'teal', 'lime'], COL = {};
BRIGHT.concat('white', 'tan', 'red', 'ink').forEach(function (n) { COL[n] = getComputedStyle(root).getPropertyValue('--' + n).trim(); });
function el(s, box) { return (box || document).querySelector(s); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function dice(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
function clock(s) { return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2); }
function inWords(s) { s = Math.round(s); var m = Math.floor(s / 60); return (m ? m + (m === 1 ? ' minute ' : ' minutes ') : '') + (s % 60 || !m ? s % 60 + (s % 60 === 1 ? ' second' : ' seconds') : '').trim(); }
function heart(box, tick, stopped) {
var id = 0, last = 0, on = false, seen = true;
function go(t) { id = requestAnimationFrame(go); var d = last ? t - last : 16; if (d < 11) return; last = t; tick(Math.min(d, 50) / 1000); }
function sync() {
var run = on && seen && !document.hidden;
if (run && !id) { last = 0; id = requestAnimationFrame(go); } else if (!run && id) { cancelAnimationFrame(id); id = 0; }
}
new IntersectionObserver(function (l) { seen = l[0].isIntersecting; sync(); }).observe(box);
document.addEventListener('visibilitychange', sync);
document.addEventListener('stop', function () { if (on && root.getAttribute('data-motion') === 'off') { on = false; sync(); if (stopped) stopped(); } });
return { start: function () { on = true; sync(); }, stop: function () { on = false; sync(); } };
}
function lightsOut(box) {
var canvas = el('canvas', box), g = canvas.getContext('2d'), say = el('[data-say]', box), time = el('[data-time]', box), slots = box.querySelectorAll('.finds li'), over = el('.toy__over', box), after = el('[data-after]', box);
var FAST = 8.5, FAR = 11, FAT = .8, RAYS = 2200;
var C, R, U, wall, hue, known, hits, full, mem, m, bot, goals, trail, path, mode = '', t, found, beam, angle, lit, seed, best, keys = {}, aim = null, think, beat, ready = false;
function build() {
var r = dice(seed), rooms = [], n = Math.floor(r() * 8);
wall = new Uint8Array(C * R); hue = new Uint8Array(C * R); known = new Uint8Array(C * R); hits = new Uint8Array(C * R);
function put(x, y, h) { wall[y * C + x] = 1; hue[y * C + x] = h % 8; }
for (var x = 0; x < C; x++) { put(x, 0, n); put(x, R - 1, n + 1); }
for (var y = 1; y < R - 1; y++) { put(0, y, n + 2); put(C - 1, y, n + 3); }
(function cut(x0, y0, x1, y1, deep) {
var w = x1 - x0 + 1, h = y1 - y0 + 1, up = w > h * .9, len = up ? w : h, other = up ? h : w, at = -1, MIN = 7;
if (len >= 2 * MIN + 1 && !(deep > 2 && r() < .2)) for (var k = 0; k < 24 && at < 0; k++) {
var p = (up ? x0 : y0) + MIN + Math.floor(r() * (len - 2 * MIN));
if (up ? wall[(y0 - 1) * C + p] && wall[(y1 + 1) * C + p] : wall[p * C + x0 - 1] && wall[p * C + x1 + 1]) at = p;
}
if (at < 0) { rooms.push([x0, y0, x1, y1]); return; }
n += 3;
for (var i = 0; i < other; i++) put(up ? at : x0 + i, up ? y0 + i : at, n);
for (var d = 0; d < (other > 15 && r() < .6 ? 2 : 1); d++) {
var door = 1 + Math.floor(r() * (other - 5));
for (var j = 0; j < 4; j++) wall[(up ? y0 + door + j : at) * C + (up ? at : x0 + door + j)] = 0;
}
if (up) { cut(x0, y0, at - 1, y1, deep + 1); cut(at + 1, y0, x1, y1, deep + 1); } else { cut(x0, y0, x1, at - 1, deep + 1); cut(x0, at + 1, x1, y1, deep + 1); }
})(1, 1, C - 2, R - 2, 0);
rooms.forEach(function (q) {
var w = q[2] - q[0] - 5, h = q[3] - q[1] - 5;
if (w < 2 || h < 2 || r() < .25) return;
var a = 2 + (w > 3 && r() < .5 ? 1 : 0), b = 2 + (h > 3 && r() < .4 ? 1 : 0), cx = q[0] + 3 + Math.floor(r() * (w - a + 1)), cy = q[1] + 3 + Math.floor(r() * (h - b + 1)), c = Math.floor(r() * 8);
for (var y = 0; y < b; y++) for (var x = 0; x < a; x++) put(cx + x, cy + y, c);
});
function free(i) { for (var y = -1; y < 2; y++) for (var x = -1; x < 2; x++) if (wall[i + y * C + x]) return false; return true; }
function spot(q) { for (var k = 0; k < 60; k++) { var i = (q[1] + 1 + Math.floor(r() * (q[3] - q[1] - 1))) * C + q[0] + 1 + Math.floor(r() * (q[2] - q[0] - 1)); if (free(i)) return i; } return -1; }
var first = rooms.splice(Math.floor(r() * rooms.length), 1)[0], s = spot(first), far = new Int16Array(C * R).fill(-1), q = [s];
far[s] = 0;
for (var k = 0; k < q.length; k++) [1, -1, C, -C].forEach(function (o) { var j = q[k] + o; if (far[j] < 0 && !wall[j] && free(j)) { far[j] = far[q[k]] + 1; q.push(j); } });
var spots = rooms.map(spot).filter(function (i) { return i >= 0 && far[i] > 0; }).sort(function (a, b) { return far[b] - far[a]; });
while (spots.length < 5) { var e = q[Math.floor(r() * q.length)]; if (far[e] > 8 && spots.indexOf(e) < 0) spots.push(e); }
goals = spots.slice(0, 5).map(function (i, k) { return { i: i, x: i % C + .5, y: Math.floor(i / C) + .5, c: BRIGHT[(n + k * 3) % 8], seen: false, got: false }; });
bot = { x: s % C + .5, y: Math.floor(s / C) + .5, vx: 0, vy: 0, a: -Math.PI / 2 };
trail = []; path = []; t = 0; found = 0; beam = []; angle = 0; lit = 0; think = 0;
paintRoom(); mem = sheet(); m = mem.getContext('2d');
Array.prototype.forEach.call(slots, function (l) { l.className = ''; });
time.textContent = '0:00';
}
function sheet() { var c = document.createElement('canvas'); c.width = C * U; c.height = R * U; return c; }
function stud(x, cx, cy, k, top, low) {
x.fillStyle = low; x.beginPath(); x.arc(cx + k * .16, cy + k * .24, k, 0, TAU); x.fill();
x.fillStyle = top; x.beginPath(); x.arc(cx, cy, k, 0, TAU); x.fill();
}
function paintRoom() {
full = sheet();
var x = full.getContext('2d'), c, r, i;
x.fillStyle = '#2b312f'; x.fillRect(0, 0, full.width, full.height);
for (r = 0; r < R; r++) for (c = 0; c < C; c++) if (!wall[r * C + c]) stud(x, (c + .5) * U, (r + .5) * U, U * .29, '#363d3a', '#1f2422');
x.fillStyle = 'rgba(0,0,0,.42)';
for (r = 0; r < R; r++) for (c = 0; c < C; c++) if (wall[r * C + c]) x.fillRect(c * U + U * .25, r * U + U * .4, U, U);
for (r = 0; r < R; r++) for (c = 0; c < C; c++) if (wall[i = r * C + c]) {
var X = c * U, Y = r * U, h = BRIGHT[hue[i]], same = function (j, ok) { return ok && wall[j] && hue[j] === hue[i]; }, e = Math.max(1, U * .1);
x.fillStyle = COL[h]; x.fillRect(X, Y, U, U);
x.fillStyle = 'rgba(255,255,255,.32)'; if (!same(i - C, r)) x.fillRect(X, Y, U, e);
x.fillStyle = 'rgba(0,0,0,.26)'; if (!same(i + C, r < R - 1)) x.fillRect(X, Y + U - e, U, e);
if (!same(i + 1, c < C - 1) || (c + r * 3) % 4 === 3) x.fillRect(X + U - Math.max(1, U * .06), Y, Math.max(1, U * .06), U);
stud(x, X + U / 2, Y + U / 2, U * .28, 'rgba(255,255,255,.22)', 'rgba(0,0,0,.24)');
}
}
function copy(i, a) { var x = i % C * U, y = Math.floor(i / C) * U; m.globalAlpha = a; m.drawImage(full, x, y, U, U, x, y, U, U); m.globalAlpha = 1; }
function ray(a) {
var dx = Math.cos(a) || 1e-9, dy = Math.sin(a) || 1e-9, cx = Math.floor(bot.x), cy = Math.floor(bot.y), sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
var ax = Math.abs(1 / dx), ay = Math.abs(1 / dy), tx = (dx > 0 ? cx + 1 - bot.x : bot.x - cx) * ax, ty = (dy > 0 ? cy + 1 - bot.y : bot.y - cy) * ay, d = 0;
while (true) {
var i = cy * C + cx;
if (!known[i]) { known[i] = 1; copy(i, .42); goals.forEach(function (o) { if (o.i === i) o.seen = true; }); }
if (tx < ty) { d = tx; tx += ax; cx += sx; } else { d = ty; ty += ay; cy += sy; }
if (d >= FAR) return FAR;
i = cy * C + cx;
if (wall[i]) {
known[i] = 2;
if (hits[i] < 9 && ++hits[i] === 9) copy(i, .85);
var s = Math.max(2, U * .16); m.fillStyle = COL[BRIGHT[hue[i]]]; m.fillRect((bot.x + dx * d) * U - s / 2 + (Math.random() - .5) * U * .16, (bot.y + dy * d) * U - s / 2 + (Math.random() - .5) * U * .16, s, s);
return d;
}
}
}
function can(i) { if (known[i] !== 1) return false; for (var y = -1; y < 2; y++) for (var x = -1; x < 2; x++) if (known[i + y * C + x] === 2) return false; return true; }
function plan() {
var s = Math.floor(bot.y) * C + Math.floor(bot.x), from = new Int16Array(C * R).fill(-2), q = [s], edge = -1, brick = -1, ways = [1, -1, C, -C, C + 1, C - 1, 1 - C, -C - 1];
from[s] = -1;
for (var k = 0; k < q.length && brick < 0; k++) {
var i = q[k];
goals.forEach(function (o) { if (o.seen && !o.got && o.i === i) brick = i; });
if (edge < 0 && k > 9 && (!known[i + 1] || !known[i - 1] || !known[i + C] || !known[i - C])) edge = i;
ways.forEach(function (o) { var j = i + o; if (from[j] === -2 && can(j)) { from[j] = i; q.push(j); } });
}
path = [];
for (var e = brick < 0 ? edge : brick; e >= 0; e = from[e]) path.unshift(e);
}
function clear(x, y) {
var n = Math.ceil(Math.hypot(x - bot.x, y - bot.y) * 3);
for (var k = 1; k <= n; k++) if (!can(Math.floor(bot.y + (y - bot.y) * k / n) * C + Math.floor(bot.x + (x - bot.x) * k / n))) return false;
return true;
}
function wish(dt) {
if (mode === 'robot') {
if ((think -= dt) <= 0) { think = .3; plan(); }
for (var k = Math.min(path.length - 1, 14); k > 0; k--) { var x = path[k] % C + .5, y = Math.floor(path[k] / C) + .5; if (k === 1 || clear(x, y)) { var d = Math.hypot(x - bot.x, y - bot.y) || 1; path.splice(0, Math.max(0, k - 14)); return [(x - bot.x) / d, (y - bot.y) / d]; } }
return [0, 0];
}
if (aim) { var ax = aim[0] - bot.x, ay = aim[1] - bot.y, l = Math.hypot(ax, ay), v = l < .35 ? 0 : Math.min(1, l / 2.2); return [ax / (l || 1) * v, ay / (l || 1) * v]; }
var kx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), ky = (keys.down ? 1 : 0) - (keys.up ? 1 : 0), n = Math.hypot(kx, ky) || 1;
return [kx / n, ky / n];
}
function step(dt) {
if (lit) { lit += dt * 44; if (lit > Math.hypot(C, R)) { beat.stop(); } return; }
var w = wish(dt), k = Math.min(1, dt * 10);
bot.vx += (w[0] * FAST - bot.vx) * k; bot.vy += (w[1] * FAST - bot.vy) * k;
bot.x += bot.vx * dt; bot.y += bot.vy * dt;
for (var pass = 0; pass < 2; pass++) for (var r = Math.floor(bot.y) - 1; r < Math.floor(bot.y) + 2; r++) for (var c = Math.floor(bot.x) - 1; c < Math.floor(bot.x) + 2; c++) {
if (!wall[r * C + c]) continue;
var nx = clamp(bot.x, c, c + 1), ny = clamp(bot.y, r, r + 1), dx = bot.x - nx, dy = bot.y - ny, d = Math.hypot(dx, dy);
if (d < FAT && d > 0) { bot.x = nx + dx / d * FAT; bot.y = ny + dy / d * FAT; }
}
var v = Math.hypot(bot.vx, bot.vy);
if (v > .6) { var to = ((Math.atan2(bot.vy, bot.vx) - bot.a + Math.PI) % TAU + TAU) % TAU - Math.PI; bot.a += to * Math.min(1, dt * 11); }
if (!trail.length || Math.hypot(trail[0][0] - bot.x, trail[0][1] - bot.y) > .12) { trail.unshift([bot.x, bot.y]); trail.length = Math.min(trail.length, 80); }
if (t || v > .3) t += dt;
var rays = Math.round(RAYS * dt), turn = TAU * 2.1 * dt;
for (var i = 0; i < rays; i++) { angle += turn / rays; beam.push([angle, ray(angle)]); }
if (beam.length > 260) beam.splice(0, beam.length - 260);
goals.forEach(function (o) {
if (o.got || Math.hypot(o.x - bot.x, o.y - bot.y) > 1.25) return;
o.got = true; o.n = found; slots[found].className = 'is-in c-' + o.c; found++;
if (found < 5) say.textContent = found + (found === 1 ? ' brick' : ' bricks') + ' found.'; else done();
});
}
function done() {
best[mode] = t; lit = .01; aim = null; canvas.classList.remove('is-driving');
say.textContent = (mode === 'you' ? 'You found' : 'The robot found') + ' all five in ' + inWords(t) + '.' + (best.you && best.robot ? (Math.round(best.you) < Math.round(best.robot) ? ' You are faster here.' : Math.round(best.you) > Math.round(best.robot) ? ' The robot is faster here.' : ' That is a draw.') : '');
el('[data-same]', box).textContent = mode === 'you' ? 'Same room, it drives' : 'Same room, you drive';
after.hidden = false;
}
function rect(x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); }
function draw() {
g.setTransform(1, 0, 0, 1, 0, 0);
g.fillStyle = '#0b0d0c'; g.fillRect(0, 0, canvas.width, canvas.height); g.drawImage(mem, 0, 0);
if (lit) { g.save(); g.beginPath(); g.arc(bot.x * U, bot.y * U, lit * U, 0, TAU); g.clip(); g.drawImage(full, 0, 0); g.restore(); }
g.setTransform(U, 0, 0, U, 0, 0);
var i, k;
if (!lit) {
g.fillStyle = COL.sky;
for (i = 0; i < beam.length - 1; i += 13) {
g.globalAlpha = .02 + .28 * Math.pow(i / 260, 2); g.beginPath(); g.moveTo(bot.x, bot.y);
for (k = i; k < Math.min(beam.length, i + 14); k++) g.lineTo(bot.x + Math.cos(beam[k][0]) * beam[k][1], bot.y + Math.sin(beam[k][0]) * beam[k][1]);
g.fill();
}
g.globalAlpha = 1;
if (mode === 'robot') { g.fillStyle = COL.yellow; for (i = 2; i < path.length; i++) { g.globalAlpha = .85; g.beginPath(); g.arc(path[i] % C + .5, Math.floor(path[i] / C) + .5, .19, 0, TAU); g.fill(); } g.globalAlpha = 1; }
}
goals.forEach(function (o) {
var x = o.x, y = o.y;
if (o.got) { var p = trail[Math.min(trail.length - 1, Math.round((1.5 + o.n * 1.3) / .13))] || [bot.x, bot.y]; x = p[0]; y = p[1]; } else if (!o.seen) return;
var s = o.got ? .5 : .62;
g.fillStyle = 'rgba(0,0,0,.45)'; rect(x - s + .1, y - s + .16, 2 * s, 2 * s, .08);
g.fillStyle = COL[o.c]; rect(x - s, y - s, 2 * s, 2 * s, .08);
g.fillStyle = 'rgba(255,255,255,.32)'; for (var a = -1; a < 2; a += 2) for (var b = -1; b < 2; b += 2) { g.beginPath(); g.arc(x + a * s * .46, y + b * s * .46, s * .28, 0, TAU); g.fill(); }
});
g.save(); g.translate(bot.x, bot.y); g.rotate(bot.a);
g.fillStyle = 'rgba(0,0,0,.4)'; rect(-.82, -.7, 1.74, 1.56, .2);
g.fillStyle = '#59615d'; [[-.72, -.94], [.18, -.94], [-.72, .62], [.18, .62]].forEach(function (w) { rect(w[0], w[1], .58, .32, .08); });
g.fillStyle = COL.yellow; rect(-.88, -.7, 1.7, 1.4, .16);
g.fillStyle = 'rgba(255,255,255,.35)'; rect(-.88, -.7, .16, 1.4, .08);
g.fillStyle = COL.ink; rect(.42, -.56, .32, 1.12, .08);
g.fillStyle = '#d8ff5a'; rect(.5, -.4, .16, .24, .06); rect(.5, .16, .16, .24, .06);
g.fillStyle = '#2a2f2d'; g.beginPath(); g.arc(-.22, 0, .46, 0, TAU); g.fill();
g.fillStyle = '#c4c8c1'; g.beginPath(); g.arc(-.22, 0, .33, 0, TAU); g.fill();
g.rotate(angle - bot.a); g.restore();
g.save(); g.translate(bot.x - Math.cos(bot.a) * .22, bot.y - Math.sin(bot.a) * .22); g.rotate(angle); g.fillStyle = COL.sky; rect(.02, -.09, .3, .18, .05); g.restore();
}
function tick(dt) { step(dt); draw(); time.textContent = clock(t); }
function setUp(again) {
var w = box.querySelector('.toy__screen').clientWidth, sharp = Math.min(window.devicePixelRatio || 1, 2);
if (!again) { seed = 1 + Math.floor(Math.random() * 2147483000); best = {}; if (w < 640) { C = 30; R = 40; } else { C = 54; R = 29; } U = Math.max(6, Math.floor(w * sharp / C)); canvas.width = C * U; canvas.height = R * U; canvas.style.aspectRatio = C + ' / ' + R; }
build();
for (var i = 0; i < 700; i++) { angle += TAU / 700; ray(angle); }
after.hidden = true; ready = true; draw();
}
function go(who) {
mode = who; over.hidden = true; after.hidden = true;
say.textContent = who === 'robot' ? 'It drives itself.' : matchMedia('(pointer: coarse)').matches ? 'Hold your finger where it should go.' : 'Arrow keys, or hold the mouse button where it should go.';
canvas.classList.toggle('is-driving', who === 'you');
if (who === 'you') canvas.focus({ preventScroll: true });
beat.start();
}
beat = heart(canvas, tick, function () { if (!lit) { over.hidden = false; canvas.classList.remove('is-driving'); say.textContent = 'Stopped.'; } });
box.addEventListener('click', function (e) {
var b = e.target.closest && e.target.closest('button');
if (!b) return;
if (b.hasAttribute('data-go')) go(b.getAttribute('data-go'));
if (b.hasAttribute('data-new')) { var was = mode; setUp(); go(was); }
if (b.hasAttribute('data-same')) { var other = mode === 'you' ? 'robot' : 'you'; setUp(true); go(other); }
});
var KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
canvas.addEventListener('keydown', function (e) {
var k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
if (!k || e.metaKey || e.ctrlKey || e.altKey) return;
e.preventDefault(); keys[k] = true;
if (!over.hidden) go('you');
});
canvas.addEventListener('keyup', function (e) { var k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) keys[k] = false; });
canvas.addEventListener('blur', function () { keys = {}; });
function where(e) { var r = canvas.getBoundingClientRect(); aim = [(e.clientX - r.left) / r.width * C, (e.clientY - r.top) / r.height * R]; }
canvas.addEventListener('pointerdown', function (e) { if (mode !== 'you' || lit || !over.hidden) return; canvas.setPointerCapture(e.pointerId); where(e); });
canvas.addEventListener('pointermove', function (e) { if (aim) where(e); });
['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function () { aim = null; }); });
new IntersectionObserver(function (l, o) { if (l[0].isIntersecting && !ready) { setUp(); o.disconnect(); } }, { rootMargin: '400px' }).observe(canvas);
toys.lights = { setUp: setUp, step: step, draw: draw, go: go, look: function () { return { t: t, found: found, lit: lit, x: bot.x, y: bot.y, path: path.length, seed: seed, C: C, R: R, goals: goals, free: !wall[Math.floor(bot.y) * C + Math.floor(bot.x)] }; }, seed: function (s) { seed = s; best = {}; setUp(true); } };
}
function script(name, then) {
if (window[name]) return then();
var s = document.createElement('script');
s.src = base + '/assets/js/' + name + '.js' + edition; s.onload = then; document.head.append(s);
}
function theWord(box) {
var field = el('.field', box), screen = el('.yard', box), say = el('[data-say]', box), bar = el('[data-bar]', box), site = null, rows = [], pace = 4, hush = 0;
function clean(v) {
var out = [];
(/[ğışİĞŞ]/.test(v) ? v.toLocaleUpperCase('tr') : v.toUpperCase()).split(/\s+/).forEach(function (w) { w = Array.from(w).filter(window.yard.can); while (w.length) out.push(w.splice(0, 10).join('')); });
return out.slice(0, 2);
}
function build(anyway) {
script('yard', function () {
var now = clean(field.value);
if (!now.length) { say.textContent = 'Letters and numbers, please.'; hush = Date.now() + 4000; field.focus(); return; }
hush = 0;
rows = now;
if (site) site.end();
el('canvas', screen).replaceWith(document.createElement('canvas')); screen.classList.remove('is-live');
var quiet = root.getAttribute('data-motion') === 'off' && !anyway;
try { site = window.yard(screen, rows, { built: quiet ? 1 : 0, pace: pace, anyway: anyway, gap: /[ĞİÖÜ]/.test(rows[1] || '') ? 20 : 14 }); } catch (e) { site = null; }
if (!site) return dayOff('This browser does not draw in 3D');
toys.word = site; tell();
});
}
function dayOff(why) { site = null; say.textContent = why + ', so the crew has the day off.'; screen.parentNode.hidden = true; Array.prototype.forEach.call(bar.querySelectorAll('button'), function (b) { b.hidden = true; }); }
['lost', 'tired'].forEach(function (e) { screen.addEventListener(e, function () { dayOff('Drawing this in 3D is too much for this device'); }); });
function tell() { if (site && Date.now() > hush) { var left = site.left(); say.textContent = left ? site.all - left + ' of ' + site.all + ' bricks' : 'It stands. ' + site.all + ' bricks.'; } }
setInterval(tell, 700);
el('form', box).addEventListener('submit', function (e) { e.preventDefault(); field.blur(); build(true); });
bar.addEventListener('click', function (e) {
var b = e.target.closest && e.target.closest('button');
if (!b) return;
if (b.hasAttribute('data-pace')) {
pace = +b.getAttribute('data-pace'); if (site) site.pace(pace);
Array.prototype.forEach.call(bar.querySelectorAll('[data-pace]'), function (o) { o.setAttribute('aria-pressed', String(o === b)); });
}
if (b.hasAttribute('data-down') && site) site.knock();
if (b.hasAttribute('data-link') && navigator.clipboard) navigator.clipboard.writeText(location.origin + location.pathname + '#w=' + encodeURIComponent(rows.join(' '))).then(function () {
var was = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = was; }, 1800);
});
});
function fromLink() { var m = /^#w=(.+)/.exec(location.hash); if (!m) return false; try { field.value = decodeURIComponent(m[1]).slice(0, 21); } catch (e) { return false; } box.scrollIntoView(); return true; }
fromLink(); addEventListener('hashchange', function () { if (fromLink()) build(true); });
new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { o.disconnect(); build(false); } }).observe(screen);
}
function thePicture(box) {
var canvas = el('canvas', box), say = el('[data-say]', box), size = el('.range', box), out = el('output', box), file = el('input[type=file]', box), list = el('[data-parts]', box), first = el('[data-first]', box), drop = el('[data-drop]', box);
var picture = null, w = 0, h = 0, pl = null;
function lay(quick) {
if (!picture) return;
script('bricks', function () {
var cols = +size.value;
if (h > w) cols = Math.max(16, Math.round(cols * w / h));
pl = window.bricks.plan(picture, w, h, cols);
var U = Math.max(6, Math.min(24, Math.round(1500 / Math.max(pl.cols, pl.rows))));
canvas.style.aspectRatio = w + ' / ' + h;
window.bricks.build(canvas, pl, U, quick || root.getAttribute('data-motion') === 'off');
var n = window.bricks.count(pl);
say.textContent = n.bricks.toLocaleString('en') + ' bricks in ' + n.colours + (n.colours === 1 ? ' colour, ' : ' colours, ') + pl.cols + ' by ' + pl.rows + ' studs.';
parts();
});
}
function parts() {
var by = {};
pl.parts.forEach(function (p) { var c = by[p.c] = by[p.c] || { n: 0, s: {} }, k = Math.min(p.w, p.h) + ' × ' + Math.max(p.w, p.h); c.n++; c.s[k] = (c.s[k] || 0) + 1; });
list.textContent = '';
Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; }).forEach(function (c) {
var row = document.createElement('div'), mark = document.createElement('i'), name = document.createElement('b'), what = document.createElement('span');
mark.style.background = window.bricks.box[c][1]; name.textContent = by[c].n.toLocaleString('en') + ' ' + window.bricks.box[c][0];
what.textContent = Object.keys(by[c].s).sort().reverse().map(function (k) { return by[c].s[k].toLocaleString('en') + ' of ' + k; }).join(', ');
row.append(mark, name, what); list.append(row);
});
}
function take(f) {
if (!f || !/^image\//.test(f.type)) { say.textContent = 'That is not a picture.'; return; }
var url = URL.createObjectURL(f), im = new Image();
im.onload = function () { picture = im; w = im.naturalWidth || 800; h = im.naturalHeight || 800; lay(); };
im.onerror = function () { URL.revokeObjectURL(url); say.textContent = 'This browser cannot open that picture.'; };
im.src = url;
}
file.addEventListener('change', function () { if (file.files[0]) take(file.files[0]); file.value = ''; });
size.addEventListener('input', function () { out.textContent = size.value; });
size.addEventListener('change', function () { lay(true); });
['dragover', 'dragenter'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
['dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.remove('is-over'); }); });
drop.addEventListener('drop', function (e) { take(e.dataTransfer.files[0]); });
document.addEventListener('paste', function (e) { var f = Array.prototype.find.call((e.clipboardData || {}).files || [], function (x) { return /^image\//.test(x.type); }); if (f) { take(f); box.scrollIntoView(); } });
el('[data-save]', box).addEventListener('click', function () {
if (pl) canvas.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'in-bricks.png'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 9000); });
});
new IntersectionObserver(function (l, o) {
if (!l[0].isIntersecting) return;
o.disconnect();
if (picture) return;
var im = new Image(); im.onload = function () { if (!picture) { picture = im; w = im.naturalWidth; h = im.naturalHeight; lay(); } }; im.src = first.getAttribute('data-first');
}, { threshold: .2 }).observe(drop);
toys.picture = { take: take };
}
function standUp(box) {
var canvas = el('canvas', box), g = canvas.getContext('2d'), say = el('[data-say]', box), over = el('.toy__over', box), G = 9.8, U = 20, W = 0, H = 0;
var gain = {}, a, w, x, v, push, sum, stack, loose, t, next, fell, log, blink = 2, best = 0, beat, poke = 0;
['p', 'i', 'd'].forEach(function (k) {
var r = document.getElementById('pid-' + k), o = box.querySelector('output[for="pid-' + k + '"]');
gain[k] = function (n) { if (n != null) { r.value = n; o.textContent = +(+r.value).toFixed(1); } return +r.value; };
r.addEventListener('input', function () { o.textContent = r.value; });
});
function again() { a = (Math.random() - .5) * .06; w = 0; x = 0; v = 0; push = 0; sum = 0; stack = []; loose = []; t = 0; next = 3; fell = 0; log = []; }
function size() { var k = Math.min(window.devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); U = clamp(H / 17, 17, 27); g.setTransform(k, 0, 0, k, 0, 0); }
function step(dt) {
blink -= dt; if (blink < -.14) blink = 2 + Math.random() * 4;
loose.forEach(function (o) { o.v += 34 * dt; o.y += o.v * dt; o.x += o.s * dt; o.r += o.q * dt; if (o.y > 0) { o.y = 0; o.v *= -.35; o.s *= .7; o.q *= .5; } });
if (fell) { fell += dt; if (fell > 2.4) again(); return; }
t += dt;
for (var k = 0; k < 4; k++) {
var h = dt / 4, L = 1 + stack.length * .11;
var lean = clamp(-(x * .035 + v * .055), -.09, .09), e = a - lean + (Math.random() - .5) * .004;
sum = clamp(sum + e * h, -1, 1);
var u = clamp(gain.p() * e + gain.i() * sum + gain.d() * w, -30, 30);
push += (u - push) * Math.min(1, h / .045);
var ww = (G * Math.sin(a) - push * Math.cos(a)) / L;
w += (ww + poke) * h; a += w * h; v += push * h; x += v * h; poke *= 1 - Math.min(1, h * 14);
}
log.push(a); if (log.length > 360) log.shift();
if (Math.abs(a) > .95) { fall(); return; }
if (t > next) { next += 2.6; if (stack.length < 14) { stack.push({ c: BRIGHT[(stack.length * 3) % 8], d: 1 }); say.textContent = stack.length + (stack.length === 1 ? ' brick' : ' bricks') + ' on its head.'; } else say.textContent = 'Fourteen bricks. There are no more in the box.'; }
stack.forEach(function (o) { o.d = Math.max(0, o.d - dt * 5); });
}
function fall() {
fell = .01; best = Math.max(best, stack.length);
var s = a > 0 ? 1 : -1;
loose = stack.map(function (o, i) { var y = 6.6 + i; return { c: o.c, x: Math.sin(a) * y, y: -Math.cos(a) * y, v: -4 - Math.random() * 8, s: s * (1.5 + Math.random() * 6) + w * y * .2, r: a, q: s * (2 + Math.random() * 9) }; });
say.textContent = 'It fell after ' + inWords(t) + (stack.length ? ' with ' + stack.length + (stack.length === 1 ? ' brick' : ' bricks') + ' on its head' : '') + '.' + (gain.p() < 10 ? ' It has to push back harder than gravity pulls: more P.' : gain.d() < gain.p() * .07 ? ' It swings too far each time: more D.' : best ? ' Best so far: ' + best + '.' : '');
stack = [];
}
function brick(c, wide, high, lift) {
g.fillStyle = c; g.fillRect(-wide / 2, -high, wide, high);
g.fillStyle = 'rgba(255,255,255,.34)'; g.fillRect(-wide / 2, -high, wide, .09);
g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(-wide / 2, -.13, wide, .13); g.fillRect(wide / 2 - .07, -high, .07, high);
if (lift) for (var i = 0; i < Math.round(wide); i++) { g.fillStyle = c; g.fillRect(-wide / 2 + i + .2, -high - .2, .6, .21); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(-wide / 2 + i + .64, -high - .2, .16, .21); }
}
function draw() {
var day = root.getAttribute('data-theme') === 'paper', ground = H - U * 2.2, i;
g.fillStyle = day ? '#d3e6ef' : '#10201f'; g.fillRect(0, 0, W, H);
g.save(); g.translate(W / 2, ground); g.scale(U, U);
var cols = W / U / 2 + 1, off = ((x * 3) % 1 + 1) % 1;
for (i = 0; i < log.length; i += 6) { var X = (i - log.length) / 6 * .62 + cols - 1.4; if (X < -cols) continue; g.fillStyle = Math.abs(log[i]) > .35 ? COL.red : day ? '#8fb7c6' : '#2f5a55'; g.beginPath(); g.arc(X, -9.4 - clamp(log[i] * 6, -4, 4), .2, 0, TAU); g.fill(); }
g.fillStyle = day ? '#9cc42c' : '#6f9320'; g.fillRect(-cols, 0, 2 * cols, 3);
g.fillStyle = day ? '#a6d62f' : '#83ad26'; for (i = -Math.ceil(cols); i < cols + 1; i++) g.fillRect(i - off + .2, -.2, .6, .21);
g.fillStyle = 'rgba(0,0,0,.2)'; for (i = -Math.ceil(cols); i < cols + 1; i++) g.fillRect(i - off + .64, -.2, .16, .21);
var mark = -x * 3; if (Math.abs(mark) < cols) { g.fillStyle = COL.yellow; g.fillRect(mark - 1.5, .35, 3, .4); }
g.save(); g.translate(0, -1.35);
g.save(); g.rotate(a);
g.save(); g.translate(0, .2); brick('#59615d', 2, 1, false); g.restore();
g.save(); g.translate(0, -.8); brick(COL.blue, 4, 1.2, false); g.translate(0, -1.2); brick(COL.blue, 4, 1.2, true); g.restore();
g.fillStyle = COL.ink; g.fillRect(-1.1, -2.5, 2.2, 1.1); g.fillStyle = '#d8ff5a'; g.fillRect(-.8, -2.15, clamp(1.6 * Math.abs(push) / 26, .06, 1.6), .16); g.fillRect(-.8, -1.8, clamp(1.6 * Math.abs(a) / .6, .06, 1.6), .16);
g.fillStyle = '#59615d'; g.fillRect(-.4, -3.7, .8, .5);
g.save(); g.translate(0, -3.7); brick(COL.yellow, 5, 2.4, true); g.restore();
g.fillStyle = COL.ink; g.fillRect(-1.9, -5.7, 3.8, 1.6);
var worry = Math.abs(a) > .22, eye = blink < 0 ? .1 : worry ? .78 : .56, to = clamp(a * 1.6, -.4, .4);
g.fillStyle = '#d8ff5a'; g.fillRect(-1.2 + to, -5 - eye / 2, .5, eye); g.fillRect(.7 + to, -5 - eye / 2, .5, eye);
if (worry || fell) g.fillRect(-.3 + to, -4.55, .6, .22); else { g.fillRect(-.45 + to, -4.5, .9, .14); }
stack.forEach(function (o, i) { g.save(); g.translate(0, -6.1 - i - o.d * o.d * 7); brick(COL[o.c], 3, 1, true); g.restore(); });
g.restore();
g.fillStyle = '#2b302e'; g.beginPath(); g.arc(0, 0, 1.35, 0, TAU); g.fill();
g.save(); g.rotate(x * 3 / 1.35); g.fillStyle = '#c4c8c1'; g.beginPath(); g.arc(0, 0, .72, 0, TAU); g.fill(); g.fillStyle = '#59615d'; for (i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillRect(-.12, .2, .24, .42); } g.restore();
g.restore();
loose.forEach(function (o) { g.save(); g.translate(o.x, Math.min(o.y, 0) - .1); g.rotate(o.r); brick(COL[o.c], 3, 1, true); g.restore(); });
g.restore();
}
function shove(s) { if (!over.hidden) return; poke = s * 34; }
beat = heart(canvas, function (dt) { step(dt); draw(); }, function () { over.hidden = false; say.textContent = 'Stopped.'; });
el('[data-go]', box).addEventListener('click', function () { over.hidden = true; again(); say.textContent = 'With P at ' + gain.p() + (gain.p() < 10 ? ' it hardly pushes at all. Give it more.' : '.'); beat.start(); });
Array.prototype.forEach.call(box.querySelectorAll('[data-push]'), function (b) { b.addEventListener('click', function () { shove(+b.getAttribute('data-push')); }); });
canvas.addEventListener('pointerdown', function (e) { var r = canvas.getBoundingClientRect(); shove(e.clientX < r.left + r.width / 2 ? 1 : -1); });
el('[data-help]', box).addEventListener('click', function () {
var to = { p: 38, i: 6, d: 7 }, from = { p: gain.p(), i: gain.i(), d: gain.d() }, t0 = performance.now();
if (!over.hidden) el('[data-go]', box).click();
say.textContent = 'These stand well. Now push it.';
(function glide() {
var k = root.getAttribute('data-motion') === 'off' ? 1 : Math.min(1, (performance.now() - t0) / 260), e = 1 - Math.pow(1 - k, 3);
['p', 'i', 'd'].forEach(function (n) { gain[n](from[n] + (to[n] - from[n]) * e); });
if (k < 1) requestAnimationFrame(glide);
})();
});
again(); new ResizeObserver(function () { if (canvas.clientWidth !== W || canvas.clientHeight !== H) { size(); draw(); } }).observe(canvas);
document.addEventListener('shift', draw);
toys.balance = { step: step, draw: draw, shove: shove, gain: gain, again: again, on: function () { over.hidden = true; again(); }, look: function () { return { a: a, x: x, v: v, t: t, n: stack.length, fell: fell }; } };
}
function theShelf(box) {
var say = el('[data-say]', box), links = box.querySelectorAll('[data-bot]'), apart = el('[data-apart]', box);
function fill() {
var mine = {}, n = 0;
try { mine = JSON.parse(localStorage.getItem('robots') || '{}') || {}; } catch (e) { }
Array.prototype.forEach.call(links, function (a) {
var has = mine[a.getAttribute('data-slug')];
if (!a.querySelector('svg')) a.insertAdjacentHTML('afterbegin', window.bot(a.getAttribute('data-bot')));
a.classList.toggle('is-mine', !!has); if (has) n++;
});
say.textContent = n ? 'You have ' + n + ' of ' + links.length + '.' : 'None yet. ' + links.length + ' are waiting, each behind the text it belongs to.';
apart.hidden = !n;
}
apart.addEventListener('click', function () { try { localStorage.removeItem('robots'); } catch (e) { } fill(); });
box.querySelector('.robots').classList.add('is-drawn'); fill();
addEventListener('pageshow', fill);
}
var start = { 'lights-out': lightsOut, word: theWord, picture: thePicture, balance: standUp, shelf: theShelf };
Object.keys(start).forEach(function (id) { var box = document.getElementById(id); if (box) start[id](box); });
})();

(function () {
'use strict';
var BOX = [
['white', '#f4f3ec'], ['light grey', '#bcc0b9'], ['grey', '#858a84'], ['dark grey', '#474d4a'], ['black', '#1b1e1d'],
['yellow', '#ffc72c'], ['light yellow', '#ffe79a'], ['orange', '#ff7a2f'], ['dark orange', '#b1541d'],
['red', '#d2352b'], ['dark red', '#74191a'], ['magenta', '#f0468a'], ['pink', '#f8b3cd'], ['dark magenta', '#8b2057'],
['purple', '#9b6bff'], ['lavender', '#cdbcf6'], ['dark purple', '#4a2f80'], ['blue', '#3d7bff'], ['dark blue', '#1d3a80'],
['sky', '#45b8ff'], ['light sky', '#b5def6'], ['teal', '#17b8a6'], ['dark teal', '#0c625b'], ['lime', '#a6d62f'],
['green', '#4a9a3c'], ['dark green', '#275429'], ['tan', '#e3b983'], ['light nougat', '#f4cfae'], ['nougat', '#c78857'],
['brown', '#784a2b'], ['dark brown', '#43291b']
];
var SIZES = [[4, 2], [2, 4], [3, 2], [2, 3], [4, 1], [1, 4], [2, 2], [3, 1], [1, 3], [2, 1], [1, 2], [1, 1]], TAU = Math.PI * 2;
function line(v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }
function lab(r, g, b) {
var l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
BOX.forEach(function (c) { c.rgb = [1, 3, 5].map(function (i) { return parseInt(c[1].substr(i, 2), 16); }); c.lab = lab(line(c.rgb[0]), line(c.rgb[1]), line(c.rgb[2])); });
function plan(source, sw, sh, cols) {
var rows = Math.max(1, Math.round(cols * sh / sw)), K = 4, w = sw, h = sh, from = source, i, x, y;
while (w > cols * K * 2 && h > rows * K * 2) {
var half = document.createElement('canvas'); half.width = w = Math.round(w / 2); half.height = h = Math.round(h / 2);
half.getContext('2d').drawImage(from, 0, 0, w, h); from = half;
}
var c = document.createElement('canvas'); c.width = cols * K; c.height = rows * K;
var g = c.getContext('2d', { willReadFrequently: true });
g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, c.width, c.height);
var d = g.getImageData(0, 0, c.width, c.height).data, cell = new Uint8Array(cols * rows);
for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
var s = [0, 0, 0];
for (var a = 0; a < K; a++) for (var b = 0; b < K; b++) { i = ((y * K + a) * cols * K + x * K + b) * 4; s[0] += line(d[i]); s[1] += line(d[i + 1]); s[2] += line(d[i + 2]); }
var p = lab(s[0] / K / K, s[1] / K / K, s[2] / K / K), best = 0, near = 9;
for (i = 0; i < BOX.length; i++) { var q = BOX[i].lab, l = p[0] - q[0], u = (p[1] - q[1]) * 1.25, v = (p[2] - q[2]) * 1.25, e = l * l + u * u + v * v; if (e < near) { near = e; best = i; } }
cell[y * cols + x] = best;
}
var clean = cell.slice();
for (y = 1; y < rows - 1; y++) for (x = 1; x < cols - 1; x++) { i = y * cols + x; var n = cell[i - 1]; if (n !== cell[i] && n === cell[i + 1] && n === cell[i - cols] && n === cell[i + cols]) clean[i] = n; }
var used = new Uint8Array(cols * rows), parts = [];
for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
if (used[y * cols + x]) continue;
var k = clean[y * cols + x];
SIZES.some(function (z) {
if (x + z[0] > cols || y + z[1] > rows) return false;
for (var a = 0; a < z[1]; a++) for (var b = 0; b < z[0]; b++) { var j = (y + a) * cols + x + b; if (used[j] || clean[j] !== k) return false; }
for (a = 0; a < z[1]; a++) for (b = 0; b < z[0]; b++) used[(y + a) * cols + x + b] = 1;
parts.push({ x: x, y: y, w: z[0], h: z[1], c: k });
return true;
});
}
return { cols: cols, rows: rows, parts: parts };
}
function drawPart(g, p, U) {
var x = p.x * U, y = p.y * U, w = p.w * U, h = p.h * U, e = Math.max(1, Math.round(U * .09)), i, j;
g.fillStyle = BOX[p.c][1]; g.fillRect(x, y, w, h);
g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(x, y, w, e); g.fillRect(x, y, e, h);
g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + h - e, w, e); g.fillRect(x + w - e, y, e, h);
for (j = 0; j < p.h; j++) for (i = 0; i < p.w; i++) {
var cx = x + (i + .5) * U, cy = y + (j + .5) * U;
g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(cx + U * .06, cy + U * .08, U * .3, 0, TAU); g.fill();
g.fillStyle = BOX[p.c][1]; g.beginPath(); g.arc(cx, cy, U * .3, 0, TAU); g.fill();
g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(cx, cy, U * .3, 0, TAU); g.fill();
g.fillStyle = BOX[p.c][1]; g.beginPath(); g.arc(cx + U * .035, cy + U * .045, U * .26, 0, TAU); g.fill();
}
}
var running = 0;
function build(canvas, pl, U, still, done) {
var me = ++running, g = canvas.getContext('2d'), rest = pl.parts.map(function (p) { return { p: p, at: (pl.rows - p.y - p.h) / pl.rows + Math.random() * .12 }; }).sort(function (a, b) { return a.at - b.at; }), n = 0, t0 = 0;
canvas.width = pl.cols * U; canvas.height = pl.rows * U;
g.fillStyle = '#20302c'; g.fillRect(0, 0, canvas.width, canvas.height);
function some(upTo) { while (n < rest.length && rest[n].at <= upTo) drawPart(g, rest[n++].p, U); }
if (still) { some(9); if (done) done(); return; }
requestAnimationFrame(function go(t) {
if (me !== running) return;
t0 = t0 || t; var k = (t - t0) / 1500;
some(k * 1.12);
if (n < rest.length) requestAnimationFrame(go); else if (done) done();
});
}
function stop() { running++; }
function count(pl) { var c = {}; pl.parts.forEach(function (p) { c[p.c] = 1; }); return { bricks: pl.parts.length, studs: pl.cols * pl.rows, colours: Object.keys(c).length }; }
var shown = null;
function toggle(img, canvas, button, still) {
if (shown) { away(); return; }
var r = img.getBoundingClientRect(), sharp = Math.min(window.devicePixelRatio || 1, 2), cols = Math.max(24, Math.min(96, Math.round(r.width / (r.width < 500 ? 7.5 : 10))));
if (!r.width || !img.naturalWidth) return;
var pl = plan(img, img.naturalWidth, img.naturalHeight, cols), say = document.getElementById('lightbox-say'), n = count(pl);
shown = { img: img, canvas: canvas, button: button, say: say, text: say ? say.textContent : '' };
canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
build(canvas, pl, Math.max(4, Math.round(r.width * sharp / cols)), still, function () { if (say && shown) say.textContent = n.bricks.toLocaleString('en') + ' bricks in ' + n.colours + ' colours'; });
img.hidden = true; canvas.hidden = false; button.textContent = 'Back to the drawing';
}
function away() {
if (!shown) return;
stop(); shown.canvas.hidden = true; shown.img.hidden = false; shown.button.textContent = 'Build it in bricks'; if (shown.say) shown.say.textContent = shown.text; shown = null;
}
document.addEventListener('picture', away);
window.bricks = { plan: plan, build: build, stop: stop, count: count, toggle: toggle, box: BOX };
})();

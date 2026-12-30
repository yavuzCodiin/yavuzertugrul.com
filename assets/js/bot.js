(function () {
'use strict';
var HEAD = [28, 28, 26, 26, 34, 40], TOPS = ['robotics', 'ai', 'power', 'linux', 'scraping', 'life', 'mind', 'notes'];
function use(id, x, y) { return '<use href="#' + id + '"' + (x ? ' x="' + x + '"' : '') + (y ? ' y="' + y + '"' : '') + '/>'; }
window.bot = function (code, cls) {
var c = code.trim().split(/\s+/), rows = +c[1], top = 98 - 12 * rows, chest = +c[5];
var word = function (v, or) { return /^[a-z]+$/.test(v || '') ? v : or; }, num = function (v, most) { return Math.min(most, Math.max(0, +v || 0)); };
var s = use('a' + num(c[4], 4), 0, top + 6) + use('b' + num(c[2], 5));
for (var r = 1; r <= rows; r++) {
var y = 98 - 12 * r;
s += '<g' + (rows === 3 && r === 2 ? ' fill="var(--d)"' : '') + '>' + (r % 2 ? use('k4', 30, y) : use('k2', 30, y) + use('k2', 50, y)) + '</g>';
}
if (rows > 1 || chest > 3) s += use('d' + num(chest, 5), 50, 98 - 6 * rows);
s += use('h' + num(c[3], 5), 0, top) + use('t-' + (TOPS.indexOf(c[0]) < 0 ? 'notes' : c[0]), 0, top - HEAD[num(c[3], 5)]);
return '<svg class="bot ' + (cls || '') + '" viewBox="0 0 100 120" style="--c:var(--' + word(c[6], 'yellow') + ');--d:var(--' + word(c[7], 'sky') + ')" aria-hidden="true">' + s + '</svg>';
};
})();

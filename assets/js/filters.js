(function () {
'use strict';
Array.prototype.forEach.call(document.querySelectorAll('[data-filter-group]'), function (group) {
var scope = document.querySelector(group.getAttribute('data-filter-group'));
if (!scope) return;
var chips = group.querySelectorAll('[data-filter]');
Array.prototype.forEach.call(chips, function (chip) {
chip.addEventListener('click', function (e) {
e.preventDefault();
var value = chip.getAttribute('data-filter');
Array.prototype.forEach.call(chips, function (c) {
var on = c === chip;
c.classList.toggle('tag-solid', on);
c.classList.toggle('tag-outline', !on);
c.setAttribute('aria-pressed', on ? 'true' : 'false');
});
var items = Array.prototype.slice.call(scope.querySelectorAll('[data-tags]'));
var before = items.map(function (item) { return item.offsetParent ? item.getBoundingClientRect() : null; });
items.forEach(function (item) {
if (item.getAnimations) item.getAnimations().forEach(function (a) { a.cancel(); });
var tags = (item.getAttribute('data-tags') || '').split('|');
item.hidden = !(value === 'all' || tags.indexOf(value) !== -1);
});
Array.prototype.forEach.call(scope.querySelectorAll('.year-group'), function (yg) {
var shown = yg.querySelectorAll('[data-tags]:not([hidden])').length;
yg.hidden = shown === 0;
});
scope.dispatchEvent(new CustomEvent('filtered', { detail: value }));
if (document.documentElement.getAttribute('data-motion') === 'off' || !scope.animate) return;
items.map(function (item, i) { return before[i] && item.offsetParent ? item.getBoundingClientRect() : null; }).forEach(function (now, i) {
if (!now) return;
var x = before[i].left - now.left, y = before[i].top - now.top;
if (!x && !y) return;
if (now.top > innerHeight && before[i].top > innerHeight) return;
y = Math.max(-innerHeight / 2, Math.min(innerHeight / 2, y));
items[i].animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)' });
});
});
});
});
var more = document.querySelector('[data-load-more]');
var mosaic = more && document.querySelector(more.getAttribute('data-load-more'));
if (mosaic) {
var counter = document.querySelector('[data-shown-count]');
var step = parseInt(more.getAttribute('data-step'), 10) || 8;
var tiles = Array.prototype.slice.call(mosaic.querySelectorAll('.tile'));
var first = tiles.filter(function (t) { return !t.classList.contains('is-hidden'); }).length || step;
var list = tiles, sizes = [], cols = 0, shown = 0;
var columns = function () {
var t = getComputedStyle(mosaic).gridTemplateColumns || '';
var r = /repeat\(\s*(\d+)/.exec(t);
return Math.max(1, r ? +r[1] : t.split(/\s+/).filter(Boolean).length);
};
var span = function (value) {
var m = /span\s+(\d+)/.exec(value || '');
return m ? +m[1] : 1;
};
var holes = function (n) {
var taken = [], row = 0, col = 0, depth = 0, used = 0, x, y;
var fits = function (w, h) {
for (y = row; y < row + h; y++) for (x = col; x < col + w; x++) if (taken[y] && taken[y][x]) return false;
return true;
};
for (var i = 0; i < n; i++) {
var w = sizes[i][0], h = sizes[i][1];
for (;;) {
if (col + w > cols) { row += 1; col = 0; } else if (fits(w, h)) break; else col += 1;
}
for (y = row; y < row + h; y++) {
taken[y] = taken[y] || [];
for (x = col; x < col + w; x++) taken[y][x] = true;
}
used += w * h;
depth = Math.max(depth, row + h);
}
return depth * cols - used;
};
var show = function (want) {
cols = columns();
sizes = list.map(function (t) {
var s = getComputedStyle(t);
return [Math.min(cols, span(s.gridColumnStart)), span(s.gridRowStart)];
});
shown = Math.min(want, list.length);
for (var k = shown; k <= Math.min(list.length, shown + step - 1); k++) {
if (!holes(k)) { shown = k; break; }
}
tiles.forEach(function (t) {
var at = list.indexOf(t);
t.classList.toggle('is-hidden', at === -1 || at >= shown);
});
if (counter) counter.textContent = shown + ' / ' + list.length + ' shown';
more.hidden = shown >= list.length;
};
more.addEventListener('click', function (e) {
e.preventDefault();
show(shown + step);
});
mosaic.addEventListener('filtered', function () {
list = tiles.filter(function (t) { return !t.hidden; });
show(first);
});
window.addEventListener('resize', function () {
if (columns() !== cols) show(shown);
});
show(first);
}
})();

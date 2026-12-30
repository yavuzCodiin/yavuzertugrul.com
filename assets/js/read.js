(function () {
'use strict';
var body = document.getElementById('post-body') || document.querySelector('.note-detail__text');
if (!body) return;
var lists = document.querySelectorAll('[data-toc-target]');
var heads = Array.prototype.filter.call(body.querySelectorAll('h2[id], h3[id]'), function (h) { return !h.closest('details') && h.textContent.trim(); });
var tops = [], links = [], small = document.querySelector('[data-toc-mobile]');
if (heads.length > 1) {
Array.prototype.forEach.call(lists, function (nav) {
var set = heads.map(function (h) {
var a = document.createElement('a');
a.href = '#' + encodeURIComponent(h.id); a.textContent = h.textContent; a.className = h.tagName === 'H3' ? 'toc__h3' : 'toc__h2';
nav.append(a);
return a;
});
links.push(set);
});
if (small) { small.hidden = false; small.addEventListener('click', function (e) { if (e.target.closest('a')) small.open = false; }); }
} else { Array.prototype.forEach.call(lists, function (nav) { nav.hidden = true; }); if (small) small.hidden = true; }
var kit = document.querySelector('[data-kit]'), parts = kit ? kit.querySelectorAll('[data-part]') : [], say = kit && kit.querySelector('[data-kit-say]');
var done = document.querySelector('[data-done]'), bodyTop = 0, bodyEnd = 1, now = -1, placed = -1, finished = false, waiting = false;
function measure() {
var y = window.pageYOffset, r = body.getBoundingClientRect();
bodyTop = r.top + y; bodyEnd = r.bottom + y;
tops = heads.map(function (h) { return h.getBoundingClientRect().top + y; });
update();
}
function update() {
waiting = false;
var y = window.pageYOffset, H = window.innerHeight, line = y + Math.min(240, H * .35), i = -1;
var atEnd = y + H >= document.documentElement.scrollHeight - 4;
while (i + 1 < tops.length && tops[i + 1] <= line) i++;
if (atEnd && tops.length) i = tops.length - 1;
if (i !== now) {
now = i;
links.forEach(function (set) {
set.forEach(function (a, n) { a.classList.toggle('is-active', n === i); a.classList.toggle('is-past', n < i); });
var on = set[i], nav = on && on.parentNode;
if (nav && nav.scrollHeight > nav.clientHeight) nav.scrollTop = on.offsetTop - nav.offsetTop - nav.clientHeight / 2;
});
}
var part = Math.min(1, Math.max(0, (y + H * .8 - bodyTop) / Math.max(1, bodyEnd - bodyTop)));
if (parts.length) {
var n = part >= .985 ? parts.length : Math.floor(part * parts.length);
if (n !== placed) { placed = n; Array.prototype.forEach.call(parts, function (p, k) { p.classList.toggle('is-in', k < n); }); }
}
if (part >= .985 && y > 0 && !finished) finish();
else if (part >= .985 && !finished && bodyEnd < H) setTimeout(function () { if (!finished) finish(); }, 9000);
}
function finish() {
finished = true;
if (!done) return;
var had = {};
try { had = JSON.parse(localStorage.getItem('robots') || '{}') || {}; } catch (e) { }
var slug = done.getAttribute('data-slug'), is = had[slug];
if (!is) { had[slug] = done.getAttribute('data-done'); try { localStorage.setItem('robots', JSON.stringify(had)); } catch (e) { return; } }
var n = Object.keys(had).length;
done.querySelector('[data-done-say]').textContent = is ? 'This robot already stands on your shelf.' : n === 1 ? 'You read it to the end, so its robot is yours. It is the first one on your shelf.' : 'You read it to the end, so its robot is yours. That makes ' + n + '.';
done.hidden = false;
if (say) say.textContent = 'All of its parts are in place.';
}
var ask = function () { if (!waiting) { waiting = true; requestAnimationFrame(update); } };
addEventListener('scroll', ask, { passive: true });
if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body); else addEventListener('resize', measure);
addEventListener('load', measure);
measure();
})();

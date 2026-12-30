(function () {
'use strict';
var root = document.documentElement, base = root.getAttribute('data-base') || '';
var edition = (document.currentScript ? document.currentScript.src : '').replace(/^[^?]*/, '');
var all = function (sel, fn, box) { Array.prototype.forEach.call((box || document).querySelectorAll(sel), fn); };
var byId = function (id) { return document.getElementById(id); };
var keep = {
get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
set: function (k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
};
var still = function () { return root.getAttribute('data-motion') === 'off'; };
function change(kind, fn, after) {
if (still() || !document.startViewTransition) { fn(); if (after) after(); return; }
root.setAttribute('data-vt', kind);
var end = function () { root.removeAttribute('data-vt'); if (after) after(); };
document.startViewTransition(fn).finished.then(end, end);
}
addEventListener('animationend', function (e) { if (e.animationName === 'lay' && !e.target.previousElementSibling) root.setAttribute('data-lay', 'done'); });
function sayTheme() {
var day = root.getAttribute('data-theme') === 'paper', text = day ? 'Switch to the night shift' : 'Switch to the day shift';
all('[data-theme-toggle]', function (b) { b.setAttribute('aria-label', text); b.title = text; });
var m = document.querySelector('meta[name="theme-color"]');
if (m) m.content = day ? '#e6e5de' : '#151817';
}
function setTheme(day) {
root.setAttribute('data-theme', day ? 'paper' : 'black');
sayTheme();
document.dispatchEvent(new CustomEvent('shift'));
}
all('[data-theme-toggle]', function (b) {
b.addEventListener('click', function () {
var day = root.getAttribute('data-theme') !== 'paper';
keep.set('theme', day ? 'paper' : null);
change('shift', function () { setTheme(day); });
});
});
sayTheme();
function sayStop() {
all('[data-stop]', function (b) {
var text = still() ? 'Let things move again' : 'Stop all motion';
b.setAttribute('aria-pressed', still()); b.setAttribute('aria-label', text); b.title = text;
});
}
all('[data-stop]', function (b) {
b.addEventListener('click', function () {
root.setAttribute('data-motion', still() ? 'on' : 'off');
keep.set('motion', still() ? 'off' : 'on');
sayStop();
document.dispatchEvent(new CustomEvent('stop'));
});
});
sayStop();
if (!('popover' in HTMLElement.prototype)) all('[popovertarget]', function (b) {
var menu = byId(b.getAttribute('popovertarget'));
b.addEventListener('click', function () { menu.classList.toggle('is-open'); });
menu.addEventListener('click', function (e) { if (e.target === menu) menu.classList.remove('is-open'); });
});
var finder = byId('search-dialog'), field = byId('search-input'), list = byId('search-results'), index = null, asked = false, hits = [], at = 0;
var plain = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i'); };
function load() {
if (asked) return;
asked = true;
var pages = [];
all('.sidebar__nav a', function (a) { pages.push({ type: 'page', title: a.textContent.trim(), url: a.getAttribute('href'), date: 'page', c: (a.className.match(/c-(\w+)/) || [])[1] }); });
fetch(base + '/search.json' + edition).then(function (r) { return r.json(); }).then(function (data) {
index = pages.concat(data);
index.forEach(function (x) { x.t = plain(x.title); x.all = x.t + ' ' + plain(x.excerpt) + ' ' + plain((x.tags || []).join(' ')) + ' ' + plain(x.text); });
find();
}, function () { asked = false; note('The list of entries could not be loaded. Try again in a moment.'); });
}
function note(text) { var p = document.createElement('p'); p.className = 'finder__none'; p.textContent = text; list.replaceChildren(p); hits = []; }
function marked(el, text, words) {
var low = plain(text), spots = [];
if (low.length !== text.length) { el.textContent = text; return el; }
words.forEach(function (w) { for (var i = low.indexOf(w); i > -1; i = low.indexOf(w, i + w.length)) spots.push([i, i + w.length]); });
spots.sort(function (a, b) { return a[0] - b[0]; });
var from = 0;
spots.forEach(function (s) {
if (s[0] < from) return;
el.append(text.slice(from, s[0]));
var m = document.createElement('mark'); m.textContent = text.slice(s[0], s[1]); el.append(m);
from = s[1];
});
el.append(text.slice(from));
return el;
}
function piece(x, words) {
var text = x.excerpt || '';
if (!words.length || words.every(function (w) { return (x.t + ' ' + plain(text)).indexOf(w) > -1; }) || !x.text) return text;
var low = plain(x.text), i = Infinity;
words.forEach(function (w) { var n = low.indexOf(w); if (n > -1 && x.t.indexOf(w) < 0) i = Math.min(i, n); });
if (!isFinite(i) || low.length !== x.text.length) return text;
var a = i < 60 ? 0 : x.text.lastIndexOf(' ', i - 50) + 1;
return (a ? '…' : '') + x.text.slice(a, a + 170).replace(/\s+\S*$/, '') + '…';
}
function find() {
if (!index) { note('Fetching the list of entries…'); return; }
var words = plain(field.value).split(/\s+/).filter(Boolean), found;
if (!words.length) found = index.filter(function (x) { return x.type !== 'page' && x.type !== 'art'; }).slice(0, 7);
else found = index.map(function (x) {
var score = 0;
for (var i = 0; i < words.length; i++) {
var w = words[i], n = x.t.indexOf(w);
if (n === 0) score += 12; else if (n > 0) score += x.t[n - 1] === ' ' ? 9 : 5;
else if (x.all.indexOf(w) > -1) score += 1; else return null;
}
return { x: x, s: score };
}).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 14).map(function (r) { return r.x; });
if (!found.length) { note('Nothing here has “' + field.value.trim() + '” in it.'); return; }
var box = document.createDocumentFragment();
hits = found.map(function (x, i) {
var a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('small'), e = piece(x, words);
a.className = 'finder__one c-' + (x.c || 'yellow'); a.href = x.url; a.id = 'hit-' + i; a.setAttribute('role', 'option');
marked(b, x.title, words); s.textContent = x.date || '';
a.append(b, s);
if (e) a.append(marked(document.createElement('span'), e, words));
a.addEventListener('pointermove', function () { pick(i); });
box.append(a);
return a;
});
list.replaceChildren(box); list.scrollTop = 0;
pick(0);
}
function pick(i) {
if (!hits.length) return;
if (hits[at]) hits[at].removeAttribute('aria-selected');
at = (i + hits.length) % hits.length;
hits[at].setAttribute('aria-selected', 'true');
field.setAttribute('aria-activedescendant', hits[at].id);
}
function openSearch() {
var menu = byId('site-menu');
if (menu && menu.hidePopover && menu.matches(':popover-open')) menu.hidePopover();
if (!finder.open) finder.showModal();
field.focus(); field.select();
load(); find();
}
if (finder && finder.showModal) {
all('[data-search-open]', function (b) { b.addEventListener('click', openSearch); });
field.addEventListener('input', function () { load(); find(); });
finder.addEventListener('keydown', function (e) {
if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pick(at + (e.key === 'ArrowDown' ? 1 : -1)); if (hits[at]) hits[at].scrollIntoView({ block: 'nearest' }); }
else if (e.key === 'Enter' && e.target === field) { e.preventDefault(); if (hits[at]) hits[at].click(); }
});
finder.addEventListener('click', function (e) { if (e.target === finder || (e.target.closest && e.target.closest('.finder__one'))) finder.close(); });
addEventListener('keydown', function (e) {
var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey)) { e.preventDefault(); if (finder.open) finder.close(); else openSearch(); }
});
}
var box = byId('lightbox'), big = byId('lightbox-img'), stage = box && box.querySelector('[data-stage]'), row = [], here = 0, zoom = 0, turn = 0;
function picture(el) { return el.tagName === 'IMG' ? el : el.querySelector('img'); }
function fill(el, pic) {
var whole = el.getAttribute('data-lightbox') || pic.currentSrc || pic.src, me = ++turn, wide = pic && +pic.getAttribute('width'), had = pic && pic.complete && pic.currentSrc, im = new Image();
var set = ((pic && pic.getAttribute('srcset')) || '').split(', ').map(function (s) { return s.trim().split(/\s+/); }).filter(function (c) { return c[1] && new URL(c[0], location.href).href === had; })[0];
function put() { if (me !== turn) return; big.src = whole; big.removeAttribute('srcset'); [1, -1].forEach(function (d) { var next = picture(row[(here + d + row.length) % row.length]); if (next) next.loading = 'eager'; }); }
im.src = whole;
if (im.complete || !wide || !set) return put();
big.srcset = had.replace(/,/g, '%2C') + ' ' + parseInt(set[1], 10) / wide + 'x'; big.removeAttribute('src');
(im.decode ? im.decode() : new Promise(function (ok) { im.onload = ok; })).then(put, put);
}
function size(z) {
var r0 = big.clientWidth;
zoom = z; stage.classList.toggle('is-zoomed', !!z);
if (!z) { big.style.width = ''; return; }
if (!size.fit) size.fit = r0;
big.style.width = size.fit * z + 'px';
stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2; stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
}
function show(i) {
var n = row.length; here = (i + n) % n;
var el = row[here], pic = picture(el), build = box.querySelector('[data-build]');
size.fit = 0; size(0);
document.dispatchEvent(new CustomEvent('picture'));
big.hidden = false; fill(el, pic); big.alt = pic ? pic.alt : '';
byId('lightbox-say').textContent = el.getAttribute('data-caption') || (pic && pic.alt) || '';
var own = el.closest('figure'), text = own && own.querySelector('[data-about]'), about = byId('lightbox-about');
box.classList.toggle('has-about', !!text); about.hidden = !text; about.textContent = ''; about.scrollTop = 0;
if (text) {
byId('lightbox-say').textContent = '';
[['h2', 'data-name'], ['p', 'data-when']].forEach(function (x) { var said = el.getAttribute(x[1]), line = document.createElement(x[0]); if (said) { line.textContent = said; about.append(line); } });
about.append.apply(about, Array.prototype.map.call(text.childNodes, function (x) { return x.cloneNode(true); }));
}
build.hidden = !el.hasAttribute('data-bricks'); build.textContent = 'Build it in bricks';
all('[data-step]', function (b) { b.disabled = n < 2; }, box);
}
var land = null, slid = null, dim = 1;
function hold(dx, dy) {
dim = Math.max(.25, 1 - Math.max(0, dy) / 500);
big.style.transform = dx || dy ? 'translate(' + dx + 'px, ' + dy + 'px)' : ''; box.style.backgroundColor = dy > 0 ? 'rgba(13, 15, 14, ' + dim + ')' : '';
}
function fly(pic, back, then) {
var it = big.hidden ? byId('lightbox-bricks') : big, now = it.getBoundingClientRect(), seen = dim, a = pic && pic.getBoundingClientRect(), hole = pic && (pic.closest('.frame__box') || pic);
if (zoom) size(0);
hold(0, 0);
if (back && a && !still() && (a.bottom < 40 || a.top > innerHeight - 40)) { pic.scrollIntoView({ block: 'center', behavior: 'instant' }); a = pic.getBoundingClientRect(); }
var b = it.getBoundingClientRect();
if (still() || !it.animate || !a || !a.width || !b.width || a.bottom < 0 || a.top > innerHeight) { if (then) then(); return; }
var k = Math.max(a.width / b.width, a.height / b.height), at = getComputedStyle(pic).objectPosition.split(' ').map(function (v) { return /%$/.test(v) ? parseFloat(v) / 100 : .5; });
var f = hole.getBoundingClientRect();
var x = (a.width - b.width * k) * at[0], y = (a.height - b.height * k) * at[1], px = function (v) { return Math.max(0, v).toFixed(2) + 'px'; };
var put = function (l, t, s, clip) { return { transformOrigin: '0 0', transform: 'translate(' + (l - b.left) + 'px, ' + (t - b.top) + 'px) scale(' + s + ')', clipPath: 'inset(' + clip.map(px).join(' ') + ')' }; };
var small = put(a.left + x, a.top + y, k, [(f.top - a.top - y) / k, b.width - (f.right - a.left - x) / k, b.height - (f.bottom - a.top - y) / k, (f.left - a.left - x) / k]), large = back ? put(now.left, now.top, now.width / b.width, [0, 0, 0, 0]) : put(b.left, b.top, 1, [0, 0, 0, 0]);
var dark = [{ backgroundColor: 'rgba(13, 15, 14, 0)' }, { backgroundColor: 'rgba(13, 15, 14, ' + seen + ')' }];
var move = it.animate(back ? [large, small] : [small, large], { duration: back ? 280 : 340, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' }), shade = box.animate(back ? dark.reverse() : dark, { duration: 200, fill: 'both' });
pic.style.visibility = 'hidden'; box.classList.add('is-flying'); box.classList.toggle('is-leaving', !!back);
land = function () { land = null; if (then) then(); move.cancel(); shade.cancel(); pic.style.visibility = ''; box.classList.remove('is-flying', 'is-leaving'); };
land.turn = function () { if (back) return; back = true; then = function () { box.close(); }; box.classList.add('is-leaving'); move.reverse(); shade.reverse(); };
move.onfinish = function () { if (land) land(); };
}
function step(d, dx) {
if (slid) slid();
if (land) { if (box.classList.contains('is-leaving')) return; land(); }
var r = !still() && big.animate && !big.hidden && !zoom && big.getBoundingClientRect(), old = r && r.width && big.cloneNode(), far = innerWidth, how = { duration: 280, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' };
hold(0, 0); show(here + d);
if (!old) return;
old.removeAttribute('id'); old.alt = ''; old.style.cssText = 'position: fixed; max-width: none; left: ' + r.left + 'px; top: ' + r.top + 'px; width: ' + r.width + 'px; height: ' + r.height + 'px';
box.append(old); box.classList.add('is-flying'); dx = dx || 0;
var out = old.animate([{ transform: 'none' }, { transform: 'translateX(' + (-d * far - dx) + 'px)' }], how), come = big.animate([{ transform: 'translateX(' + (d * far + dx) + 'px)' }, { transform: 'none' }], how);
slid = function () { slid = null; out.cancel(); come.cancel(); old.remove(); box.classList.remove('is-flying'); };
come.onfinish = function () { if (slid) slid(); };
}
function openPicture(el) {
row = Array.prototype.filter.call(document.querySelectorAll('[data-lightbox]'), function (x) { return x.offsetParent !== null; });
show(Math.max(0, row.indexOf(el)));
var soon = new Promise(function (ok) { setTimeout(ok, 250); });
Promise.race([big.decode ? big.decode().catch(function () {}) : soon, soon]).then(function () { if (box.open) return; box.showModal(); fly(picture(el), false); });
}
function closePicture() {
if (land) { land.turn(); return; }
if (slid) slid();
fly(row[here] && picture(row[here]), true, function () { box.close(); });
}
if (box && box.showModal) {
document.addEventListener('click', function (e) {
var say = e.target.closest && !e.target.closest('a, button') && e.target.closest('.frame__say'), el = say ? say.parentNode.querySelector('[data-lightbox]') : e.target.closest && e.target.closest('[data-lightbox]');
if (!el || e.metaKey || e.ctrlKey || e.shiftKey || box.contains(el)) return;
e.preventDefault(); openPicture(el);
});
document.addEventListener('keydown', function (e) {
var el = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-lightbox]');
if (el && el.tagName !== 'A' && el.tagName !== 'BUTTON') { e.preventDefault(); openPicture(el); }
});
box.addEventListener('click', function (e) {
var b = e.target.closest('button');
if (b && b.hasAttribute('data-step')) step(+b.getAttribute('data-step'));
else if (b && b.hasAttribute('data-zoom')) { var z = (zoom || 1) + +b.getAttribute('data-zoom'); size(z < 2 ? 0 : Math.min(6, z)); }
else if (b && b.hasAttribute('data-build')) build(b);
else if (e.target === big) size(zoom ? 0 : 2);
else if (e.target === stage || (b && b.hasAttribute('data-lightbox-close'))) closePicture();
});
box.addEventListener('cancel', function (e) { if (e.cancelable) { e.preventDefault(); closePicture(); } });
box.addEventListener('keydown', function (e) {
if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (row.length > 1 && !zoom) { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } }
else if (e.key === '+' || e.key === '=') size(Math.min(6, (zoom || 1) + 1));
else if (e.key === '-') size(zoom > 2 ? zoom - 1 : 0);
});
box.addEventListener('close', function () { if (land) land(); if (slid) slid(); hold(0, 0); document.dispatchEvent(new CustomEvent('picture')); turn++; big.removeAttribute('srcset'); big.src = 'data:,'; if (row[here]) row[here].focus({ preventScroll: true }); });
var near = window.visualViewport, drag = null;
if (near) near.addEventListener('resize', function () { stage.style.touchAction = near.scale > 1.01 ? 'auto' : ''; });
stage.addEventListener('touchstart', function (e) {
if (drag) hold(0, 0);
if (slid) slid();
drag = e.touches.length === 1 && !zoom && !land && !big.hidden && !(near && near.scale > 1.01) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, dy: 0, at: e.timeStamp } : null;
}, { passive: true });
stage.addEventListener('touchmove', function (e) {
if (!drag) return;
var dx = e.touches[0].clientX - drag.x, dy = e.touches[0].clientY - drag.y;
if (!drag.way) { if (Math.abs(dx) + Math.abs(dy) < 9) return; drag.way = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
drag.dx = drag.way === 'y' || row.length > 1 ? dx : dx / 5; drag.dy = drag.way === 'x' ? 0 : dy > 0 ? dy : dy / 5;
hold(drag.dx, drag.dy);
}, { passive: true });
var drop = function (e) {
var m = drag, quick = m && e.timeStamp - m.at < 260; drag = null;
if (!m || !m.way) return;
if (e.type === 'touchend' && m.way === 'x' && row.length > 1 && Math.abs(m.dx) > (quick ? 32 : 70)) step(m.dx < 0 ? 1 : -1, m.dx);
else if (e.type === 'touchend' && m.dy > (quick ? 45 : 90)) closePicture();
else { var from = big.style.transform; hold(0, 0); if (!still() && big.animate) big.animate([{ transform: from }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.22, 1, .36, 1)' }); }
};
stage.addEventListener('touchend', drop); stage.addEventListener('touchcancel', drop);
}
function script(name, then) {
if (window[name]) return then();
var s = document.createElement('script');
s.src = base + '/assets/js/' + name + '.js' + edition; s.onload = then; document.head.append(s);
}
function build(b) { script('bricks', function () { window.bricks.toggle(big, byId('lightbox-bricks'), b, still()); }); }
all('.mail[data-u]', function (a) {
var to = a.getAttribute('data-u') + '@' + a.getAttribute('data-h').split(' ').join('.');
a.href = 'mail' + 'to:' + to; a.textContent = to;
});
all('[data-copy-mail]', function (b) {
b.addEventListener('click', function () {
var a = document.querySelector('.mail[data-u]'), said = b.textContent;
if (!navigator.clipboard) return;
navigator.clipboard.writeText(a.textContent).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = said; }, 1800); }, function () {});
});
});
all('[data-print]', function (b) { b.addEventListener('click', function () { print(); }); });
function count() {
if (!window.performance || !performance.getEntriesByType) return;
var files = performance.getEntriesByType('resource').filter(function (r) { return /^https?:/.test(r.name); }), own = 0;
files.forEach(function (r) { if (new URL(r.name).origin === location.origin) own++; });
var n = files.length + 1, others = files.length - own;
var from = others ? own + 1 + ' of them came from this site' : 'All of them came from this site';
all('[data-asked]', function (el) { el.textContent = 'This page asked for ' + n + ' files. ' + from + (others ? ', and the site itself left no cookie behind.' : ', and it left no cookie behind.'); });
all('[data-asked-long]', function (el) { el.textContent = 'This page has asked for ' + n + ' files so far. ' + from + '. Cookies it has set: ' + (document.cookie ? document.cookie.split(';').length : 'none') + '. The network tab of your browser’s developer tools shows the same.'; });
}
addEventListener('load', function () {
setTimeout(count, 600);
var foot = document.querySelector('[data-asked]');
if (foot && 'IntersectionObserver' in window) new IntersectionObserver(function (s) { if (s[0].isIntersecting) count(); }).observe(foot);
});
function kept() {
var robots = 0;
try { robots = Object.keys(JSON.parse(keep.get('robots') || '{}')).length; } catch (e) { }
var now = { theme: keep.get('theme') === 'paper' ? 'day' : 'night', motion: still() ? 'pressed' : 'not pressed', robots: robots || 'none' };
all('[data-kept]', function (el) { el.textContent = now[el.getAttribute('data-kept')]; });
}
if (document.querySelector('[data-kept]')) {
kept();
document.addEventListener('shift', kept); document.addEventListener('stop', kept);
all('[data-forget]', function (b) {
b.addEventListener('click', function () {
['theme', 'motion', 'robots', 'play'].forEach(function (k) { keep.set(k, null); });
root.setAttribute('data-motion', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on');
sayStop(); setTheme(false); kept();
document.querySelector('[data-forgot]').textContent = 'Forgotten.';
});
});
}
})();

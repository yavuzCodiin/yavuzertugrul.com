(function () {
'use strict';
Array.prototype.forEach.call(document.querySelectorAll('[data-wall]'), function (wall) {
var say = wall.querySelector('[data-wall-say]'), rows = wall.querySelector('.wall__rows');
var bot = say.querySelector('[data-wall-bot]'), title = say.querySelector('[data-wall-title]'), about = say.querySelector('[data-wall-about]');
var bricks = rows.querySelectorAll('a'), on = null, touch = false;
function show(a) {
if (!a || a === on) return;
if (on) on.classList.remove('is-on');
on = a; a.classList.add('is-on');
var c = a.getAttribute('data-bot').split(' '), words = +c[8], pics = +c[9], more = [];
if (words) more.push(words.toLocaleString('en') + (words === 1 ? ' word' : ' words'));
if (pics) more.push(pics + (pics === 1 ? ' picture' : ' pictures'));
say.className = say.className.replace(/c-\w+/, 'c-' + c[6]);
say.href = a.href;
if (a.lang) say.lang = a.lang; else say.removeAttribute('lang');
bot.innerHTML = window.bot(a.getAttribute('data-bot'));
title.textContent = a.textContent;
about.textContent = a.getAttribute('data-date') + (more.length ? ', ' + more.join(', ') : '');
}
function at(e) { var t = e.target.closest ? e.target.closest('.wall__rows a') : null; return t && rows.contains(t) ? t : null; }
rows.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') show(at(e)); });
rows.addEventListener('focusin', function (e) { if (!touch) show(at(e)); });
rows.addEventListener('pointerdown', function (e) { touch = e.pointerType !== 'mouse'; });
rows.addEventListener('click', function (e) {
var a = at(e);
if (!a) return;
if (touch && a !== on) { e.preventDefault(); show(a); }
});
rows.addEventListener('touchmove', function (e) {
var t = e.touches[0], el = document.elementFromPoint(t.clientX, t.clientY), a = el && el.closest ? el.closest('.wall__rows a') : null;
if (a && rows.contains(a)) show(a);
}, { passive: true });
if (bricks.length) on = null;
});
})();

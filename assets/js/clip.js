(function () {
'use strict';
var clips = document.querySelectorAll('video[data-clip]');
if (!clips.length) return;
var still = function () { return document.documentElement.getAttribute('data-motion') === 'off'; };
var seen = 'IntersectionObserver' in window ? new IntersectionObserver(function (list) {
list.forEach(function (e) { e.target.near = e.isIntersecting; turn(e.target); });
}, { rootMargin: '200px 0px' }) : null;
function turn(v) {
if (still() || !seen) { v.pause(); v.controls = true; return; }
if (!v.near) { if (!v.paused) v.pause(); return; }
v.muted = true; v.controls = false;
var p = v.play();
if (p && p.catch) p.catch(function () { v.controls = true; });
}
Array.prototype.forEach.call(clips, function (v) { if (seen) seen.observe(v); else turn(v); if (still()) turn(v); });
document.addEventListener('stop', function () { Array.prototype.forEach.call(clips, turn); });
})();

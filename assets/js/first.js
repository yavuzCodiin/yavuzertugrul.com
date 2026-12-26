(function (d) {
'use strict';
var theme = 'black', motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on';
try {
if (localStorage.getItem('theme') === 'paper') theme = 'paper';
motion = localStorage.getItem('motion') || motion;
} catch (e) { }
d.setAttribute('data-theme', theme);
d.setAttribute('data-motion', motion === 'off' ? 'off' : 'on');
d.classList.add('js');
if (!('popover' in HTMLElement.prototype)) d.classList.add('no-popover');
if (theme === 'paper') document.querySelector('meta[name="theme-color"]').content = '#e6e5de';
var way = window.navigation && navigation.activation;
if (motion !== 'off' && way && way.from && way.from.url !== 'about:blank' && /^(push|replace)$/.test(way.navigationType) && CSS.supports('width', 'round(up, 1px, 2px)')) d.setAttribute('data-lay', 'now');
})(document.documentElement);

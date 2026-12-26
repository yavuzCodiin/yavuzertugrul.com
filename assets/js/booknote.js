(function () {
'use strict';
var box = document.getElementById('book-note');
if (!box || !box.showModal) return;
var by = function (id) { return document.getElementById('book-note-' + id); };
document.addEventListener('click', function (e) {
var b = e.target.closest && e.target.closest('[data-book]');
if (b) {
e.preventDefault();
var get = function (k) { return b.getAttribute('data-' + k) || ''; }, stars = parseInt(get('rating'), 10) || 0, row = by('rating');
by('cover').src = get('cover') || 'data:,'; by('cover').alt = '';
by('title').textContent = get('title'); by('author').textContent = get('author'); by('text').textContent = get('note') || 'No note yet.';
row.replaceChildren();
for (var i = 1; i <= 5; i++) { var s = document.createElement('span'); if (i <= stars) s.className = 'is-on'; row.append(s); }
row.setAttribute('aria-label', stars ? stars + ' out of 5' : 'Not rated');
row.hidden = !stars;
box.showModal();
} else if (e.target === box || (e.target.closest && e.target.closest('[data-booknote-close]'))) box.close();
});
})();

// Most supporting graphic: the shapes slide out from behind the mark once, when the tiles come into view.
(function () {
  var g = [].slice.call(document.querySelectorAll('.mg'));
  if (!g.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  g.forEach(function (e) { e.classList.add('w'); });
  var o = new IntersectionObserver(function (n) {
    if (!n.some(function (x) { return x.isIntersecting; })) return;
    o.disconnect();
    g.forEach(function (e) { e.classList.add('go'); });
  }, { threshold: 0.45 });
  g.forEach(function (e) { o.observe(e); });
})();

// The screen animation starts from its first frame when it is scrolled into view; out of view it stops and goes back to the start.
// Until then it shows that first frame. With reduced motion, or without this script, the still poster stays.
(function () {
  var v = document.querySelector('video.pn-auto');
  if (!v || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var on = false;
  v.muted = true;
  v.poster = matchMedia('(max-width: 820px)').matches ? v.dataset.startSmall : v.dataset.start;
  var go = function () { if (on && v.paused && !document.hidden) { var p = v.play(); if (p) p.catch(function () {}); } };
  // a browser that stopped it, or did not let it start (battery saver), gets another try
  v.addEventListener('pause', function () { setTimeout(go, 200); });
  document.addEventListener('visibilitychange', go);
  addEventListener('pageshow', go);
  ['touchend', 'click', 'keydown'].forEach(function (e) { addEventListener(e, go, { passive: true }); });
  // loads a screen ahead, so it is ready when the visitor gets there
  new IntersectionObserver(function (l, o) {
    if (l[l.length - 1].isIntersecting) { v.preload = 'auto'; o.disconnect(); }
  }, { rootMargin: '100% 0px' }).observe(v);
  new IntersectionObserver(function (l) {
    var x = l[l.length - 1];
    if (x.intersectionRatio >= 0.5 && !on) { on = true; go(); }
    else if (!x.isIntersecting && on) { on = false; v.pause(); v.currentTime = 0; }
  }, { threshold: [0, 0.5] }).observe(v);
})();

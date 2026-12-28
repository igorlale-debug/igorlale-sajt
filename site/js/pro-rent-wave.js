// Pro Rent sound wave: dots that move, settle and open into the brand's own amplitude.
(function () {
  var c = document.querySelector('canvas.pr-wave');
  if (!c) return;
  var H = c.dataset.h.split(' ').map(Number), n = H.length, x = c.getContext('2d');
  var still = matchMedia('(prefers-reduced-motion: reduce)'), W, T, dpr, t0 = 0, raf = 0, seen = false;

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; T = c.clientHeight;
    c.width = W * dpr; c.height = T * dpr;
  }
  // one calm cycle: dots, the dots ride up and down inside the amplitude, they settle, they open into the amplitude
  var CYCLE = 11.5;
  function ease(v) { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }
  function draw(t) {
    var step = W / n, w = step * 0.42, k = T / 2 / 40, u = t === null ? null : t % CYCLE;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, T);
    x.fillStyle = '#FFC708';
    x.beginPath();
    for (var i = 0; i < n; i++) {
      var full = Math.max(w / 2, Math.min(T / 2, H[i] * k * 1.05)), h = full, y = T / 2, cx = step * (i + 0.5);
      if (u !== null) {
        var d = Math.abs(i / (n - 1) - 0.5) * 0.5;            // the middle opens first
        var grow = ease((u - 5.6 - d) / 1.1) * (1 - ease((u - 10.2 - d) / 1.0));
        var move = ease((u - 0.9) / 1.0) * (1 - ease((u - 3.9) / 1.3));
        h = w / 2 + (full - w / 2) * grow * (1 + 0.05 * grow * Math.sin(u * 1.8 - i * 0.3));
        y += move * (full - w / 2) * Math.sin((u - 0.9) * 3.6 - i * 0.32);
      }
      x.roundRect(cx - w / 2, y - h, w, 2 * h, w / 2);
    }
    x.fill();
  }
  function tick(now) {
    if (!t0) t0 = now;
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(raf); raf = 0;
    if (still.matches) draw(null); else if (seen) raf = requestAnimationFrame(tick);
  }
  size();
  if (still.matches) draw(null);
  new ResizeObserver(function () { size(); if (still.matches) draw(null); }).observe(c);
  new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v === seen) return; seen = v; if (!seen) { cancelAnimationFrame(raf); raf = 0; } else { t0 = 0; run(); } }).observe(c, { threshold: 0.35 });
  still.addEventListener('change', run);
})();

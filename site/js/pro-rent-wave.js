// Pro Rent sound wave: the bars rest in the brand's own pattern, a pulse travels along them.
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
  function bump(d, w) { return Math.exp(-d * d / (2 * w * w)); }
  function level(i, t) {
    var p = i / (n - 1);
    // two pulses of different speed run left to right, a slow swell breathes underneath
    var a = (t * 0.30) % 1.5 - 0.25, b = (t * 0.47 + 0.6) % 1.7 - 0.35;
    var v = 0.34 + 0.12 * Math.sin(t * 1.3 + p * 7);
    v += 0.8 * bump(p - a, 0.085) + 0.6 * bump(p - b, 0.05);
    // quick shimmer, stronger where the pulse is
    return v * (1 + 0.16 * Math.sin(t * 9 + i * 1.9) * Math.sin(t * 5.3 + i * 0.7));
  }
  function draw(t) {
    var step = W / n, w = step * 0.42, k = T / 2 / 40;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, T);
    x.fillStyle = '#FFC708';
    x.beginPath();
    for (var i = 0; i < n; i++) {
      var grow = t === null ? 1 : Math.min(1, Math.max(0, t * 1.6 - Math.abs(i / n - 0.5) * 1.6));
      var l = t === null ? 1 : level(i, t) * grow * grow * (3 - 2 * grow);
      var h = Math.min(T / 2, Math.max(w / 2, H[i] * k * 1.05 * l)), cx = step * (i + 0.5);
      x.roundRect(cx - w / 2, T / 2 - h, w, 2 * h, w / 2);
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
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (!seen) { cancelAnimationFrame(raf); raf = 0; } else run(); }).observe(c);
  still.addEventListener('change', run);
})();

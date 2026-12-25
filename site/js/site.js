(function () {
  // Numbers count up only when they come into view.
  var nums = document.querySelectorAll('.il-cnt');
  if (nums.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove('wait'); io.unobserve(x.target); } });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { n.classList.add('wait'); io.observe(n); });
  }

  // The Rack n' Roll tile on the homepage: the video loads right after the page and then plays without a stop, on the screen or not,
  // so it is already moving when it is scrolled into view. With reduced motion its still picture stays.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.il-sv video').forEach(function (v) {
      v.muted = true;
      var go = function () { if (v.paused && !document.hidden) { var p = v.play(); if (p) p.catch(function () {}); } };
      var begin = function () { v.preload = 'auto'; go(); };
      if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
      // a browser that stopped it, or did not let it start (battery saver), gets another try
      v.addEventListener('pause', function () { setTimeout(go, 200); });
      document.addEventListener('visibilitychange', go);
      addEventListener('pageshow', go);
      ['touchend', 'click', 'keydown'].forEach(function (e) { addEventListener(e, go, { passive: true }); });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (l) { if (l[0].isIntersecting) begin(); }, { rootMargin: '100% 0px' }).observe(v);
    });
  }

  // Scrolling website previews: they start by themselves as soon as they come into view, slowly at first.
  // The visitor can take over with the mouse wheel, by dragging, or with a finger; once let go, the preview goes on right away
  // at its usual speed. The site repeats without a seam, so the mouse can drag it on and on in both directions.
  // Out of view they go back to the top, so the site's header is always seen first.
  var FASTER = 1.25, EASE = 1600, RESUME = 400;
  if ('IntersectionObserver' in window && 'ResizeObserver' in window) {
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches, pageMoved = -1e9;
    addEventListener('scroll', function () { pageMoved = performance.now(); }, { passive: true });
    document.querySelectorAll('.bw-screen,.bw-pscreen').forEach(function (win) {
      var el = win.querySelector('.bw-roll'), v = win.querySelector('video');
      if (!el) return;
      // one round of the preview in ms; the ParCiti keyframes also hold a pause, so its round is shorter than its duration
      var len = (parseFloat(getComputedStyle(el).animationDuration) || 48) * 1000 * (el.classList.contains('pc-r') ? 0.937 : 1);
      // speeds are in px per ms; pos runs from 0 to half, and from half - view on the header is already coming in again below
      var pos = 0, half = 0, view = 0, on = false, held = false, timer = 0, frame = 0, last = 0, ramp = 0, auto = false, goal = null, speed = 0, walked = 0, passed = false, p0 = 0, finger = false, mx, my;
      el.style.animation = 'none'; el.style.willChange = 'transform'; win.classList.add('bw-hand');
      var draw = function () {
        // both ends lead into each other; the wheel's goal and a drag's starting point move along
        var turn = half ? Math.floor(pos / half) * half : 0;
        if (turn) { pos -= turn; p0 -= turn; if (goal !== null) goal -= turn; if (turn > 0) { passed = false; film(); } }
        el.style.transform = 'translate3d(0,' + -pos + 'px,0)';
      };
      var film = function () { if (v && !still) { v.currentTime = 0; var p = v.play(); if (p) p.catch(function () {}); } };
      new ResizeObserver(function () {
        var h = el.getBoundingClientRect().height / 2;
        if (half) { pos *= h / half; goal = null; }
        half = h; view = win.clientHeight; draw();
      }).observe(el);
      var tick = function (now) {
        var dt = Math.min(50, now - last); last = now;
        if (goal !== null) { // following the wheel
          pos += (goal - pos) * (1 - Math.exp(-dt / 70));
          if (Math.abs(goal - pos) < 0.3) { pos = goal; goal = null; }
        } else if (!held) {
          var cruise = auto ? half / len * FASTER : 0;
          if (ramp < 1 && auto) { ramp = Math.min(1, ramp + dt / EASE); speed = cruise * ramp; } // the slow start
          else speed += (cruise - speed) * (1 - Math.exp(-dt / 325)); // let go: from the visitor's speed back to the usual one
          if (!auto && Math.abs(speed) < 0.02) speed = 0;
          var next = pos + speed * dt;
          if (finger && speed < 0 && next < 0) { next = 0; speed = 0; }
          if (finger && speed > cruise && pos <= end() && next >= end()) { next = end(); speed = cruise; passed = true; }
          pos = next;
        }
        draw();
        frame = !held && (auto || goal !== null || speed) ? requestAnimationFrame(tick) : 0;
      };
      var run = function () { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
      var start = function () { clearTimeout(timer); if (!still && on && !held) auto = true; run(); };
      var take = function () { auto = false; ramp = 1; clearTimeout(timer); };
      var end = function () { return Math.max(0, half - view); };
      // The wheel and a finger stop at the top and at the bottom, there the page itself scrolls on. Between the bottom and the
      // next top they reach on to the next bottom, unless the visitor has just been at the bottom.
      var most = function (p) { return p > end() + 0.5 ? half + end() : end(); };
      var room = function (d) { var p = goal === null ? pos : goal; return d < 0 ? p > 0.5 : !passed && p < most(p) - 0.5; };
      var clamp = function (p, from) { return Math.max(0, Math.min(Math.max(from, most(from)), p)); };

      // The wheel: only once the pointer was really moved over the preview, so scrolling down the page never gets caught in it.
      win.addEventListener('mousemove', function (e) {
        if (performance.now() - pageMoved < 150) walked = 0;
        else if (mx !== undefined) walked += Math.abs(e.screenX - mx) + Math.abs(e.screenY - my);
        mx = e.screenX; my = e.screenY;
      });
      win.addEventListener('mouseleave', function () { walked = 0; mx = undefined; });
      win.addEventListener('wheel', function (e) {
        if (performance.now() - pageMoved < 300) walked = 0;
        if (e.ctrlKey || e.shiftKey || !on || walked < 6 || !e.deltaY || !room(e.deltaY)) return;
        e.preventDefault(); take(); speed = 0; finger = false;
        var from = goal === null ? pos : goal;
        goal = clamp(from + e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? view : 1), from);
        passed = goal >= most(from) - 0.5;
        run(); timer = setTimeout(start, RESUME);
      }, { passive: false });

      // Dragging, shared by finger and mouse
      var y0 = 0, x0 = 0, lastY = 0, lastT = 0, mine = null;
      var grab = function (x, y) { x0 = x; y0 = lastY = y; lastT = performance.now(); mine = null; };
      var pull = function (y) {
        var now = performance.now(), d = lastY - y;
        speed = 0.6 * d / Math.max(1, now - lastT) + 0.4 * speed; lastY = y; lastT = now;
        pos = p0 + y0 - y;
        if (finger) { pos = clamp(pos, p0); passed = pos >= most(p0) - 0.5; }
        draw();
      };
      var hold = function (touch) { take(); finger = touch; goal = null; speed = 0; held = true; p0 = pos; };
      var drop = function () { held = false; if (performance.now() - lastT > 80) speed = 0; start(); };
      win.addEventListener('touchstart', function (e) {
        if (e.touches.length > 1) { if (mine) drop(); mine = false; return; }
        grab(e.touches[0].clientX, e.touches[0].clientY);
        if (!on || performance.now() - pageMoved < 150) mine = false;
      }, { passive: true });
      win.addEventListener('touchmove', function (e) {
        var t = e.touches[0];
        if (mine === null) {
          var dx = t.clientX - x0, dy = y0 - t.clientY;
          if (Math.abs(dx) + Math.abs(dy) < 3) return;
          mine = Math.abs(dy) > Math.abs(dx) && room(dy) && e.cancelable;
          if (mine) { hold(true); y0 = lastY = t.clientY; }
        }
        if (mine) { if (e.cancelable) e.preventDefault(); pull(t.clientY); }
      }, { passive: false });
      ['touchend', 'touchcancel'].forEach(function (n) { win.addEventListener(n, function () { if (mine) drop(); mine = null; }); });
      win.addEventListener('dragstart', function (e) { e.preventDefault(); });
      win.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button || !on) return;
        e.preventDefault(); grab(e.clientX, e.clientY); hold(false); win.setPointerCapture(e.pointerId); win.classList.add('bw-held');
      });
      win.addEventListener('pointermove', function (e) { if (held && e.pointerType === 'mouse') pull(e.clientY); });
      ['pointerup', 'pointercancel'].forEach(function (n) {
        win.addEventListener(n, function (e) { if (held && e.pointerType === 'mouse') { win.classList.remove('bw-held'); drop(); } });
      });

      new IntersectionObserver(function (list) {
        var x = list[list.length - 1];
        if (x.intersectionRatio >= 0.35 && !on) { on = true; ramp = 0; film(); start(); }
        else if (!x.isIntersecting && on && !held) {
          on = false; take(); cancelAnimationFrame(frame); frame = 0; goal = null; speed = 0; pos = 0; passed = false; draw();
          if (v) { v.pause(); v.currentTime = 0; }
        }
      }, { threshold: [0, 0.35] }).observe(win);
    });
  }

  // Social media carousels in a phone (.dg-tel, any number of slides): they slide by themselves in an endless loop, starting
  // from the first slide when they come into view. The visitor can swipe, drag or use the wheel; after a pause they go on.
  if ('IntersectionObserver' in window) {
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, scrolled = -1e9;
    addEventListener('scroll', function () { scrolled = performance.now(); }, { passive: true });
    document.querySelectorAll('.dg-tel').forEach(function (box) {
      var win = box.querySelector('.dg-win'), row = box.querySelector('.dg-sl'), dot = box.querySelector('.dg-dots b');
      if (!row) return;
      var n = row.children.length - 1; // the last picture repeats the first one
      var HOLD = (parseFloat(getComputedStyle(box.querySelector('.dg-ph')).getPropertyValue('--t')) || 2 * n) * 1000 / n, REST = 4000, MOVE = 420;
      var at = 0, on = false, timer = 0, held = false, x0 = 0, from = 0, lastX = 0, lastT = 0, speed = 0, walked = 0, mx, my, sum = 0, step = -1e9;
      row.style.animation = 'none'; if (dot) dot.style.animation = 'none'; win.classList.add('dg-hand');
      var put = function (p, ms) {
        var move = ms ? 'transform ' + ms + 'ms cubic-bezier(.3,0,.2,1)' : 'none';
        row.style.transition = move; row.style.transform = 'translateX(' + -p * 100 + '%)';
        if (dot) { dot.style.transition = move; dot.style.transform = 'translateX(' + (Math.round(p) % n) * 12 + 'px)'; }
      };
      // where the row is right now, also in the middle of a move
      var now = function () { return -new DOMMatrix(getComputedStyle(row).transform).m41 / (win.clientWidth || 1); };
      var jump = function (p) { put(p, 0); row.getBoundingClientRect(); };
      var go = function (to) { // to may be -1 or n: the loop closes over the repeated first picture
        var p = now();
        if (to > n) { jump(p - n); to -= n; } else if (to < 0) { jump(p + n); to += n; }
        at = to; put(at, MOVE);
      };
      var wait = function (ms) { clearTimeout(timer); if (!calm) timer = setTimeout(function () { if (on && !held) { go(at + 1); wait(HOLD); } }, ms); };

      win.addEventListener('dragstart', function (e) { e.preventDefault(); });
      // Finger and mouse. The page keeps its own vertical swipe (touch-action: pan-y).
      win.addEventListener('pointerdown', function (e) {
        if (e.button || !e.isPrimary) return;
        clearTimeout(timer); held = true; from = now(); if (from >= n - 0.01) from -= n; jump(from);
        x0 = lastX = e.clientX; lastT = performance.now(); speed = 0;
        try { win.setPointerCapture(e.pointerId); } catch (x) {}
        win.classList.add('bw-held');
      });
      win.addEventListener('pointermove', function (e) {
        if (!held || !e.isPrimary) return;
        var t = performance.now(), w = win.clientWidth || 1;
        speed = 0.6 * (lastX - e.clientX) / Math.max(1, t - lastT) + 0.4 * speed; lastX = e.clientX; lastT = t;
        var p = from + (x0 - e.clientX) / w;
        if (p < 0) { p += n; from += n; } else if (p > n) { p -= n; from -= n; }
        put(p, 0);
      });
      ['pointerup', 'pointercancel'].forEach(function (name) {
        win.addEventListener(name, function (e) {
          if (!held || !e.isPrimary) return;
          held = false; win.classList.remove('bw-held');
          if (performance.now() - lastT > 90) speed = 0;
          var p = now(), to = Math.abs(speed) > 0.25 && name === 'pointerup' ? (speed > 0 ? Math.ceil(p) : Math.floor(p)) : Math.round(p);
          at = Math.max(0, Math.min(n, to)); put(at, 300); wait(REST);
        });
      });
      // The wheel, one slide at a time, only once the pointer was really moved over the phone; past the ends the page scrolls.
      win.addEventListener('mousemove', function (e) {
        if (performance.now() - scrolled < 150) walked = 0;
        else if (mx !== undefined) walked += Math.abs(e.screenX - mx) + Math.abs(e.screenY - my);
        mx = e.screenX; my = e.screenY;
      });
      win.addEventListener('mouseleave', function () { walked = 0; mx = undefined; });
      win.addEventListener('wheel', function (e) {
        var side = Math.abs(e.deltaX) > Math.abs(e.deltaY), d = side ? e.deltaX : e.deltaY, t = performance.now();
        if (t - scrolled < 300) walked = 0;
        if (e.ctrlKey || !d || !on || held || (!side && walked < 6)) return;
        var i = at % n, room = side || (d > 0 ? i < n - 1 : i > 0);
        if (!room && t - step > 600) return;
        e.preventDefault();
        if (t - step < MOVE) { sum = 0; return; }
        sum += e.deltaMode ? d * 33 : d;
        if (!room || Math.abs(sum) < 30) return;
        sum = 0; step = t; go(at + (d > 0 ? 1 : -1)); wait(REST);
      }, { passive: false });

      jump(0);
      new IntersectionObserver(function (e) {
        var x = e[e.length - 1];
        if (x.intersectionRatio >= 0.5 && !on) { on = true; wait(HOLD); }
        else if (!x.isIntersecting && on && !held) { on = false; clearTimeout(timer); at = 0; jump(0); }
      }, { threshold: [0, 0.5] }).observe(box);
    });
  }

  // Contact form: sends without leaving the page. Without JavaScript it still posts to contact.php.
  document.querySelectorAll('form[action$="contact.php"]').forEach(function (f) {
    var sr = document.documentElement.lang.indexOf('sr') === 0;
    var busy = sr ? 'Šaljem…' : 'Sending…';
    var failed = sr ? 'Poruka nije poslata. Pokušajte ponovo ili me kontaktirajte direktno, podaci su na ovoj stranici.'
      : 'Your message was not sent. Please try again or reach me directly, my details are on this page.';
    var btn = f.querySelector('button[type=submit]'), label = btn.textContent, token = null;
    var note = document.createElement('p');
    note.className = 'cf-note'; note.setAttribute('role', 'status');
    btn.parentNode.appendChild(note);
    // The hosting shows every new browser a short check page before it runs PHP. Opening that page in a hidden
    // frame lets the browser complete the check, then the token can be read.
    var askToken = function (n) {
      return fetch(f.action + '?token=1', { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
        if (r.ok) return r.json().then(function (j) { return j.token; });
        if (n >= 4) throw new Error('token ' + r.status);
        if (!n) {
          var i = document.createElement('iframe'); i.hidden = true; i.title = ''; i.src = f.action + '?token=1';
          document.body.appendChild(i); setTimeout(function () { i.remove(); }, 15000);
        }
        return new Promise(function (ok) { setTimeout(ok, 700 * (n + 1)); }).then(function () { return askToken(n + 1); });
      });
    };
    var getToken = function () {
      if (!token) {
        token = askToken(0);
        token.catch(function () { token = null; });
      }
      return token;
    };
    f.addEventListener('focusin', getToken);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      btn.disabled = true; btn.textContent = busy; note.textContent = ''; note.classList.remove('bad');
      getToken().then(function (t) {
        var d = new FormData(f); d.set('token', t);
        return fetch(f.action, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (j.ok) f.reset(); else note.classList.add('bad');
        note.textContent = j.message;
      }).catch(function () { note.classList.add('bad'); note.textContent = failed; })
        .then(function () { token = null; btn.disabled = false; btn.textContent = label; });
    });
  });
})();

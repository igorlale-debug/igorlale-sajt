(function () {
  // Numbers count up only when they come into view.
  var nums = document.querySelectorAll('.il-cnt');
  if (nums.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove('wait'); io.unobserve(x.target); } });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { n.classList.add('wait'); io.observe(n); });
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

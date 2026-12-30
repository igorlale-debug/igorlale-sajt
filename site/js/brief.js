// The client brief (/brief/, /sr/brief/): three steps and a review. Each finished step fills one part of the mark.
// Answers are kept in this browser until the brief is sent; files are not, a browser can't keep them.
(function () {
  var form = document.getElementById('brief');
  if (!form) return;
  var T = JSON.parse(document.getElementById('brief-text').textContent);
  var root = document.documentElement, KEY = 'il-brief';
  var MAX_FILES = 10, MAX_MB = 20, TYPES = /\.(pdf|ai|eps|svg|png|jpe?g|webp|gif|heic|tiff?|psd|indd|docx?|xlsx?|pptx?|txt|zip)$/i;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var make = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  var steps = $$('.b-step'), names = steps.map(function (s) { return s.dataset.step; }), at = 0, files = [], sent = false;
  root.classList.add('js');
  form.noValidate = true;

  // ---- answers kept in the browser
  var fields = $$('input[name],textarea[name]', form).filter(function (e) { return e.type !== 'file' && e.type !== 'hidden' && e.name !== 'website'; });
  var values = function () {
    var v = {};
    fields.forEach(function (e) {
      if (e.type === 'checkbox' || e.type === 'radio') { if (e.checked) (v[e.name] = v[e.name] || []).push(e.dataset.k); }
      else if (e.value) v[e.name] = e.value;
    });
    return v;
  };
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(values())); } catch (x) {} };
  try {
    var old = JSON.parse(localStorage.getItem(KEY) || '{}');
    fields.forEach(function (e) {
      var v = old[e.name];
      if (v === undefined) return;
      if (e.type === 'checkbox' || e.type === 'radio') e.checked = v.indexOf(e.dataset.k) >= 0; else e.value = v;
    });
  } catch (x) {}

  // ---- required fields
  var need = $$('[required]', form);
  var wrong = function (e) { return !e.value.trim() || (e.type === 'email' && !e.validity.valid); };
  var mark = function (e) {
    var bad = wrong(e), p = document.getElementById(e.id + '-err');
    e.setAttribute('aria-invalid', bad); p.textContent = bad ? (e.type === 'email' && e.value.trim() ? T.bademail : p.dataset.t) : '';
    return bad;
  };
  need.forEach(function (e) {
    e.addEventListener('input', function () { if (e.getAttribute('aria-invalid') === 'true') mark(e); });
  });
  var check = function () { // true when all is fine; else goes to the first field that is not
    var bad = need.filter(mark);
    if (bad.length) { if (at) go(0, true); bad[0].focus(); }
    return !bad.length;
  };

  // ---- steps
  var filled = function (s) { return $$('.q', s).some(function (q) { return answer(q); }) || (s.contains(drop) && files.length > 0); };
  var paint = function () {
    steps.forEach(function (s, i) {
      if (i > 2) return;
      var done = i < at && filled(s) || sent;
      $('.b-m' + i).classList.toggle('on', done); $('.b-s' + i).classList.toggle('on', done);
    });
    $$('.b-nav button').forEach(function (b, i) {
      if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  };
  var show = function (n, quiet) {
    at = n;
    steps.forEach(function (s, i) { s.hidden = i !== n; });
    if (n === 3) review();
    root.classList.toggle('first', n === 0);
    $('.b-now').textContent = steps[n].dataset.short;
    $('.b-count').textContent = n < 3 ? (n + 1) + ' / 3' : '';
    paint();
    if (!quiet) { scrollTo(0, 0); $('h2', steps[n]).focus({ preventScroll: true }); }
  };
  var go = function (n, quiet) {
    if (busy || sent || n > 0 && at === 0 && !check()) return;
    if (location.hash.slice(1) !== names[n]) { try { history.pushState(null, '', '#' + names[n]); } catch (x) {} }
    show(n, quiet);
  };
  addEventListener('popstate', function () {
    if (sent || busy) return;
    var n = Math.max(0, names.indexOf(location.hash.slice(1)));
    show(n > 0 && need.some(wrong) ? 0 : n);
  });
  $$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.go); }); });

  // ---- files
  var drop = $('.b-drop'), pick = $('#b-files'), list = $('.b-files'), ferr = $('#b-files-err');
  var size = function (n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1).replace('.', T.dot) + ' MB'; };
  var draw = function () {
    list.textContent = '';
    files.forEach(function (f, i) {
      var li = make('li'), pic = make('span', 'b-th', (f.name.match(/\.(\w+)$/) || ['', '?'])[1].toUpperCase());
      if (/^image\/(png|jpeg|webp|gif|svg)/.test(f.type)) {
        var r = new FileReader();
        r.onload = function () { var im = new Image(); im.alt = ''; im.onload = function () { pic.textContent = ''; pic.appendChild(im); }; im.src = r.result; };
        r.readAsDataURL(f);
      }
      var tx = make('span', 'b-fn'); tx.appendChild(make('b', '', f.name)); tx.appendChild(make('small', '', size(f.size)));
      var x = make('button', 'b-x', T.remove); x.type = 'button'; x.setAttribute('aria-label', T.remove + ': ' + f.name);
      x.addEventListener('click', function () { files.splice(i, 1); ferr.textContent = ''; draw(); pick.focus(); });
      li.appendChild(pic); li.appendChild(tx); li.appendChild(x); list.appendChild(li);
    });
    $('.b-dt').textContent = files.length ? T.more : T.add;
  };
  var add = function (l) {
    var no = [];
    Array.prototype.forEach.call(l, function (f) {
      if (files.some(function (o) { return o.name === f.name && o.size === f.size; })) return;
      if (!TYPES.test(f.name)) no.push(f.name + ': ' + T.badtype);
      else if (!f.size) no.push(f.name + ': ' + T.nofile);
      else if (f.size > MAX_MB * 1048576) no.push(f.name + ': ' + T.toobig);
      else if (files.length >= MAX_FILES) no.push(f.name + ': ' + T.toomany);
      else files.push(f);
    });
    ferr.textContent = no.join('\n'); draw();
  };
  pick.addEventListener('change', function () { add(pick.files); pick.value = ''; });
  var depth = 0;
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(function (n) {
    drop.addEventListener(n, function (e) {
      e.preventDefault();
      depth = n === 'dragenter' ? depth + 1 : n === 'dragleave' ? depth - 1 : n === 'drop' ? 0 : depth;
      drop.classList.toggle('over', depth > 0);
      if (n === 'drop') add(e.dataTransfer.files);
    });
  });
  // a file dropped beside the field must not replace the page
  ['dragover', 'drop'].forEach(function (n) { addEventListener(n, function (e) { e.preventDefault(); }); });

  // ---- review
  var answer = function (q) {
    var out = [];
    $$('input[name],textarea[name]', q).forEach(function (e) {
      if (e.type === 'radio') { if (e.checked) out.push(e.dataset.say); }
      else if (e.type === 'checkbox') { if (e.checked) out.push(e.value); }
      else if (e.type !== 'file' && e.value.trim()) out.push(e.value.trim());
    });
    return out.join(', ');
  };
  var review = function () {
    var box = $('.b-review'); box.textContent = '';
    steps.slice(0, 3).forEach(function (s, i) {
      var part = make('section'), head = make('div', 'b-rh'), dl = make('dl'), empty = [];
      head.appendChild(make('h3', '', s.dataset.short));
      var b = make('button', 'b-x', T.edit); b.type = 'button'; b.setAttribute('aria-label', T.edit + ': ' + s.dataset.short);
      b.addEventListener('click', function () { go(i); }); head.appendChild(b);
      $$('.q', s).forEach(function (q) {
        var a = q.contains(drop) ? files.map(function (f) { return f.name; }).join('\n') : answer(q);
        if (!a) { empty.push(q.dataset.q.replace('?', '')); return; }
        var row = make('div'); row.appendChild(make('dt', '', q.dataset.q)); row.appendChild(make('dd', '', a)); dl.appendChild(row);
      });
      part.appendChild(head); part.appendChild(dl);
      if (empty.length) part.appendChild(make('p', 'b-empty', T.empty + ' ' + empty.join(', ')));
      box.appendChild(part);
    });
  };

  // ---- sending: the files first, in parts of 1 MB, then the answers. After a failure it goes on where it stopped.
  var PART = 1048576, ctx = null, busy = false, btn = $('[data-last] .b-next'), label = btn.textContent, note = $('.b-note');
  var say = function (p) { btn.textContent = T.busy + (files.length ? ' ' + Math.floor(p * 100) + '%' : ''); };
  var wait = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
  var Stop = function (key) { this.key = key; };
  // The hosting shows every new browser a short check page before it runs PHP. Opening that page in a hidden
  // frame lets the browser complete the check, then the token can be read (the same as the contact form in site.js).
  var askToken = function (n) {
    return fetch(form.action + '?token=1', { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
      if (r.ok) return r.json().then(function (j) { return j.token; });
      if (n >= 4) throw new Stop('error');
      if (!n) {
        var i = make('iframe'); i.hidden = true; i.title = ''; i.src = form.action + '?token=1';
        document.body.appendChild(i); setTimeout(function () { i.remove(); }, 15000);
      }
      return wait(700 * (n + 1)).then(function () { return askToken(n + 1); });
    });
  };
  var post = function (d, tries) {
    d.set('token', ctx.token);
    return fetch(form.action, { method: 'POST', body: d }).then(function (r) {
      return r.json().then(function (j) { if (!j.ok) throw new Stop(j.key); });
    }).catch(function (x) {
      if (x instanceof Stop && x.key !== 'error' || !tries) throw x;
      return wait(1500).then(function () { return post(d, tries - 1); });
    });
  };
  var send = function () {
    var all = files.reduce(function (n, f) { return n + f.size; }, 0) || 1;
    var chain = ctx ? Promise.resolve() : askToken(0).then(function (t) { ctx = { token: t, n: 0, up: [] }; });
    var state = function (f) { // what is already on the server for this file
      var s = ctx.up.filter(function (o) { return o.f === f; })[0];
      if (!s) { if (ctx.n >= 30) throw new Stop('files'); s = { f: f, i: ctx.n++, at: 0 }; ctx.up.push(s); }
      return s;
    };
    var sum = function () { return files.reduce(function (n, f) { return n + state(f).at; }, 0) / all; };
    var up = function (s) {
      if (s.at >= s.f.size) return;
      var part = s.f.slice(s.at, s.at + PART), d = new FormData();
      d.set('do', 'part'); d.set('file', s.i); d.set('at', s.at); d.set('part', part, 'part');
      return post(d, 2).then(function () { s.at += part.size; say(sum()); return up(s); });
    };
    files.forEach(function (f) { chain = chain.then(function () { return up(state(f)); }); });
    return chain.then(function () {
      var d = new FormData(form); d.delete('files[]');
      d.set('files', JSON.stringify(files.map(function (f) { return { i: state(f).i, name: f.name, size: f.size }; })));
      return post(d, 1);
    });
  };
  var thanks = function () {
    sent = true;
    try { localStorage.removeItem(KEY); } catch (x) {}
    form.hidden = true; root.classList.add('sent'); $('.b-done').hidden = false;
    $('.b-now').textContent = ''; $('.b-count').textContent = '';
    paint(); scrollTo(0, 0); $('.b-done h2').focus({ preventScroll: true });
  };
  addEventListener('beforeunload', function (e) { if (busy) e.preventDefault(); });

  form.addEventListener('input', function () { save(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (at < 3) { go(at + 1); return; }
    if (!check()) return;
    if (busy) return;
    busy = true; root.classList.add('busy'); note.textContent = '';
    say(0);
    (form.dataset.demo ? Promise.resolve() : send()).then(thanks, function (x) {
      if (x.key === 'expired' || x.key === 'files') ctx = null; // start over with a fresh token next time
      note.textContent = T[x.key] || T.error;
      note.scrollIntoView({ block: 'center' });
    }).then(function () { busy = false; root.classList.remove('busy'); btn.textContent = label; });
  });

  var first = Math.max(0, names.indexOf(location.hash.slice(1)));
  show(first > 0 && need.some(wrong) ? 0 : first, true);
})();

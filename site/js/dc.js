/* Tiny template runtime: {{ value }}, <sc-if>, <sc-for>. Used by the build and by the pages that open galleries. */
(function (root) {
  var esc = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var get = function (path, scope) { return path.trim().split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, scope); };
  function block(s, from) {
    var open = /<sc-(if|for)\b([^>]*)>/g; open.lastIndex = from;
    var m = open.exec(s); if (!m) return null;
    var re = new RegExp('<(/?)sc-' + m[1] + '\\b[^>]*>', 'g'); re.lastIndex = m.index + m[0].length;
    var depth = 1, x;
    while ((x = re.exec(s))) { depth += x[1] ? -1 : 1; if (!depth) return { kind: m[1], attrs: m[2], start: m.index, end: re.lastIndex, body: s.slice(m.index + m[0].length, x.index) }; }
    throw new Error('unclosed sc-' + m[1]);
  }
  function holes(s, scope) {
    return s.replace(/\s([a-z-]+)="\{\{([^}]+)\}\}"/g, function (all, name, p) {
      if (name.indexOf('data-') === 0) return ' ' + name + '="' + p.trim() + '"';
      var v = get(p, scope);
      if (v === false || v == null) return '';
      return ' ' + name + '="' + (v === true ? '' : esc(v)) + '"';
    }).replace(/\{\{([^}]+)\}\}/g, function (all, p) { return esc(get(p, scope)); });
  }
  function expand(s, scope) {
    var out = '', at = 0, b;
    while ((b = block(s, at))) {
      out += holes(s.slice(at, b.start), scope);
      if (b.kind === 'if') { if (get(/value="\{\{([^}]+)\}\}"/.exec(b.attrs)[1], scope)) out += expand(b.body, scope); }
      else {
        var as = /as="([^"]+)"/.exec(b.attrs)[1];
        (get(/list="\{\{([^}]+)\}\}"/.exec(b.attrs)[1], scope) || []).forEach(function (item) { var sc = Object.create(scope); sc[as] = item; out += expand(b.body, sc).trim(); });
      }
      at = b.end;
    }
    return out + holes(s.slice(at), scope);
  }
  if (typeof module !== 'undefined') { module.exports = { expand: expand, block: block }; return; }

  function DCLogic(props) { this.props = props; this.state = {}; }
  DCLogic.prototype.setState = function (patch, done) { this.state = Object.assign({}, this.state, patch); this._render(); if (done) done(); };
  root.DCLogic = DCLogic;

  function morph(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b); return; }
    if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
    Array.from(a.attributes).forEach(function (t) { if (!b.hasAttribute(t.name)) a.removeAttribute(t.name); });
    Array.from(b.attributes).forEach(function (t) { if (a.getAttribute(t.name) !== t.value) a.setAttribute(t.name, t.value); });
    kids(a, b);
  }
  function kids(a, b) {
    var x = Array.from(a.childNodes), y = Array.from(b.childNodes);
    y.forEach(function (n, i) { if (x[i]) morph(x[i], n); else a.appendChild(n); });
    x.slice(y.length).forEach(function (n) { n.remove(); });
  }

  root.dcMount = function (Component) {
    var c = new Component({}), vals;
    var spots = Array.from(document.querySelectorAll('script[type="text/template"]')).map(function (t) {
      var el = document.createElement('div'); el.style.display = 'contents'; t.after(el); return { src: t.textContent, el: el };
    });
    var refs = function (scope) { scope.querySelectorAll('[data-ref]').forEach(function (e) { if (vals[e.dataset.ref]) vals[e.dataset.ref](e); }); };
    c._render = function () {
      vals = c.renderVals();
      spots.forEach(function (s) {
        var t = document.createElement('template'); t.innerHTML = expand(s.src, vals);
        kids(s.el, t.content); refs(s.el);
      });
    };
    c._render(); refs(document);
    [['click', 'on-click'], ['touchstart', 'on-touchstart'], ['touchend', 'on-touchend']].forEach(function (p) {
      document.addEventListener(p[0], function (e) {
        var el = e.target.closest && e.target.closest('[data-' + p[1] + ']');
        var fn = el && !el.disabled && vals[el.getAttribute('data-' + p[1])];
        if (fn) fn(e);
      }, { passive: true });
    });
    if (c.componentDidMount) c.componentDidMount();
  };
})(typeof window === 'undefined' ? globalThis : window);

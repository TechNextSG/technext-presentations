/* TechNext Delivery Team deck: slide behaviour. State is shown by size, colour and position; nothing is dimmed. */
(function () {
  'use strict';
  var $ = function (s, r) { return r.querySelector(s); }, $$ = function (s, r) { return [].slice.call(r.querySelectorAll(s)); };
  function pick(list, i) {
    list.forEach(function (x) {
      var on = +x.dataset.i === i || +x.dataset.k === i;
      x.classList.toggle('is-on', on);
      if (x.hasAttribute('aria-pressed')) x.setAttribute('aria-pressed', String(on));
    });
  }

  /* ---------------------------------------------------------------- 1 · cover: the portraits open one by one; pointing opens one */
  Deck.on('cover', {
    init: function (s) {
      var pns = $$('.dl-pn', s);
      function take(e) { var b = e.target.closest('.dl-pn'); if (!b) return; s.dataset.user = '1'; pick(pns, +b.dataset.i); }
      s.addEventListener('pointerover', take);
      s.addEventListener('focusin', take);
      s.addEventListener('click', function (e) { if (e.target.closest('.dl-pn')) { take(e); e.stopPropagation(); } }, true);
    },
    enter: function (ctx, s) {
      var pns = $$('.dl-pn', s), i = 0;
      delete s.dataset.user; pick(pns, 0);
      var still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('is-tv') || document.querySelector('.deck.is-tv');
      if (still) return;
      ctx.every(2600, function () {   /* one round, then it stays on the first person */
        if (s.dataset.user || i >= pns.length) return;
        i++; pick(pns, i % pns.length);
      });
    },
    settle: function (s) { pick($$('.dl-pn', s), 0); }
  });

  /* ---------------------------------------------------------------- 2 · flow: → hands the project to the next person */
  function stage(s, n) {
    var cols = $$('.dl-fc', s), N = cols.length;
    var q = n ? (n - 0.5) / N : 0, fl = $('.dl-fl', s);
    fl.style.setProperty('--p', (q * 100).toFixed(2) + '%'); fl.style.setProperty('--q', q.toFixed(4));
    cols.forEach(function (c) {
      var k = +c.dataset.k;
      c.classList.toggle('is-on', k === n); c.classList.toggle('is-done', k < n);
      $('.dl-fc-h', c).setAttribute('aria-pressed', String(k === n));
    });
  }
  Deck.on('flow', {
    init: function (s) {
      s.addEventListener('click', function (e) {
        var h = e.target.closest('.dl-fc-h'); if (!h) return;
        e.stopPropagation(); Deck.go(Deck.index, +h.parentNode.dataset.k);
      }, true);
    },
    step: function (n, ctx, s) { stage(s, n); },
    settle: function (s) { stage(s, 5); }
  });

  /* ---------------------------------------------------------------- 3 · sectors: pick one, the people who delivered there step in */
  function sector(s, k) { pick($$('.dl-sc', s), k); pick($$('.dl-scp', s), k); }
  Deck.on('industries', {
    init: function (s) {
      s.addEventListener('click', function (e) {
        var b = e.target.closest('.dl-sc'); if (!b) return;
        e.stopPropagation(); sector(s, +b.dataset.k);
      }, true);
    },
    leave: function (s) { sector(s, 0); },
    settle: function (s) { sector(s, 0); }
  });

  /* ---------------------------------------------------------------- 4 · systems: → walks the five people; bars regrow, years count */
  function person(s, i, ctx) {
    pick($$('.dl-st', s), i); var panes = $$('.dl-syp', s); pick(panes, i);
    var p = panes[i], yrs = $$('.dl-yb-y b[data-to]', p);
    if (!ctx) { p.classList.add('is-go'); yrs.forEach(function (b) { b.textContent = b.dataset.to; }); return; }
    p.classList.remove('is-go'); yrs.forEach(function (b) { b.textContent = '0'; });
    void p.offsetWidth;
    ctx.after(140, function () {
      p.classList.add('is-go');
      yrs.forEach(function (b) { ctx.count(b, +b.dataset.to, { dur: 900 }); });
    });
  }
  Deck.on('systems', {
    init: function (s) {
      s.addEventListener('click', function (e) {
        var b = e.target.closest('.dl-st'); if (!b) return;
        e.stopPropagation(); Deck.go(Deck.index, +b.dataset.i);
      }, true);
    },
    step: function (n, ctx, s) { person(s, n, ctx); },
    settle: function (s) { person(s, 0); }
  });

  /* ---------------------------------------------------------------- 5 · cases: one platform at a time (Odoo first); the count follows */
  function filter(s, pl, ctx) {
    pl = pl || $('.dl-cf', s).dataset.pl;
    var list = $('.dl-cls', s), num = $('.dl-cs-num', s), n = 0;
    $$('.dl-cf', s).forEach(function (c) { var on = c.dataset.pl === pl; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
    $$('.dl-cl', s).forEach(function (li) {
      var show = li.dataset.pl === pl; li.hidden = !show;
      if (show) { li.style.setProperty('--o', n); n++; }
    });
    $('.dl-cs-pl', s).textContent = pl;
    list.classList.toggle('is-few', n <= 6);
    list.classList.remove('is-anim');
    num.textContent = n;
    if (ctx) { void list.offsetWidth; list.classList.add('is-anim'); }
  }
  Deck.on('cases', {
    init: function (s) {
      s.addEventListener('click', function (e) {
        var c = e.target.closest('.dl-cf'); if (!c) return;
        e.stopPropagation(); filter(s, c.dataset.pl, s._ctx);
      }, true);
    },
    enter: function (ctx, s) { s._ctx = ctx; filter(s, ''); },
    leave: function (s) { s._ctx = null; filter(s, ''); },
    settle: function (s) { filter(s, ''); }
  });
})();

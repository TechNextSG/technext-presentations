/* TechNext Delivery Team deck: slide behaviour. */
(function () {
  'use strict';
  var $ = function (s, r) { return r.querySelector(s); }, $$ = function (s, r) { return [].slice.call(r.querySelectorAll(s)); };

  /* ---------------------------------------------------------------- 2 · flow: → walks the stages, a click focuses one */
  function stage(s, n) {
    s.dataset.cur = n;
    $$('.dl-st', s).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.k === n)); });
  }
  Deck.on('flow', {
    init: function (s) {
      s.addEventListener('click', function (e) {
        var b = e.target.closest('.dl-st'); if (!b) return;
        var k = +b.dataset.k;
        Deck.go(Deck.index, +s.dataset.cur === k ? 0 : k);
      });
    },
    step: function (n, ctx, s) { stage(s, n); },
    leave: function (s) { stage(s, 0); },
    settle: function (s) { stage(s, 0); }
  });

  /* ---------------------------------------------------------------- 3 · industries: click a sector row or a person */
  function inClear(g) {
    delete g.dataset.row; delete g.dataset.p;
    $$('.dl-in-r, .dl-in-p', g).forEach(function (x) { x.classList.remove('is-focus'); x.setAttribute('aria-pressed', 'false'); });
  }
  Deck.on('industries', {
    init: function (s) {
      var g = $('.dl-in', s);
      s.addEventListener('click', function (e) {
        var r = e.target.closest('.dl-in-r'), p = e.target.closest('.dl-in-p');
        if (r) {
          var on = r.classList.contains('is-focus'); inClear(g);
          if (!on) { g.dataset.row = '1'; r.classList.add('is-focus'); r.setAttribute('aria-pressed', 'true'); }
        } else if (p) {
          var was = g.dataset.p === p.dataset.p; inClear(g);
          if (!was) { g.dataset.p = p.dataset.p; p.setAttribute('aria-pressed', 'true'); }
        }
      });
    },
    leave: function (s) { inClear($('.dl-in', s)); },
    settle: function (s) { inClear($('.dl-in', s)); }
  });

  /* ---------------------------------------------------------------- 4 · systems: bars grow, years count up */
  function sysFinal(s) {
    s.classList.add('is-go');
    $$('.dl-sy-y b[data-to]', s).forEach(function (b) { b.textContent = b.dataset.to; });
  }
  Deck.on('systems', {
    enter: function (ctx, s) {
      s.classList.remove('is-go');
      $$('.dl-sy-y b[data-to]', s).forEach(function (b) { b.textContent = '0'; });
      ctx.after(520, function () {
        s.classList.add('is-go');
        $$('.dl-sy-y b[data-to]', s).forEach(function (b) { ctx.count(b, +b.dataset.to, { dur: 1000 }); });
      });
    },
    leave: function (s) { sysFinal(s); },
    settle: function (s) { sysFinal(s); }
  });

  /* ---------------------------------------------------------------- 5-6 · cases: click a group heading to focus it */
  ['cases-odoo', 'cases-erp'].forEach(function (id) {
    function clear(s) {
      var b = $('.dl-cs', s); delete b.dataset.focus;
      $$('.dl-cs-gh', s).forEach(function (h) { h.setAttribute('aria-pressed', 'false'); });
    }
    Deck.on(id, {
      init: function (s) {
        s.addEventListener('click', function (e) {
          var h = e.target.closest('.dl-cs-gh'); if (!h) return;
          var b = $('.dl-cs', s), g = h.parentNode.dataset.g, on = b.dataset.focus === g;
          clear(s);
          if (!on) { b.dataset.focus = g; h.setAttribute('aria-pressed', 'true'); }
        });
      },
      leave: clear,
      settle: clear
    });
  });

  /* ---------------------------------------------------------------- 7 · still to come: copy the request for the team chat */
  Deck.on('to-come', {
    init: function (s) {
      var b = $('.dl-tc-copy', s);
      b.addEventListener('click', function () {
        var t = b.dataset.copy;
        var done = function () { b.classList.add('is-done'); setTimeout(function () { b.classList.remove('is-done'); }, 2200); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done);
        else done();
      });
    }
  });
})();

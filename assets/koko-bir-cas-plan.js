/* Koko Global Hospitality · BIR CAS plan (prefix kg-). Client deck, 11 slides.
   cover: a two-week calendar strip (a pen sweeps it, the milestone flags pop), each day opens its slide; heard: today vs with the plan map;
   plan: gantt with a draggable date line (autoplay yields to the user); week1/week2: day tabs on steps, panels push in the direction of travel;
   pack: filter + auto tour; needs: tick list (sessionStorage); waves: entity tree; team: names typed live (sessionStorage) reused by agree;
   agree: tick list. Every animated slide has a settle hook (print, overview). */
(function () {
  'use strict';
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- motion layer: cascades ([data-cas] children land on a wave) and headline word timing ---------- */
  $$('[data-cas]').forEach(function (c) {
    var ax = c.getAttribute('data-cas');
    c.style.setProperty('--ak-d', (c.getAttribute('data-cd') || 220) + 'ms');
    c.style.setProperty('--ak-g', (c.getAttribute('data-cg') || 40) + 'ms');
    Array.prototype.forEach.call(c.children, function (k, i) { k.classList.add('kg-x'); if (ax !== 'up') k.setAttribute('data-ax', ax); k.style.setProperty('--i', i); });
  });
  $$('.mx-words').forEach(function (h) {
    var g = /h-xl/.test(h.className) ? 80 : 55, n = h.querySelectorAll('.mx-wi').length, d = parseFloat(h.style.getPropertyValue('--d')) || 0;
    h.style.setProperty('--wg', g + 'ms');
    $$('.hl', h).forEach(function (hl) { hl.style.setProperty('--hd', Math.round(d * .85 + n * g + 180) + 'ms'); });
  });

  /* ---------- arrival stagger: cleared after the entrance so filters and hovers answer at once ---------- */
  var _on = Deck.on;
  Deck.on = function (id, h) {
    var e = h.enter, st = h.settle;
    h.enter = function (ctx, s) { s.classList.remove('kg-arrived'); ctx.after(1800, function () { s.classList.add('kg-arrived'); }); if (e) return e.call(this, ctx, s); };
    h.settle = function (s) { s.classList.add('kg-arrived'); if (st) return st.call(this, s); };
    return _on.call(Deck, id, h);
  };

  /* ---------- storage helpers (sessionStorage, always try/catch) ---------- */
  function ld(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function sv(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- copy to clipboard: never says "Copied" on failure ---------- */
  function copyText(text, btn, label) {
    var lab = $('.kg-copy-l', btn), st = btn.parentNode.querySelector('.kg-copy-s'), prev = document.activeElement;
    lab.textContent = label; st.textContent = '';
    var say = function (w) { lab.textContent = w; st.textContent = w; };
    var fallback = function () {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove();
      if (prev && prev.focus) prev.focus();
      say(ok ? 'Copied' : 'Copy failed');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say('Copied'); }, fallback); else fallback();
  }
  function copyReset(s, label) { var l = $('.kg-copy-l', s), t = $('.kg-copy-s', s); if (l) l.textContent = label; if (t) t.textContent = ''; }

  /* ---------- names typed live (team), shared with the agree-today list ---------- */
  var NKEY = 'kg-names';
  function nLoad() { return ld(NKEY) || {}; }
  function nPaint() {
    var m = nLoad();
    $$('input[data-n]').forEach(function (i) {
      var v = m[i.getAttribute('data-n')] || '';
      if (document.activeElement !== i) i.value = v;
      i.classList.toggle('is-set', !!v);
    });
    var parts = [['lead', 'Project lead'], ['users', 'Key users'], ['acct', 'Accountant'], ['filer', 'Authorised filer']]
      .filter(function (x) { return m[x[0]]; }).map(function (x) { return x[1] + ': ' + m[x[0]]; });
    $$('.kg-qt em[data-v=names]').forEach(function (e) { e.textContent = parts.join(' · '); e.title = parts.join(' · '); });
    if (typeof raciHead === 'function') raciHead();
  }
  $$('input[data-n]').forEach(function (i) {
    i.addEventListener('input', function () { var m = nLoad(); m[i.getAttribute('data-n')] = i.value.trim(); sv(NKEY, m); nPaint(); });
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === 'Escape') i.blur(); });
  });

  /* ---------- 1 · cover: the plan as a hotel floor plan (walls draw room by room; each room opens its day) ---------- */
  function fpEl(s) { return $('#kgFp', s); }
  function fpDone(s) { fpEl(s).classList.add('fp-1', 'fp-2', 'fp-3'); }
  function fpReset(s) {
    var b = fpEl(s);
    b.classList.add('kg-reset'); b.classList.remove('fp-1', 'fp-2', 'fp-3'); void b.offsetWidth; b.classList.remove('kg-reset');
  }
  Deck.on('cover', {
    init: function (s) {
      $$('.kg-fp-rm[data-go]', s).forEach(function (c) {
        c.addEventListener('click', function (e) { e.stopPropagation(); c.blur(); Deck.goId(c.getAttribute('data-go'), +c.getAttribute('data-at') || 0); });
      });
      fpDone(s);
    },
    enter: function (ctx, s) {
      var b = fpEl(s);
      fpReset(s);
      if (Deck.reduce) { fpDone(s); return; }
      ctx.after(40, function () { b.classList.add('fp-1'); });
      ctx.after(800, function () { b.classList.add('fp-2'); });
      ctx.after(950, function () { b.classList.add('fp-3'); });
    },
    settle: function (s) { fpDone(s); }
  });

  /* ---------- 2 · what we heard: today vs with the plan ---------- */
  var heardUser = false;
  function mapPaint(s, mode) {
    $('.kg-canvas', s).setAttribute('data-mode', mode);
    $$('.kg-seg button', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === mode)); });
  }
  Deck.on('heard', {
    init: function (s) {
      $$('.kg-seg button', s).forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); heardUser = true; mapPaint(s, b.getAttribute('data-m')); }); });
      ['focusin', 'pointerenter'].forEach(function (ev) { $('.kg-seg', s).addEventListener(ev, function () { heardUser = true; }); });
      mapPaint(s, 'plan');
    },
    enter: function (ctx, s) {
      heardUser = false;
      if (Deck.reduce) { mapPaint(s, 'plan'); return; }
      mapPaint(s, 'today');
      ctx.after(2400, function () { if (!heardUser) mapPaint(s, 'plan'); });
    },
    settle: function (s) { mapPaint(s, 'plan'); }
  });

  /* ---------- 3 · charter: KPI tiles count up ---------- */
  Deck.on('charter', {
    enter: function (ctx, s) {
      var ns = $$('[data-n]', s);
      if (Deck.reduce) { ns.forEach(function (n) { n.textContent = n.getAttribute('data-n'); }); return; }
      ns.forEach(function (n) { n.textContent = '0'; });
      ctx.after(450, function () { ns.forEach(function (n) { ctx.count(n, +n.getAttribute('data-n'), { dur: 1100 }); }); });
    },
    settle: function (s) { $$('[data-n]', s).forEach(function (n) { n.textContent = n.getAttribute('data-n'); }); }
  });

  /* ---------- 4 · projection: 1 Dec to end of January, draggable date line ---------- */
  var PJL = 420, PJW = 940, PJDOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], PJMON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function px(d) { return d * 940 / 62; }
  function pxInv(x) { return Math.floor(x * 62 / 940); }
  function pdate(d) { var x = new Date(2026, 11, 1 + d); return PJDOW[x.getDay()] + ' ' + x.getDate() + ' ' + PJMON[x.getMonth()]; }
  var PJ = [
    { t: 'Discovery call', a: 0, b: 0, k: 'done', st: 'Done', det: 'Tue 1 Dec' },
    { t: 'Plan walkthrough and go', a: 16, b: 16, k: 'now', st: 'This week', det: 'Thu 17 Dec' },
    { t: 'Mobilise: documents and data in', a: 16, b: 17, k: 'now', st: 'This week', det: '17 to 18 Dec', ms: [{ e: 17, l: 'M0 · 18 Dec' }] },
    { t: '5 Days* BIR CAS Set-Up', a: 20, b: 28, k: 'set', st: 'Planned', det: '21 to 29 Dec', ms: [{ e: 28, l: 'M1 · 29 Dec' }] },
    { t: 'Documents and filing', a: 34, b: 37, k: 'doc', st: 'Planned', det: '4 to 7 Jan', ms: [{ e: 36, l: '' }, { e: 37, l: 'M2 · 6 Jan · M3 · 7 Jan' }] },
    { t: 'BIR review, then books live after the AC', a: 38, off: 4, w: 220, k: 'dash', st: "BIR's timing", det: 'from 7 Jan; the BIR sets its own review time, books go live after the Acknowledgement Certificate' },
    { t: 'Wave 2 entities and the Permit to Issue E-Invoice', a: 41, b: 61, k: 'dash', st: 'To agree', det: 'January, dates to agree' }
  ];
  var PJ_SET = [20, 21, 22, 27, 28], PJ_DOC = [34, 35, 36, 37], PJ_HOL = [7, 23, 24, 29, 30, 31];
  function pjText(d) {
    var x = new Date(2026, 11, 1 + d), w = x.getDay();
    if (d === 30) return 'Holiday · BIR EIS (E-Invoicing) Deadline';
    if (PJ_HOL.indexOf(d) > -1) return 'Holiday · no sessions';
    if (w === 0 || w === 6) return 'Weekend';
    var i = PJ_SET.indexOf(d); if (i > -1) return '5 Days* BIR CAS Set-Up, day ' + (i + 1) + (d === 28 ? ' · M1 Set-up signed off' : '');
    i = PJ_DOC.indexOf(d); if (i > -1) return 'Documents and filing, day ' + (i + 1) + (d === 36 ? ' · M2 Ready to file' : d === 37 ? ' · M3 Handover' : '');
    if (d === 0) return 'Discovery call · done';
    if (d === 16) return 'Plan walkthrough and go, mobilise · this week';
    if (d === 17) return 'Mobilise: documents and data in · M0 Ready to start';
    if (d < 16) return 'Plan and proposal';
    if (d < 41) return 'BIR review, then books live after the AC · the BIR sets its own time';
    return 'Wave 2 entities and the Permit to Issue E-Invoice · to agree';
  }
  (function pjBuild() {
    var s = document.getElementById('projection'); if (!s) return;
    var pj = $('.kg-pj', s), head = $('.kg-pj-head', s), rows = $('.kg-pj-rows', s), plot = $('.kg-pj-plot', s);
    var ticks = [[0, ''], [6, '7 Dec'], [13, '14 Dec'], [20, '21 Dec'], [27, '28 Dec'], [34, '4 Jan'], [41, '11 Jan'], [48, '18 Jan'], [55, '25 Jan']];
    ticks.forEach(function (t, i) {
      var h = el("div", "kg-pjh", '<b>' + t[1] + '</b>'); h.style.left = (px(t[0])) + 'px'; h.style.width = (px((ticks[i + 1] || [62])[0]) - px(t[0])) + 'px'; head.appendChild(h);
    });
    var today = el('i', 'kg-pj-today', '<span style="left:auto;right:6px">Today · 17 Dec</span>'); today.style.left = px(16.5) + 'px'; plot.insertBefore(today, plot.firstChild);
    var dead = el('i', 'kg-pj-dead', '<span>31 Dec · BIR EIS (E-Invoicing) Deadline</span>'); dead.style.left = px(30) + 'px'; plot.insertBefore(dead, plot.firstChild);
    PJ.forEach(function (r, i) {
      var row = el('div', 'kg-pr'), cl = r.k === 'done' ? 'is-done' : r.k === 'now' ? 'is-now' : r.k === 'dash' && r.st === 'To agree' ? 'is-agree' : r.k === 'dash' ? 'is-bir' : 'is-plan';
      row.appendChild(el('div', 'kg-pr-l', '<span>' + esc(r.t).replace(/(E-Invoice|e-invoicing|Set-Up)/g, '<span class="kg-nw">$1</span>') + '</span><em class="kg-st ' + cl + '">' + esc(r.st) + '</em>'));
      var l, w, open = r.w != null;
      if (open) { l = px(r.a) + r.off; w = r.w; } else { l = px(r.a) + 2; w = px(r.b + 1) - px(r.a) - 4; }
      var b = el('button', 'kg-pb kg-pb--' + r.k + (open ? ' kg-pb--open' : ''));
      b.type = 'button'; b.setAttribute('aria-label', r.t + ', ' + r.det + ', ' + r.st + '. Move the date line here');
      b.style.left = (PJL + l) + 'px'; b.style.width = w + 'px'; b.style.transitionDelay = ((r.k === 'dash' ? 300 : 0) + i * 60) + 'ms';
      b.setAttribute('data-r', i);
      row.appendChild(b);
      (r.ms || []).forEach(function (m, j) {
        var mx = PJL + px(m.e + 1) - 2;
        var d = el('i', 'kg-pm', '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2.6 21.4 12 12 21.4 2.6 12Z"/></svg>'); d.style.left = mx + 'px'; d.style.transitionDelay = (i * 80 + 380) + 'ms'; row.appendChild(d);
        if (!m.l) return;
        var lab = el('span', 'kg-pml' + (m.left ? ' is-left' : ''), esc(m.l)); lab.style.transitionDelay = (i * 80 + 440) + 'ms';
        if (m.left) lab.style.right = (1360 - (PJL + l) + 8) + 'px'; else lab.style.left = (mx + 16) + 'px';
        row.appendChild(lab);
      });
      rows.appendChild(row);
    });
  })();
  function pjSet(s, t, txt) {
    t = Math.max(0, Math.min(61, t));
    var di = Math.floor(t), x = (px(di) + px(di + 1)) / 2;
    var sc = $('.kg-pj-scrub', s);
    sc.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
    sc.setAttribute('aria-valuenow', di); sc.setAttribute('aria-valuetext', pdate(di));
    var rd = $('.kg-pj-read', s);
    $('b', rd).textContent = pdate(di); $('span', rd).textContent = txt || pjText(di);
  }
  var pjT = 37, pjUser = false;
  Deck.on('projection', {
    init: function (s) {
      var plot = $('.kg-pj-plot', s), sc = $('.kg-pj-scrub', s), drag = false, rd = $('.kg-pj-read', s);
      function dayAt(e) { var r = Deck.rect(plot), p = Deck.point(e); return Math.max(0, Math.min(61, pxInv((p.x - r.left) / Deck.scale))); }
      function took() { pjUser = true; rd.setAttribute('aria-live', 'polite'); }
      plot.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.kg-pb')) return; took(); drag = true; try { plot.setPointerCapture(e.pointerId); } catch (x) {} pjT = dayAt(e); pjSet(s, pjT); e.preventDefault(); });
      plot.addEventListener('pointermove', function (e) { if (drag) { pjT = dayAt(e); pjSet(s, pjT); } });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { plot.addEventListener(ev, function () { drag = false; }); });
      plot.addEventListener('click', function (e) { e.stopPropagation(); });
      sc.addEventListener('focus', took);
      sc.addEventListener('keydown', function (e) {
        var k = e.key, d = Math.floor(pjT);
        if (k === 'ArrowRight' || k === 'ArrowUp') d += 1; else if (k === 'ArrowLeft' || k === 'ArrowDown') d -= 1;
        else if (k === 'PageUp') d += 7; else if (k === 'PageDown') d -= 7; else if (k === 'Home') d = 0; else if (k === 'End') d = 61; else return;
        e.preventDefault(); e.stopPropagation(); took(); pjT = Math.max(0, Math.min(61, d)); pjSet(s, pjT);
      });
      $$('.kg-pb', s).forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation(); took(); b.blur();
          var r = PJ[+b.getAttribute('data-r')]; pjT = r.a; pjSet(s, pjT, r.t + ' · ' + r.det + ' · ' + r.st);
        });
      });
      pjSet(s, 37);
    },
    enter: function (ctx, s) {
      var pj = $('.kg-pj', s), rd = $('.kg-pj-read', s);
      pj.classList.remove('is-drawn'); pjT = 0; pjUser = false; pjSet(s, 0); rd.setAttribute('aria-live', 'off');
      if (Deck.reduce) { pj.classList.add('is-drawn'); pjT = 37; pjSet(s, 37); rd.setAttribute('aria-live', 'polite'); return; }
      ctx.after(450, function () { pj.classList.add('is-drawn'); });
      ctx.after(1700, function () {
        if (pjUser) return;
        ctx.tween(2400, function (p) { if (pjUser) return; pjT = 37 * p; pjSet(s, pjT); }, 'io');
        ctx.after(2500, function () { if (!pjUser) { pjT = 37; pjSet(s, 37); } rd.setAttribute('aria-live', 'polite'); });
      });
    },
    settle: function (s) { $('.kg-pj', s).classList.add('is-drawn'); pjT = 37; pjSet(s, 37); }
  });

  /* ---------- 3 · the plan: gantt with a draggable date line ---------- */
  var PLOT = 930, LBL = 430;
  var CAL = [
    { dow: 'Mon', d: 21 }, { dow: 'Tue', d: 22 }, { dow: 'Wed', d: 23 }, { dow: 'Thu', d: 24, hol: 1 }, { dow: 'Fri', d: 25, hol: 1 }, { dow: 'Sat', d: 26, we: 1 }, { dow: 'Sun', d: 27, we: 1 },
    { dow: 'Mon', d: 28 }, { dow: 'Tue', d: 29 }, { dow: 'Wed', d: 30, hol: 1 }, { dow: 'Thu', d: 31, hol: 1 }, { dow: 'Fri', d: 1, m: 'Jan', hol: 1 }, { dow: 'Sat', d: 2, m: 'Jan', we: 1 }, { dow: 'Sun', d: 3, m: 'Jan', we: 1 },
    { dow: 'Mon', d: 4, m: 'Jan', lab: '4 Jan' }, { dow: 'Tue', d: 5, m: 'Jan' }, { dow: 'Wed', d: 6, m: 'Jan' }, { dow: 'Thu', d: 7, m: 'Jan' }
  ];
  var GN = CAL.length, GL = GN - 1;
  var CL = [], CW = [], CC = [];
  (function () {
    var u = 0; CAL.forEach(function (c) { u += c.we ? .45 : c.hol ? .6 : 1; });
    var w = PLOT / u, x = 0;
    CAL.forEach(function (c) { var cw = c.we ? w * .45 : c.hol ? w * .6 : w; CL.push(x); CW.push(cw); CC.push(x + cw / 2); x += cw; });
  })();
  var ROWS = [
    { t: 'Design workshop', k: 'set', a: 0, b: 0 },
    { t: 'Odoo set-up, users, invoice layout', k: 'set', a: 1, b: 1 },
    { t: 'Data, balances, POS sales file', k: 'set', a: 2, b: 2 },
    { t: 'BIR books, reports, Sun journal', k: 'set', a: 7, b: 7 },
    { t: 'User tests and sign-off', k: 'set', a: 8, b: 8, m: 'M1', ml: 'Set-up signed off', left: 1 },
    { t: 'CAS document pack', k: 'doc', a: 14, b: 15 },
    { t: 'Training and user guide', k: 'doc', a: 15, b: 15 },
    { t: 'CAS application filed (you file, we prepare)', k: 'doc', a: 16, b: 16, m: 'M2', ml: 'Ready to file', left: 1 },
    { t: 'Handover and next-wave plan', k: 'doc', a: 17, b: 17, m: 'M3', ml: 'Handover', left: 1 }
  ];
  function fmt(i) { var c = CAL[i]; return c.dow + ' ' + c.d + ' ' + (c.m || 'Dec'); }
  (function gBuild() {
    var s = document.getElementById('plan'); if (!s) return;
    var gc = $('.kg-gc', s), head = $('.kg-gc-head', s), rows = $('.kg-gc-rows', s);
    var grid = el('div', 'kg-gc-grid'); grid.setAttribute('aria-hidden', 'true');
    CAL.forEach(function (c, i) {
      var h = el('div', 'kg-hc' + (c.we ? ' is-we' : c.hol ? ' is-hol' : ''), '<span>' + c.dow + '</span><b>' + (c.lab || c.d) + '</b>');
      h.style.left = CL[i] + 'px'; h.style.width = CW[i] + 'px'; head.appendChild(h);
    });
    [[3, 4], [9, 11]].forEach(function (g) {
      var hol = el('div', 'kg-gc-hol', '<span>Holiday</span>'); hol.setAttribute('aria-hidden', 'true');
      hol.style.left = (LBL + CL[g[0]]) + 'px'; hol.style.width = (CL[g[1]] + CW[g[1]] - CL[g[0]]) + 'px';
      gc.insertBefore(hol, rows);
    });
    ROWS.forEach(function (r, i) {
      var row = el('div', 'kg-gr kg-' + r.k);
      var when = r.a === r.b ? fmt(r.a) : fmt(r.a) + ' to ' + fmt(r.b);
      row.appendChild(el('div', 'kg-gr-l', '<i></i>' + esc(r.t) + '<span class="sr-only"> ' + esc(when) + (r.m ? '; milestone ' + r.m + ' ' + esc(r.ml) : '') + '</span>'));
      var bl = LBL + CL[r.a] + 3, br = LBL + CL[r.b] + CW[r.b] - 3;
      var b = el('i', 'kg-bar'); b.style.left = bl + 'px'; b.style.width = (br - bl) + 'px'; b.style.transitionDelay = (i * 55) + 'ms'; row.appendChild(b);
      if (r.m) {
        var m = el('i', 'kg-ms', '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 2.6 21.4 12 12 21.4 2.6 12Z"/></svg>'); m.style.left = br + 'px'; m.style.transitionDelay = (i * 55 + 320) + 'ms'; row.appendChild(m);
        var ml = el('span', 'kg-ml' + (r.left ? ' is-left' : ''), '<b>' + r.m + '</b>' + esc(r.ml));
        if (r.left) ml.style.right = (1360 - bl + 10) + 'px'; else ml.style.left = (br + 20) + 'px';
        ml.style.transitionDelay = (i * 55 + 400) + 'ms'; row.appendChild(ml);
      }
      rows.appendChild(row);
    });
  })();
  function gcSet(s, t) {
    t = Math.max(0, Math.min(GL, t));
    var lo = Math.floor(t), hi = Math.min(GL, lo + 1), x = CC[lo] + (CC[hi] - CC[lo]) * (t - lo), di = Math.round(t);
    var sc = $('.kg-gc-scrub', s);
    sc.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
    sc.setAttribute('aria-valuenow', di); sc.setAttribute('aria-valuetext', fmt(di));
    $('.kg-read-d b', s).textContent = fmt(di);
    var c = CAL[di], on = [];
    ROWS.forEach(function (r) {
      if (di >= r.a && di <= r.b) on.push('<i class="k-' + r.k + '">' + esc(r.t.replace(' (you file, we prepare)', '')) + '</i>');
      if (r.m && r.b === di) on.push('<i class="k-ms">' + r.m + ' ' + esc(r.ml) + '</i>');
    });
    $('.kg-read-on', s).innerHTML = on.length ? on.join('') : '<i class="k-none">' + (c.hol ? 'Holiday' : c.we ? 'Weekend' : 'Nothing planned') + '</i>';
  }
  var gcT = GL, gcUser = false;
  Deck.on('plan', {
    init: function (s) {
      var plot = $('.kg-gc-plot', s), sc = $('.kg-gc-scrub', s), drag = false, rd = $('.kg-read', s);
      function dayAt(e) {
        var r = Deck.rect(plot), p = Deck.point(e), x = (p.x - r.left) / Deck.scale, k = 0;
        for (var i = 0; i < GN; i++) { if (x >= CL[i]) k = i; }
        return k;
      }
      function took() { gcUser = true; rd.setAttribute('aria-live', 'polite'); }
      plot.addEventListener('pointerdown', function (e) { took(); drag = true; try { plot.setPointerCapture(e.pointerId); } catch (x) {} gcT = dayAt(e); gcSet(s, gcT); e.preventDefault(); });
      plot.addEventListener('pointermove', function (e) { if (drag) { gcT = dayAt(e); gcSet(s, gcT); } });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { plot.addEventListener(ev, function () { drag = false; }); });
      plot.addEventListener('click', function (e) { e.stopPropagation(); });
      sc.addEventListener('focus', took);
      sc.addEventListener('keydown', function (e) {
        var k = e.key, d = Math.round(gcT);
        if (k === 'ArrowRight' || k === 'ArrowUp') d += 1; else if (k === 'ArrowLeft' || k === 'ArrowDown') d -= 1;
        else if (k === 'PageUp') d += 5; else if (k === 'PageDown') d -= 5; else if (k === 'Home') d = 0; else if (k === 'End') d = GL; else return;
        e.preventDefault(); e.stopPropagation(); took(); gcT = Math.max(0, Math.min(GL, d)); gcSet(s, gcT);
      });
      gcSet(s, GL);
    },
    enter: function (ctx, s) {
      var gc = $('.kg-gc', s), rd = $('.kg-read', s);
      gc.classList.remove('is-drawn'); gcT = 0; gcUser = false; gcSet(s, 0);
      rd.setAttribute('aria-live', 'off');
      if (Deck.reduce) { gc.classList.add('is-drawn'); gcT = GL; gcSet(s, GL); rd.setAttribute('aria-live', 'polite'); return; }
      ctx.after(450, function () { gc.classList.add('is-drawn'); });
      ctx.after(900, function () {
        if (gcUser) return;
        ctx.tween(2800, function (p) { if (gcUser) return; gcT = GL * p; gcSet(s, gcT); }, 'io');
        ctx.after(2900, function () { if (!gcUser) { gcT = GL; gcSet(s, GL); } rd.setAttribute('aria-live', 'polite'); });
      });
    },
    settle: function (s) { $('.kg-gc', s).classList.add('is-drawn'); gcT = GL; gcSet(s, GL); }
  });

  /* ---------- 4 + 5 · the weeks: day tabs on steps, panels push in the direction of travel ---------- */
  function wkPaint(s, k, anim) {
    var days = $$('.kg-day', s), tabs = $$('.kg-tab', s), cur = s._kgCur;
    var dir = (cur == null || k >= cur) ? 1 : -1;
    anim = anim && !Deck.reduce && cur != null && cur !== k;
    tabs.forEach(function (t, i) { t.setAttribute('aria-current', i === k ? 'step' : 'false'); });
    if (!anim) {
      days.forEach(function (d) { d.classList.add('no-t'); d.classList.toggle('is-on', +d.getAttribute('data-d') === k); d.style.setProperty('--x', '0px'); });
      void s.offsetWidth;
      days.forEach(function (d) { d.classList.remove('no-t'); });
    } else {
      days.forEach(function (d, i) {
        if (i === k) {
          d.classList.add('no-t'); d.style.setProperty('--x', (dir * 70) + 'px'); void d.offsetWidth; d.classList.remove('no-t'); d.classList.add('is-on');
        } else {
          if (d.classList.contains('is-on')) d.style.setProperty('--x', (-dir * 70) + 'px');
          d.classList.remove('is-on');
        }
      });
    }
    s._kgCur = k;
  }
  function weekHooks(id, last) {
    Deck.on(id, {
      init: function (s) {
        $$('.kg-tab', s).forEach(function (t) { t.addEventListener('click', function (e) { e.stopPropagation(); Deck.go(Deck.index, +t.getAttribute('data-d')); }); });
        wkPaint(s, 0, false);
      },
      step: function (n, ctx, s, first) { wkPaint(s, n, !first); },
      settle: function (s) { wkPaint(s, last, false); }
    });
  }
  weekHooks('week1', 4);
  weekHooks('week2', 3);

  /* ---------- 8 · milestones: step n signs gates 0..n ---------- */
  function gatePaint(s, k) {
    $$('.kg-gate', s).forEach(function (g, i) {
      g.classList.toggle('is-signed', i <= k);
      g.classList.toggle('is-cur', i === k);
      g.setAttribute('aria-pressed', String(i <= k));
    });
    var colW = (1360 - 3 * 20) / 4, x = Math.min(k, 3) * (colW + 20) + colW / 2;
    var tr = $('.kg-track', s); if (tr) { tr.style.setProperty('--kg-s', (x / 1360).toFixed(4)); tr.style.setProperty('--kg-x', x.toFixed(1) + 'px'); }
  }
  Deck.on('milestones', {
    init: function (s) {
      $$('.kg-gate', s).forEach(function (g, i) { g.addEventListener('click', function () { Deck.go(Deck.index, i); }); });
      gatePaint(s, 0);
    },
    step: function (n, ctx, s) { gatePaint(s, n); },
    settle: function (s) { gatePaint(s, 3); }
  });

  /* ---------- 6 · the CAS pack: filter + auto tour ---------- */
  var packUser = false;
  function packFilter(s, f) {
    $('.kg-docs', s).setAttribute('data-f', f);
    $$('.kg-fseg button', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === f)); });
  }
  function packTour(s, k) { $$('.kg-di', s).forEach(function (d, i) { d.classList.toggle('is-tour', i === k); }); }
  Deck.on('pack', {
    init: function (s) {
      $$('.kg-fseg button', s).forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); packUser = true; packTour(s, -1); packFilter(s, b.getAttribute('data-f')); }); });
      $$('.kg-di', s).forEach(function (d, i) {
        d.setAttribute('data-i', ''); d.setAttribute('tabindex', '0'); d.setAttribute('role', 'button');
        function pick(e) { e.stopPropagation(); packUser = true; packTour(s, i); }
        d.addEventListener('click', pick);
        d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
      });
      ['focusin', 'pointerenter'].forEach(function (ev) { $('.kg-fseg', s).addEventListener(ev, function () { packUser = true; packTour(s, -1); }); });
      packFilter(s, 'all');
    },
    enter: function (ctx, s) {
      packUser = false; packFilter(s, 'all'); packTour(s, -1);
      if (Deck.reduce) return;
      var k = 0;
      ctx.after(1500, function () {
        if (packUser) return; packTour(s, 0);
        ctx.every(2000, function () { if (packUser) return; k = (k + 1) % 8; packTour(s, k); });
      });
    },
    settle: function (s) { packFilter(s, 'all'); packTour(s, -1); }
  });

  /* ---------- 10 · RACI ---------- */
  var RC = [
    { b: 'Neil Matan', s: 'BIR Compliance Expert' }, { b: 'TechNext consultant', s: 'Set-up and training' }, { b: 'Jeric Bulayungan', s: 'Business Development' },
    { b: 'Project lead', k: 'lead', at: 1 }, { b: 'Key users', k: 'users', at: 1 }, { b: 'Accountant', k: 'acct', at: 1 }, { b: 'Authorised filer', k: 'filer', at: 1 }
  ];
  var RR = [
    ['Design workshop', 'A R I C C C –'], ['Odoo set-up', 'A R – I I – –'], ['Data and the POS sales file', 'A R – C C C –'], ['BIR books and reports', 'A R – I I C –'],
    ['User tests and sign-off', 'C C – A R I –'], ['CAS document pack', 'A R – C – C I'], ['Training and user guide', 'A R – I C I –'], ['File the CAS application', 'C I – A – C R'],
    ['Handover', 'R C I A I I I'], ['Follow-up until the AC', 'C – I A – C R']
  ];
  var RX = { f: '', col: -1, row: -1 };
  (function rBuild() {
    var t = $('.kg-raci'); if (!t) return;
    t.style.setProperty('--ak-d', '260ms'); t.style.setProperty('--ak-g', '22ms');
    var h = el('div', 'kg-rr kg-rh'); h.setAttribute('role', 'row');
    var h0 = el('div', 'kg-rh-0', 'Activity'); h0.setAttribute('role', 'columnheader'); h.appendChild(h0);
    RC.forEach(function (c, i) {
      var w = el('div', c.at ? 'is-kg' : ''); w.setAttribute('role', 'columnheader'); w.setAttribute('data-col', i);
      var b = el('button', null, '<b data-h="' + i + '">' + esc(c.b) + '</b><small>' + esc(c.s || 'Koko') + '</small>');
      b.type = 'button'; b.setAttribute('data-c', i); b.setAttribute('aria-pressed', 'false');
      w.appendChild(b); h.appendChild(w); w.classList.add('kg-x'); w.setAttribute('data-ax', 'drop'); w.style.setProperty('--i', i);
    });
    t.appendChild(h);
    RR.forEach(function (r, ri) {
      var row = el('div', 'kg-rr'); row.setAttribute('role', 'row'); row.setAttribute('data-row', ri);
      var dw = el('div', 'kg-rdw'); dw.setAttribute('role', 'rowheader');
      var d = el('button', 'kg-rd', '<em>' + (ri + 1) + '</em>' + esc(r[0])); d.type = 'button'; d.setAttribute('aria-pressed', 'false');
      dw.appendChild(d); row.appendChild(dw); dw.classList.add('kg-x'); dw.setAttribute('data-ax', 'left'); dw.style.setProperty('--i', ri);
      r[1].split(' ').forEach(function (l, ci) {
        var cell = el('span', null, '<i class="kg-rc' + (l === '–' ? ' is-dash' : '') + '" data-l="' + l + '">' + l + '</i>');
        cell.setAttribute('role', 'cell'); cell.setAttribute('data-col', ci);
        cell.setAttribute('aria-label', RC[ci].b + ': ' + ({ R: 'Responsible', A: 'Accountable', C: 'Consulted', I: 'Informed' }[l] || 'none'));
        cell.classList.add('kg-x'); cell.setAttribute('data-ax', 'drop'); cell.style.setProperty('--i', ri + ci);
        row.appendChild(cell);
      });
      t.appendChild(row);
    });
  })();
  function raciHead() {
    var m = nLoad();
    RC.forEach(function (c, i) {
      var b = $('.kg-raci [data-h="' + i + '"]'); if (!b) return;
      var nm = c.k && m[c.k];
      b.textContent = nm || c.b;
      b.nextSibling.textContent = nm ? c.b : (c.s || 'Koko');
    });
  }
  function rPaint(s) {
    var t = $('.kg-raci', s);
    t.classList.toggle('is-f', !!RX.f);
    $$('.kg-rc', t).forEach(function (c) { c.classList.toggle('is-hit', !!RX.f && c.getAttribute('data-l') === RX.f); });
    $$('[data-col]', t).forEach(function (c) { c.classList.toggle('is-col', +c.getAttribute('data-col') === RX.col); });
    $$('.kg-rh button', t).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-c') === RX.col)); });
    $$('.kg-rr[data-row]', t).forEach(function (r) { var on = +r.getAttribute('data-row') === RX.row; r.classList.toggle('is-row', on); $('.kg-rd', r).setAttribute('aria-pressed', String(on)); });
    $$('.kg-raci-f button', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === RX.f)); });
  }
  Deck.on('raci', {
    init: function (s) {
      $$('.kg-raci-f button', s).forEach(function (b) { b.addEventListener('click', function () { var f = b.getAttribute('data-f'); RX.f = RX.f === f ? '' : f; rPaint(s); }); });
      $$('.kg-rh button', s).forEach(function (b) { b.addEventListener('click', function () { var c = +b.getAttribute('data-c'); RX.col = RX.col === c ? -1 : c; rPaint(s); }); });
      $$('.kg-rd', s).forEach(function (b) { b.addEventListener('click', function () { var r = +b.parentNode.parentNode.getAttribute('data-row'); RX.row = RX.row === r ? -1 : r; rPaint(s); }); });
      raciHead(); rPaint(s);
    },
    enter: function (ctx, s) {
      raciHead();
      if (Deck.reduce || RX.f || RX.col > -1 || RX.row > -1) return;
      ctx.after(1100, function () { if (RX.f || RX.col > -1 || RX.row > -1) return; RX.f = 'A'; rPaint(s); });
    },
    settle: function (s) { RX = { f: '', col: -1, row: -1 }; raciHead(); rPaint(s); }
  });

  /* ---------- 11 · risks ---------- */
  var rkUser = false;
  function rkPick(s, k) {
    var bs = $$('.kg-rkb', s), b = bs[k], p = $('.kg-rp', s);
    bs.forEach(function (x, i) { x.setAttribute('aria-pressed', String(i === k)); });
    $('.kg-rp-t', p).innerHTML = $('b', b).innerHTML;
    $('.kg-rp-a', p).innerHTML = $('.kg-rkt > span', b).innerHTML;
    $('.kg-rp-o', p).textContent = $('.kg-rko', b).textContent;
    p.classList.remove('is-swap'); if (!Deck.reduce) { void p.offsetWidth; p.classList.add('is-swap'); }
  }
  Deck.on('risks', {
    init: function (s) {
      $$('.kg-rkb', s).forEach(function (b, i) { b.addEventListener('click', function (e) { e.stopPropagation(); rkUser = true; $('.kg-rp', s).setAttribute('aria-live', 'polite'); rkPick(s, i); }); });
      ['focusin', 'pointerenter'].forEach(function (ev) { $('.kg-rk', s).addEventListener(ev, function () { rkUser = true; }); });
      rkPick(s, 0);
    },
    enter: function (ctx, s) {
      rkUser = false; rkPick(s, 0); $('.kg-rp', s).setAttribute('aria-live', 'off');
      if (Deck.reduce) return;
      var k = 0;
      ctx.after(1500, function () { if (rkUser) return; ctx.every(2400, function () { if (rkUser) return; k = (k + 1) % 6; rkPick(s, k); }); });
    },
    settle: function (s) { rkPick(s, 0); }
  });

  /* ---------- 12 · ready: ticks land one by one, the meter fills ---------- */
  function rdPaint(s, n) {
    $$('.kg-rdi', s).forEach(function (li, i) { li.classList.toggle('is-ok', i < n); });
    $('.kg-meter-n', s).textContent = n;
    $('.kg-meter-t i', s).style.setProperty('--m', (n / 6).toFixed(3));
  }
  Deck.on('ready', {
    init: function (s) {
      $('.kg-wait', s).addEventListener('click', function (e) { e.stopPropagation(); Deck.goId('needs'); });
      rdPaint(s, 6);
    },
    enter: function (ctx, s) {
      if (Deck.reduce) { rdPaint(s, 6); return; }
      rdPaint(s, 0); var n = 0;
      ctx.after(600, function () { ctx.every(260, function () { if (n >= 6) return; n++; rdPaint(s, n); }); });
    },
    settle: function (s) { rdPaint(s, 6); }
  });

  /* ---------- 7 · what we need: tick list ---------- */
  var NEEDKEY = 'kg-needs', NEEDS = [
    'Confirm the first entity (we suggest KKC, Cebu City)', 'Name your project lead and two key users', 'Name your accountant and authorised filer',
    'TIN, RDO and registered address of the entity', 'Sun Systems chart of accounts', 'Opening balances (trial balance)',
    "One day's Symphony POS sales export", 'Customer, vendor and product lists'
  ];
    function needLoad() { var m = ld(NEEDKEY); return Array.isArray(m) && m.length === 8 ? m : [0, 0, 0, 0, 0, 0, 0, 0]; }
  function needPaint(s) {
    var m = needLoad(), n = 0;
    $$('.kg-nl button', s).forEach(function (b, i) {
      b.setAttribute('aria-pressed', String(!!m[i]));
      $('.kg-ns', b).textContent = m[i] ? 'Sent' : '';
      if (m[i]) n++;
    });
    $('.kg-cnt b', s).textContent = n;
  }
  Deck.on('needs', {
    init: function (s) {
      $$('.kg-nl button', s).forEach(function (b, i) { b.addEventListener('click', function () { var m = needLoad(); m[i] = m[i] ? 0 : 1; sv(NEEDKEY, m); needPaint(s); }); });
      var copy = $('.kg-copy', s);
      copy.addEventListener('click', function () {
        var m = needLoad(), open = NEEDS.filter(function (t, i) { return !m[i]; });
        var lines = ['Koko Global Hospitality · what we need by Friday 18 December', ''];
        if (open.length) { lines.push('Still to send:'); open.forEach(function (t) { lines.push('- ' + t); }); } else lines.push('All eight sent.');
        copyText(lines.join('\n'), copy, 'Copy the list');
      });
      needPaint(s);
    },
    enter: function (ctx, s) { copyReset(s, 'Copy the list'); needPaint(s); },
    leave: function (s) { copyReset(s, 'Copy the list'); },
    settle: function (s) { needPaint(s); }
  });

  /* ---------- 9 · team: names typed live ---------- */
  Deck.on('team', {
    init: function () { nPaint(); },
    enter: function () { nPaint(); },
    settle: function () { nPaint(); }
  });

  /* ---------- 10 · agree today ---------- */
  var QKEY = 'kg-agree', QS = [
    'Approve the project plan and the Monday 21 December start', 'Name the project lead, key users, accountant and authorised filer',
    'Documents and data to TechNext by Friday 18 December', 'Book the design workshop for Monday 21 December'
  ], QK = ['entity', 'names', 'docs', 'ws'];
  function qLoad() { return ld(QKEY) || {}; }
  function qPaint(s) {
    var m = qLoad(), a = 0, f = 0;
    $$('.kg-q button', s).forEach(function (b) {
      var v = m[b.getAttribute('data-q')] || '';
      b.setAttribute('data-s', v);
      $('.kg-qs', b).textContent = v === 'a' ? 'Agreed' : v === 'f' ? 'Follow up' : '';
      b.setAttribute('aria-label', $('.kg-qt', b).firstChild.textContent.trim() + '. ' + (v === 'a' ? 'Agreed. Press to mark follow up.' : v === 'f' ? 'Follow up. Press to clear.' : 'Open. Press to mark agreed.'));
      if (v === 'a') a++; if (v === 'f') f++;
    });
    $('[data-c=a]', s).textContent = a; $('[data-c=f]', s).textContent = f;
    nPaint();
  }
  Deck.on('agree', {
    init: function (s) {
      $$('.kg-q button', s).forEach(function (b) {
        b.addEventListener('click', function () {
          var m = qLoad(), k = b.getAttribute('data-q'), v = m[k] || '';
          m[k] = v === '' ? 'a' : v === 'a' ? 'f' : ''; sv(QKEY, m); qPaint(s);
        });
      });
      var copy = $('.kg-copy', s);
      copy.addEventListener('click', function () {
        var m = qLoad(), n = nLoad();
        var lines = ['Koko Global Hospitality · BIR CAS plan, 21 December 2026 to 7 January 2027', ''];
        var named = [['Project lead', n.lead], ['Key users', n.users], ['Accountant', n.acct], ['Authorised filer', n.filer]].filter(function (x) { return x[1]; });
        if (named.length) { lines.push('Names:'); named.forEach(function (x) { lines.push('- ' + x[0] + ': ' + x[1]); }); lines.push(''); }
        var open = QK.filter(function (k) { return m[k] !== 'a'; });
        lines.push(open.length ? 'Open points:' : 'All four points agreed.');
        open.forEach(function (k) { lines.push('- ' + QS[QK.indexOf(k)] + (m[k] === 'f' ? ' (follow up)' : '')); });
        lines.push('', 'TechNext: sends the proposal for your review.');
        copyText(lines.join('\n'), copy, 'Copy for the minutes');
      });
      qPaint(s);
    },
    enter: function (ctx, s) { copyReset(s, 'Copy for the minutes'); qPaint(s); },
    leave: function (s) { copyReset(s, 'Copy for the minutes'); },
    settle: function (s) { qPaint(s); }
  });

  nPaint();
})();

/* HST Medical · Project kickoff (prefix ak-, cloned from bof-ph-kickoff). Client deck, 7 slides, 17 Dec 2026.
   Source: RJ's "TechNext-HST-Medical-Project-Kickoff.pptx" (kickoff Tue 15 Dec 2026).
   cover + close: the flight path (plane flies kickoff -> Phase 1 complete); scope: out-of-scope -> CR path;
   rounds: 5 design instances (steps); weeks: Mon-Fri calendar, click a day / a key colour; team: HST names typed live
   (sessionStorage), shown on the cover sign line and the agree-today list; agree: tick list + copy for the minutes.
   Every animated slide has a settle hook (print, overview). */
(function () {
  'use strict';
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- motion layer: cascades ([data-cas] children land on a wave) and faster headline words ---------- */
  $$('[data-cas]').forEach(function (c) {
    var ax = c.getAttribute('data-cas');
    c.style.setProperty('--ak-d', (c.getAttribute('data-cd') || 220) + 'ms');
    c.style.setProperty('--ak-g', (c.getAttribute('data-cg') || 40) + 'ms');
    Array.prototype.forEach.call(c.children, function (k, i) { k.classList.add('ak-x'); if (ax !== 'up') k.setAttribute('data-ax', ax); k.style.setProperty('--i', i); });
  });
  $$('.mx-words').forEach(function (h) {
    var g = /h-xl/.test(h.className) ? 80 : 55, n = h.querySelectorAll('.mx-wi').length, d = parseFloat(h.style.getPropertyValue('--d')) || 0;
    h.style.setProperty('--wg', g + 'ms');
    $$('.hl', h).forEach(function (hl) { hl.style.setProperty('--hd', Math.round(d * .85 + n * g + 180) + 'ms'); });
  });

  /* ---------- HST names typed live (team), shown on the cover sign line and the agree list ---------- */
  var NKEY = 'ak-hst-names';
  function nLoad() { try { return JSON.parse(sessionStorage.getItem(NKEY) || '{}'); } catch (e) { return {}; } }
  function nSave(m) { try { sessionStorage.setItem(NKEY, JSON.stringify(m)); } catch (e) {} }
  function nPaint() {
    var m = nLoad();
    $$('input[data-n]').forEach(function (i) {
      var v = m[i.getAttribute('data-n')] || '';
      if (document.activeElement !== i) i.value = v;
      i.classList.toggle('is-set', !!v);
    });
    $$('[data-sp]').forEach(function (b) { b.textContent = m.sponsor || ''; });
    var vals = {
      owner: [m.approver && 'Approver: ' + m.approver, m.pm && 'Feedback owner: ' + m.pm].filter(Boolean).join(' · '),
      access: m.admin ? 'Website admin: ' + m.admin : ''
    };
    $$('.ak-q em[data-v]').forEach(function (e) { e.textContent = vals[e.getAttribute('data-v')] || ''; });
  }
  $$('input[data-n]').forEach(function (i) {
    i.addEventListener('input', function () { var m = nLoad(); m[i.getAttribute('data-n')] = i.value.trim(); nSave(m); nPaint(); });
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === 'Escape') i.blur(); });
  });

  /* ---------- 1 + 7 · flight path (seven dates, evenly spaced for reading: the last three are a day apart) ---------- */
  var WPS = [
    { date: '15 Dec', name: 'Kickoff · Instance 1', side: 1, go: ['rounds', 0] },
    { date: '18 Dec', name: 'Instance 2', side: -1, go: ['rounds', 1] },
    { date: '22 Dec', name: 'Instance 3', side: 1, go: ['rounds', 2] },
    { date: '28 Dec', name: 'Instance 4', side: -1, go: ['rounds', 3] },
    { date: '04 Jan', name: 'Instance 5 · final design', side: 1, go: ['rounds', 4] },
    { date: '05 Jan', name: 'Green light', side: -1, go: ['weeks', 0] },
    { date: '06 Jan', name: 'Phase 1 complete', side: 1, go: ['weeks', 0] }
  ];
  WPS.forEach(function (w, i) { w.t = i / (WPS.length - 1); });
  var LAND = 1;
  function fp(t) { return { x: 40 + 1250 * t, y: 205 - 150 * Math.pow(t, 1.6) }; }
  function fpAng(t) { var a = fp(Math.max(0, t - 0.01)), b = fp(Math.min(1, t + 0.01)); return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; }
  function pathD(t1) {
    var d = '', n = Math.max(2, Math.round(80 * t1));
    for (var i = 0; i <= n; i++) { var p = fp(t1 * i / n); d += (i ? ' L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }
    return d;
  }
  var FN = 120, FPTS = [], FCUM = [0];
  (function () { for (var i = 0; i <= FN; i++) FPTS.push(fp(i / FN)); for (var j = 1; j <= FN; j++) FCUM.push(FCUM[j - 1] + Math.hypot(FPTS[j].x - FPTS[j - 1].x, FPTS[j].y - FPTS[j - 1].y)); })();
  var FLEN = FCUM[FN];
  function lenAt(t) { var f = Math.max(0, Math.min(1, t)) * FN, i = Math.floor(f); return i >= FN ? FLEN : FCUM[i] + (FCUM[i + 1] - FCUM[i]) * (f - i); }
  function flyBuild(s) {
    var fly = $('.ak-fly', s); if (!fly) return;
    var d = pathD(1);
    $('.ak-fly-ghost', fly).setAttribute('d', d);
    var line = $('.ak-fly-line', fly);
    line.setAttribute('d', d); line.style.strokeDasharray = FLEN.toFixed(1) + ' ' + (FLEN + 10).toFixed(1);
    var dots = $('.ak-fly-dots', fly), labs = $('.ak-fly-labels', fly);
    WPS.forEach(function (w, i) {
      var p = fp(w.t);
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 9);
      if (i >= 5) c.setAttribute('class', 'ak-goal');
      dots.appendChild(c);
      var l = el('button', 'ak-wl' + (i >= 5 ? ' ak-wl--goal' : ''), '<b>' + w.date + '</b><small>' + w.name + '</small>');
      l.type = 'button'; l.setAttribute('aria-label', w.date + ': ' + w.name + ', open');
      l.style.left = p.x + 'px';
      l.style.top = (w.side > 0 ? p.y + 14 : p.y - 72) + 'px';
      if (w.t === 1) l.style.marginLeft = '-150px';
      l.addEventListener('click', function (e) { e.stopPropagation(); l.blur(); Deck.goId(w.go[0], w.go[1]); });
      labs.appendChild(l);
    });
  }
  function flyPaint(s, t) {
    var fly = $('.ak-fly', s); if (!fly) return;
    $('.ak-fly-line', fly).style.strokeDashoffset = (FLEN - lenAt(Math.max(0.002, t))).toFixed(1);
    var p = fp(t);
    $('.ak-fly-plane', fly).setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + fpAng(t).toFixed(1) + ') scale(1.5)');
    var dots = $$('.ak-fly-dots circle', fly), labs = $$('.ak-wl', fly);
    WPS.forEach(function (w, i) { var on = w.t <= t + 0.001; dots[i].classList.toggle('is-on', on); labs[i].classList.toggle('is-on', on); });
  }
  function flyHooks(id, from) {
    var cur = null;
    function fly(ctx, s, wait) {
      flyPaint(s, from);
      if (Deck.reduce) { flyPaint(s, LAND); return; }
      var tok = {}; s._akTok = tok;
      ctx.after(wait, function () {
        ctx.tween(from > 0 ? 1300 : 1900, function (p) { if (s._akTok === tok) flyPaint(s, from + (LAND - from) * p); }, 'softInOut');
      });
    }
    Deck.on(id, {
      init: function (s) {
        flyBuild(s); flyPaint(s, from);
        var r = $('.ak-replay', s);
        if (r) r.addEventListener('click', function (e) { e.stopPropagation(); if (cur) fly(cur, s, 60); });
      },
      enter: function (ctx, s) { cur = ctx; fly(ctx, s, from > 0 ? 450 : 520); },
      leave: function () { cur = null; },
      settle: function (s) { flyPaint(s, LAND); }
    });
  }
  /* ---------- 1 · cover: stamp the kickoff (step 1), the plane peels off and flies the route ---------- */
  var cvCtx = null;
  function cvReset(s) {
    var d = $('.ak-doc', s); d.classList.remove('is-stamped', 'is-flown'); d.setAttribute('aria-label', 'Stamp the kickoff');
    s.classList.remove('ak-flying', 'ak-done'); s._akTok = null; flyPaint(s, 0);
    if (s._akPeel) { s._akPeel.cancel(); s._akPeel = null; }
  }
  function cvDone(s) {
    var d = $('.ak-doc', s); d.classList.add('is-stamped', 'is-flown'); d.setAttribute('aria-label', 'Stamp the kickoff again');
    s.classList.add('ak-flying', 'ak-done'); s._akTok = null; flyPaint(s, LAND);
  }
  function cvStamp(ctx, s) {
    cvReset(s);
    if (Deck.reduce || Deck.tv) { cvDone(s); return; }
    var d = $('.ak-doc', s), pl = $('.ak-doc-plane', s);
    void d.offsetWidth; d.classList.add('is-stamped'); s.classList.add('ak-done');
    ctx.after(560, function () {
      if (!pl.animate) { d.classList.add('is-flown'); return; }
      var an = pl.animate([
        { transform: 'rotate(-14deg) translate(0px,0px) scale(1)' },
        { transform: 'rotate(-6deg) translate(-34px,18px) scale(1.06)', offset: .28 },
        { transform: 'rotate(-30deg) translate(470px,-300px) scale(1.7)' }
      ], { duration: 620, easing: 'cubic-bezier(.62,0,.9,.42)', fill: 'forwards' });
      s._akPeel = an;
      an.onfinish = function () { d.classList.add('is-flown'); an.cancel(); s._akPeel = null; };
    });
    ctx.after(1060, function () {
      s.classList.add('ak-flying');
      var tok = {}; s._akTok = tok;
      ctx.tween(1750, function (p) { if (s._akTok === tok) flyPaint(s, LAND * p); }, 'softInOut');
    });
  }
  function cvTilt(s, e) {
    var d = $('.ak-doc', s);
    if (!e) { d.style.setProperty('--rx', '0deg'); d.style.setProperty('--ry', '0deg'); return; }
    var r = Deck.rect(d), p = Deck.point(e);
    var x = (p.x - r.left) / r.width - .5, y = (p.y - r.top) / r.height - .5;
    if (Math.abs(x) > 1.1 || Math.abs(y) > 1.1) { cvTilt(s); return; }
    d.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg'); d.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
  }
  Deck.on('cover', {
    init: function (s) {
      flyBuild(s); cvReset(s);
      var d = $('.ak-doc', s);
      function act(e) { e.preventDefault(); e.stopPropagation(); if (Deck.slides[Deck.index] !== s) return; if (Deck.step === 0) Deck.go(Deck.index, 1); else if (cvCtx) cvStamp(cvCtx, s); }
      d.addEventListener('click', act);
      d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') act(e); });
      var fine = window.matchMedia && matchMedia('(pointer:fine)').matches;
      if (fine) {
        s.addEventListener('pointermove', function (e) { if (!Deck.reduce && !Deck.tv) cvTilt(s, e); });
        s.addEventListener('pointerleave', function () { cvTilt(s); });
      }
    },
    enter: function (ctx, s) { cvCtx = ctx; nPaint(); if (Deck.step > 0) cvDone(s); else cvReset(s); },
    step: function (n, ctx, s, first) { cvCtx = ctx; if (n === 0) cvReset(s); else if (first) cvDone(s); else cvStamp(ctx, s); },
    leave: function (s) { cvCtx = null; cvTilt(s); },
    settle: function (s) { nPaint(); cvDone(s); }
  });
  flyHooks('close', 0.62);

  /* ---------- 2 · scope: out of scope -> Change Request path ---------- */
  function crPick(s, b, ctx) {
    $$('.ak-out-list button', s).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    $('.ak-cr-item', s).textContent = b.getAttribute('data-o');
    var steps = $$('.ak-cr-steps li', s);
    steps.forEach(function (li) { li.classList.remove('is-on'); });
    if (!ctx || Deck.reduce) { steps.forEach(function (li) { li.classList.add('is-on'); }); return; }
    steps.forEach(function (li, i) { ctx.after(120 + i * 220, function () { li.classList.add('is-on'); }); });
  }
  var scopeCtx = null;
  Deck.on('scope', {
    init: function (s) {
      $$('.ak-out-list button', s).forEach(function (b) { b.addEventListener('click', function () { crPick(s, b, scopeCtx); }); });
      crPick(s, $('.ak-out-list button', s), null);
    },
    enter: function (ctx, s) { scopeCtx = ctx; $$('.ak-cr-steps li', s).forEach(function (li) { li.classList.remove('is-on'); }); ctx.after(900, function () { crPick(s, $('.ak-out-list button[aria-pressed=true]', s) || $('.ak-out-list button', s), ctx); }); },
    leave: function () { scopeCtx = null; },
    settle: function (s) { crPick(s, $('.ak-out-list button', s), null); }
  });

  /* ---------- 3 · rounds: five design instances ---------- */
  function gPaint(s, k) {
    $$('.ak-gate', s).forEach(function (g, i) {
      g.classList.toggle('is-done', i < k);
      g.classList.toggle('is-cur', i === k);
      g.setAttribute('aria-current', i === k ? 'step' : 'false');
    });
    var colW = (1360 - 4 * 16) / 5, x = Math.min(k, 4) * (colW + 16) + colW / 2;
    var tr = $('.ak-track', s); tr.style.setProperty('--ak-s', (x / 1360).toFixed(4)); tr.style.setProperty('--ak-x', x.toFixed(1) + 'px');
  }
  Deck.on('rounds', {
    init: function (s) {
      $$('.ak-gate', s).forEach(function (g, i) { g.addEventListener('click', function () { Deck.go(Deck.index, i); }); });
      gPaint(s, 0);
    },
    step: function (n, ctx, s) { gPaint(s, n); },
    settle: function (s) { gPaint(s, 0); }   // print = kickoff day: Instance 1 current, no feedback claimed yet
  });

  /* ---------- 4 · weeks: Mon-Fri calendar (Calendar V3) ---------- */
  var KIND = { tn: 'TechNext sends', hst: 'HST Medical', ms: 'Milestone', off: 'Leave / holiday' };
  var WEEKS = [
    { h: 'Week 1', d: '14 Dec', days: [
      ['Mon 14 Dec', '14'], ['Tue 15 Dec', '15', 'tn', 'Instance 1', 'Kickoff · first design', 1], ['Wed 16 Dec', '16'],
      ['Thu 17 Dec', '17', 'hst', 'Feedback · Inst. 1', 'By EOD, one list'], ['Fri 18 Dec', '18', 'tn', 'Instance 2', 'Revised design']] },
    { h: 'Week 2', d: '21 Dec', days: [
      ['Mon 21 Dec', '21', 'hst', 'Feedback · Inst. 2', 'By EOD'], ['Tue 22 Dec', '22', 'tn', 'Instance 3', 'Revised design'],
      ['Wed 23 Dec', '23', 'hst', 'Feedback · Inst. 3', 'By EOD, before leave'], ['Thu 24 Dec', '24', 'off', 'Rico on leave', 'No design work'],
      ['Fri 25 Dec', '25', 'off', 'Christmas Day', 'Public holiday']] },
    { h: 'Week 3', d: '28 Dec', days: [
      ['Mon 28 Dec', '28', 'tn', 'Instance 4', 'Moved from Thu 24 Dec'], ['Tue 29 Dec', '29', 'hst', 'Feedback · Inst. 4', 'Last round of changes'],
      ['Wed 30 Dec', '30', 'off', 'Rico on leave', 'No design work'], ['Thu 31 Dec', '31', 'off', 'Rico on leave', 'No design work'],
      ['Fri 1 Jan', '1 Jan', 'off', "New Year's Day", 'Public holiday']] },
    { h: 'Week 4', d: '4 Jan', days: [
      ['Mon 4 Jan', '4', 'tn', 'Instance 5', 'Final design for approval'], ['Tue 5 Jan', '5', 'ms', 'Green light', 'HST approves the design'],
      ['Wed 6 Jan', '6', 'ms', 'Phase 1 complete', 'Files handed to build'], ['Thu 7 Jan', '7', 'ms', 'Phase 2 starts', 'After Phase 2 payment'],
      ['Fri 8 Jan', '8']] }
  ];
  var CAL = { day: 1, k: '' }, calUser = false;
  (function calBuild() {
    var c = $('.ak-cal'); if (!c) return;
    var hd = el('div', 'ak-cal-r ak-cal-hd'); hd.setAttribute('role', 'row');
    ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(function (t) { var x = el('span', null, t); x.setAttribute('role', 'columnheader'); hd.appendChild(x); });
    c.appendChild(hd);
    var n = 0;
    WEEKS.forEach(function (w, wi) {
      var r = el('div', 'ak-cal-r'); r.setAttribute('role', 'row');
      var lab = el('span', 'ak-cal-w', '<b>' + w.h + '</b><small>' + w.d + '</small>'); lab.setAttribute('role', 'rowheader');
      lab.classList.add('ak-x'); lab.setAttribute('data-ax', 'left'); lab.style.setProperty('--i', wi);
      r.appendChild(lab);
      w.days.forEach(function (d, di) {
        var b = el('button', 'ak-day' + (d[2] ? ' k-' + d[2] : ' is-empty') + (d[5] ? ' is-today' : ''),
          '<span class="ak-day-n">' + d[1] + (d[5] ? '<em>today</em>' : '') + '</span>' + (d[3] ? '<b>' + esc(d[3]) + '</b><small>' + esc(d[4]) + '</small>' : ''));
        b.type = 'button'; b.setAttribute('role', 'gridcell'); b.setAttribute('data-day', n); b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', d[0] + (d[3] ? ': ' + d[3] + ', ' + d[4] : ': nothing planned'));
        b.classList.add('ak-x'); b.setAttribute('data-ax', 'over'); b.style.setProperty('--i', wi + di);
        r.appendChild(b); n++;
      });
      c.appendChild(r);
    });
    c.style.setProperty('--ak-d', '300ms'); c.style.setProperty('--ak-g', '45ms');
  })();
  function calDay(i) { return WEEKS[Math.floor(i / 5)].days[i % 5]; }
  function calPaint(s) {
    var d = calDay(CAL.day);
    $$('.ak-day', s).forEach(function (b) {
      var on = +b.getAttribute('data-day') === CAL.day;
      b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-dim', !!CAL.k && !b.classList.contains('k-' + CAL.k));
    });
    $$('.ak-cal-key button', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === CAL.k)); });
    $('.ak-read-d b', s).textContent = d[0];
    $('.ak-read-on', s).innerHTML = d[2]
      ? '<i class="k-' + d[2] + '">' + esc(KIND[d[2]]) + '</i><span class="ak-read-t"><b>' + esc(d[3]) + '</b> ' + esc(d[4]) + '</span>'
      : '<i class="k-none">Nothing planned</i>';
  }
  var BUSY = [1, 3, 4, 5, 6, 7, 8, 10, 11, 15, 16, 17, 18];
  Deck.on('weeks', {
    init: function (s) {
      $$('.ak-day', s).forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); calUser = true; CAL.day = +b.getAttribute('data-day'); calPaint(s); }); });
      $$('.ak-cal-key button', s).forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); calUser = true; var k = b.getAttribute('data-k'); CAL.k = CAL.k === k ? '' : k; calPaint(s); }); });
      calPaint(s);
    },
    enter: function (ctx, s) {
      calUser = false; CAL = { day: 1, k: '' }; calPaint(s);
      if (Deck.reduce) return;
      var k = 0;
      ctx.after(1600, function () {
        ctx.every(1250, function () { if (calUser) return false; k = (k + 1) % BUSY.length; CAL.day = BUSY[k]; calPaint(s); });
      });
    },
    settle: function (s) { CAL = { day: 1, k: '' }; calPaint(s); }
  });

  /* ---------- 5 · team: escalation path ---------- */
  function escPlay(ctx, s) {
    var ps = $$('.ak-esc-p', s), cards = { rj: $('.ak-pc[data-p=rj]', s), pia: $('.ak-pc[data-p=pia]', s) }, esc0 = $('.ak-esc', s);
    function clear() { ps.forEach(function (p) { p.classList.remove('is-on'); }); esc0.classList.remove('is-run'); Object.keys(cards).forEach(function (k) { cards[k].classList.remove('is-on'); }); }
    clear();
    if (!ctx || Deck.reduce) { ps.forEach(function (p) { p.classList.add('is-on'); }); esc0.classList.add('is-run'); return; }
    ctx.after(60, function () { ps[0].classList.add('is-on'); cards.rj.classList.add('is-on'); });
    ctx.after(560, function () { esc0.classList.add('is-run'); });
    ctx.after(1060, function () { ps[1].classList.add('is-on'); cards.rj.classList.remove('is-on'); cards.pia.classList.add('is-on'); });
    ctx.after(2600, function () { cards.pia.classList.remove('is-on'); });
  }
  var tmCtx = null;
  Deck.on('team', {
    init: function (s) {
      nPaint();
      $('.ak-esc-b', s).addEventListener('click', function (e) { e.stopPropagation(); escPlay(tmCtx, s); });
    },
    enter: function (ctx, s) { tmCtx = ctx; nPaint(); escPlay(null, s); $$('.ak-esc-p', s).forEach(function (p) { p.classList.remove('is-on'); }); $('.ak-esc', s).classList.remove('is-run'); if (!Deck.reduce) ctx.after(1500, function () { escPlay(ctx, s); }); else escPlay(null, s); },
    leave: function () { tmCtx = null; },
    settle: function (s) { nPaint(); escPlay(null, s); }
  });

  /* ---------- 6 · agree today ---------- */
  var QKEY = 'ak-hst-q', COPY_LABEL = 'Copy for the minutes', copyT = 0;
  function qLoad() { try { return JSON.parse(sessionStorage.getItem(QKEY) || '{}'); } catch (e) { return {}; } }
  function qSave(m) { try { sessionStorage.setItem(QKEY, JSON.stringify(m)); } catch (e) {} }
  function qPaint(s) {
    var m = qLoad(), a = 0, f = 0;
    $$('.ak-q button', s).forEach(function (b) {
      var v = m[b.getAttribute('data-q')] || '';
      b.setAttribute('data-s', v);
      $('.ak-q-s', b).textContent = v === 'a' ? 'Agreed' : v === 'f' ? 'Follow up' : '';
      if (v === 'a') a++; if (v === 'f') f++;
    });
    $('[data-c=a]', s).textContent = a; $('[data-c=f]', s).textContent = f;
    nPaint();
  }
  Deck.on('agree', {
    init: function (s) {
      $$('.ak-q button', s).forEach(function (b) {
        b.addEventListener('click', function () {
          var m = qLoad(), k = b.getAttribute('data-q'), v = m[k] || '';
          m[k] = v === '' ? 'a' : v === 'a' ? 'f' : ''; qSave(m); qPaint(s);
        });
      });
      var copy = $('.ak-q-copy', s);
      copy.addEventListener('click', function () {
        var m = qLoad(), n = nLoad();
        var lines = ['HST Medical · Project kickoff · 15 Dec 2026', ''];
        var named = [['HST project sponsor', n.sponsor], ['HST project manager and feedback owner', n.pm], ['HST design approver', n.approver], ['HST website admin', n.admin]].filter(function (x) { return x[1]; });
        if (named.length) { lines.push('Agreed names:'); named.forEach(function (x) { lines.push('- ' + x[0] + ': ' + x[1]); }); lines.push(''); }
        var open = $$('.ak-q button', s).filter(function (b) { return m[b.getAttribute('data-q')] !== 'a'; });
        lines.push(open.length ? 'Open points:' : 'All six points agreed.');
        open.forEach(function (b) {
          var t = $('.ak-q-t', b).firstChild.textContent.trim();
          lines.push('- ' + t + (m[b.getAttribute('data-q')] === 'f' ? ' (follow up)' : ''));
        });
        var text = lines.join('\n');
        var lab = $('span', copy);
        var say = function (w) { lab.textContent = w; clearTimeout(copyT); copyT = setTimeout(function () { lab.textContent = COPY_LABEL; }, 1600); };
        var fallback = function () {
          var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
          document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove();
          say(ok ? 'Copied' : 'Copy failed');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say('Copied'); }, fallback); else fallback();
      });
      qPaint(s);
    },
    enter: function (ctx, s) { qPaint(s); },
    settle: function (s) { qPaint(s); }
  });

  nPaint();
})();

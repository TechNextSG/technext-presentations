/* Koko Global Hospitality · BIR EIS Permit to Issue (prefix kp-). Client deck, 8 slides.
   cover: eight documents, each opens on the checklist; list: select an item for its detail, mark it in hand
   (sessionStorage), auto tour until touched, copy the list; systems: switches count the PTIs;
   sample: an invoice field lights its JSON twin (auto tour); status: filter published / pending.
   Every animated slide has a settle hook (print, overview). */
(function () {
  'use strict';
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function stop(e) { e.stopPropagation(); }

  /* ---------- cascades ---------- */
  $$('[data-cas]').forEach(function (c) {
    var ax = c.getAttribute('data-cas');
    c.style.setProperty('--ak-d', (c.getAttribute('data-cd') || 220) + 'ms');
    c.style.setProperty('--ak-g', (c.getAttribute('data-cg') || 40) + 'ms');
    Array.prototype.forEach.call(c.children, function (k, i) { k.classList.add('kp-x'); if (ax !== 'up') k.setAttribute('data-ax', ax); k.style.setProperty('--i', i); });
  });

  function ld(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function sv(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- the checklist data ---------- */
  var WE = '<i class="kp-c kp-c--we">', YOU = '<i class="kp-c kp-c--you">', E = '</i>';
  var DOCS = [
    { t: 'Certificate of Registration (Form 2303)', who: YOU + 'You provide' + E, p: 'You provide',
      w: 'A copy of the Certificate of Registration for the head office and for every registered branch.',
      b: 'rdo', bl: 'RDO practice', s: 'Not in RMC 98-2026. RDOs commonly ask for it: confirm with your RDO.' },
    { t: 'PTI application or request letter', who: WE + 'We draft' + E + YOU + 'You sign' + E, p: 'We draft, you sign',
      w: 'Your application for the Permit to Issue, filed at the RDO or Large Taxpayer Office where you are registered. There is no national form yet: the RDO’s Client Support Section gives its current form or checklist.',
      b: 'rmc', bl: 'RMC 98-2026', s: 'Sec. IV.12: filed at the RDO or LT Office, "supported by the prescribed documentary requirements".' },
    { t: 'Sworn statement of compliance', who: WE + 'We draft' + E + YOU + 'You sign' + E, p: 'We draft, you sign',
      w: 'A notarised statement that your invoicing system meets the BIR’s e-invoicing requirements.',
      b: 'rdo', bl: 'Draft RMC', s: 'In the September 2026 draft, not in the final RMC 98-2026. Confirm with your RDO.' },
    { t: 'System process flow', who: WE + 'We prepare' + E, p: 'We prepare',
      w: 'End to end: how an invoice is made, delivered to the customer, corrected by a credit or debit note, and what happens when the system is down.',
      b: 'rdo', bl: 'Draft RMC', s: 'Listed in the draft. Credit notes (IV.8) and downtime (IV.11) are rules in RMC 98-2026.' },
    { t: 'Sample e-invoice and JSON output', who: WE + 'We prepare' + E, p: 'We prepare',
      w: 'A sample e-invoice with the required details, and the same invoice as JSON, the format the BIR’s EIS receives. From 1 January 2027 it shows creditable withholding tax (CWT) on its own line.',
      b: 'rmc', bl: 'RMC 98-2026', s: 'Sec. IV.6(a) (JSON). CWT: RR 6-2026 and RMC 112-2026. A QR code is one delivery option (IV.4b), not a must.' },
    { t: 'Software provider confirmation', who: WE + 'We help you get it' + E, p: 'We help you get it',
      w: 'Written confirmation that your invoicing software can produce the data as JSON. Accreditation is needed only if you use an e-invoicing service provider (ESP); software run on your own set-up is outside it.',
      b: 'rmc', bl: 'RMC 98 · 110', s: 'RMC 98-2026, IV.6(a); RMC 110-2026 (12 October 2026) for ESPs.' },
    { t: 'Branches and invoicing systems', who: YOU + 'You provide' + E, p: 'You provide, we help',
      w: 'Every branch and the system that issues its invoices. Branches on the same system share one PTI number; each distinct system needs its own PTI.',
      b: 'rmc', bl: 'RMC 98-2026', s: 'Sec. IV.13. A new branch on the same system needs no new PTI: you notify the BIR.' },
    { t: 'Authorisation and IDs', who: YOU + 'You provide' + E, p: 'You provide',
      w: 'If a representative files: a notarised Special Power of Attorney (sole proprietor) or a Secretary’s Certificate (corporation), with valid government IDs.',
      b: 'rdo', bl: 'RDO practice', s: 'General BIR practice for a representative, not in the e-invoicing circulars. Confirm with your RDO.' }
  ];

  /* ---------- 1 · cover: a document opens on the checklist ---------- */
  var pending = -1;
  Deck.on('cover', {
    init: function (s) {
      $$('.kp-sh', s).forEach(function (b) {
        b.addEventListener('click', function (e) { stop(e); b.blur(); pending = +b.getAttribute('data-pick'); Deck.goId('list'); });
      });
    }
  });

  /* ---------- 3 · checklist ---------- */
  var OKKEY = 'kp-inhand', cur = 0, listUser = false;
  function okLoad() { var m = ld(OKKEY); return Array.isArray(m) && m.length === 8 ? m : [0, 0, 0, 0, 0, 0, 0, 0]; }
  function okPaint(s) {
    var m = okLoad(), n = 0;
    $$('.kp-it', s).forEach(function (b, i) { b.classList.toggle('is-ok', !!m[i]); if (m[i]) n++; });
    $('.kp-cnt b', s).textContent = n;
    var mk = $('.kp-mark', s);
    mk.setAttribute('aria-pressed', String(!!m[cur]));
    $('.kp-mark-l', s).textContent = m[cur] ? 'In hand' : 'Mark as in hand';
  }
  function pick(s, k, anim) {
    cur = k; var d = DOCS[k], det = $('.kp-det', s);
    $$('.kp-it', s).forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === k)); });
    $('.kp-det-n', det).textContent = k + 1;
    $('.kp-det-who', det).innerHTML = d.who;
    $('.kp-det-t', det).textContent = d.t;
    $('.kp-det-w', det).textContent = d.w;
    var b = $('.kp-det-s .kp-b', det); b.className = 'kp-b kp-b--' + d.b; b.textContent = d.bl;
    $('.kp-det-s span', det).textContent = d.s;
    det.classList.remove('is-swap');
    if (anim) { void det.offsetWidth; det.classList.add('is-swap'); }
    okPaint(s);
  }
  function copyList(btn) {
    var m = okLoad();
    var text = 'BIR EIS Permit to Issue (PTI) e-invoices: checklist for Koko Global Hospitality\n' +
      DOCS.map(function (d, i) { return (i + 1) + '. ' + d.t + ' (' + d.p + '; ' + d.bl + ')' + (m[i] ? ' - in hand' : ' - open'); }).join('\n') +
      '\nRDO practice / draft RMC items: confirm the current checklist with your RDO. Sources: RMC 98-2026, RMC 110-2026, RMC 112-2026 (checked 2 Dec 2026).';
    var lab = $('.kp-copy-l', btn), st = btn.parentNode.querySelector('.kp-copy-s');
    function say(w) { lab.textContent = w; st.textContent = w; }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove();
      say(ok ? 'Copied' : 'Copy failed');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say('Copied'); }, fallback); else fallback();
  }
  Deck.on('list', {
    init: function (s) {
      $$('.kp-it', s).forEach(function (b, i) { b.addEventListener('click', function (e) { stop(e); listUser = true; pick(s, i, true); }); });
      $('.kp-mark', s).addEventListener('click', function (e) { stop(e); listUser = true; var m = okLoad(); m[cur] = m[cur] ? 0 : 1; sv(OKKEY, m); okPaint(s); });
      $('.kp-copy', s).addEventListener('click', function (e) { stop(e); copyList(e.currentTarget); });
      pick(s, 0, false);
    },
    enter: function (ctx, s) {
      $('.kp-copy-l', s).textContent = 'Copy the list'; $('.kp-copy-s', s).textContent = '';
      if (pending >= 0) { listUser = true; pick(s, pending, false); pending = -1; return; }
      listUser = false; pick(s, 0, false);
      if (Deck.reduce) return;
      var k = 0;
      ctx.after(2600, function () {
        ctx.every(3200, function () { if (listUser) return; k = (k + 1) % DOCS.length; pick(s, k, true); });
      });
    },
    settle: function (s) { pick(s, 0, false); }
  });

  /* ---------- 4 · systems: switches count the PTIs ---------- */
  var SYS = { odoo: ['Odoo', 'invoices and billing'], pos: ['Symphony POS', 'outlet sales'], pms: ['Opera PMS', 'guest folios'] };
  function sysPaint(s, fresh) {
    var on = $$('.kp-sw', s).filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
    var ul = $('.kp-res-l', s); ul.innerHTML = '';
    on.forEach(function (b, i) {
      var k = b.getAttribute('data-s'), li = document.createElement('li');
      li.innerHTML = '<i>PTI ' + (i + 1) + '</i>' + SYS[k][0] + ' <span>· ' + SYS[k][1] + ', head office and branches</span>';
      if (fresh === k) li.classList.add('is-new');
      ul.appendChild(li);
    });
    if (!on.length) ul.innerHTML = '<li><span>No system issues invoices: switch one on.</span></li>';
    $('.kp-res-n b', s).textContent = on.length;
    $('.kp-res-n span', s).textContent = on.length === 1 ? 'PTI application per entity' : 'PTI applications per entity';
  }
  function sysReset(s) { $$('.kp-sw', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-s') === 'odoo')); }); sysPaint(s); }
  Deck.on('systems', {
    init: function (s) {
      $$('.kp-sw', s).forEach(function (b) {
        b.addEventListener('click', function (e) { stop(e); var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); sysPaint(s, on ? b.getAttribute('data-s') : ''); });
      });
      sysReset(s);
    },
    enter: function (ctx, s) { sysReset(s); },
    settle: function (s) { sysReset(s); }
  });

  /* ---------- 5 · sample: a field lights its JSON twin ---------- */
  var FIELDS = ['no', 'date', 'buyer', 'l1', 'l2', 'vat', 'total', 'cwt'], smpUser = false;
  function hot(s, f) { $$('[data-f]', s).forEach(function (x) { x.classList.toggle('is-hot', x.getAttribute('data-f') === f); }); }
  Deck.on('sample', {
    init: function (s) {
      $$('.kp-inv [data-f]', s).forEach(function (x) {
        var f = x.getAttribute('data-f');
        function go(e) { stop(e); smpUser = true; hot(s, f); }
        x.addEventListener('click', go);
        x.addEventListener('pointerenter', go);
        x.addEventListener('focus', go);
        x.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } });
      });
    },
    enter: function (ctx, s) {
      smpUser = false; hot(s, 'cwt');
      if (Deck.reduce) return;
      var k = FIELDS.length - 1;
      ctx.after(1800, function () {
        ctx.every(1700, function () { if (smpUser) return; k = (k + 1) % FIELDS.length; hot(s, FIELDS[k]); });
      });
    },
    leave: function (s) { hot(s, ''); },
    settle: function (s) { hot(s, 'cwt'); }
  });

  /* ---------- 7 · status filter ---------- */
  function stFilter(s, f) {
    $('.kp-rules', s).setAttribute('data-f', f);
    $$('.kp-fs button', s).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === f)); });
  }
  Deck.on('status', {
    init: function (s) { $$('.kp-fs button', s).forEach(function (b) { b.addEventListener('click', function (e) { stop(e); stFilter(s, b.getAttribute('data-f')); }); }); },
    enter: function (ctx, s) { stFilter(s, 'all'); },
    settle: function (s) { stFilter(s, 'all'); }
  });
})();

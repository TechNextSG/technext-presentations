# -*- coding: utf-8 -*-
"""HTML for the delivery team deck (technext-delivery), from delivery_data. build.py calls dl_expand() for {{dl:...}}:

  {{dl:n}} / {{dl:N}}   the number of people in words (five / Five)
  {{dl:ncases}}         how many cases the deck shows;  {{dl:nind}} how many sectors
  {{dl:cover}}          cover: five tall photo panels (an accordion; one opens at a time)
  {{dl:flow}}           slide "flow": the five project stages, one person standing in each
  {{dl:sectors}}        slide "industries": the sector buttons;  {{dl:sectorpanes}} who has worked in each
  {{dl:systabs}}        slide "systems": one tab per person;  {{dl:syspanes}} that person's systems and years
  {{dl:casechips}}      slide "cases": the platform filters (the first is open);  {{dl:cases}} every case;  {{dl:caselead}} who led them
  {{dl:strip}}          close: the five people in a row
Every view is rendered; the scripts only choose which one shows, so print and the overview show the first view finished.
No pronouns for people, no company names, no contact details. Only confirmed data: nothing "to come" is shown.
"""
import html
import re

import delivery_data as D

T = D.TEAM
BY = {p["slug"]: p for p in T}
WORDS = {3: "three", 4: "four", 5: "five", 6: "six", 7: "seven"}
YMAX = max(y for p in T for _, y, _ in p["systems"] if y)
PLAT = ["Odoo", "Acumatica", "SAP, Oracle & NetSuite", "Built from scratch"]


def e(s):
    return html.escape(s, quote=True)


def first(p):
    return p["name"].split()[0]


def img(path, w, h, cls="", alt=""):
    return f'<img class="{cls}" src="assets/img/team/{path}?v={{{{v}}}}" alt="{e(alt)}" width="{w}" height="{h}" decoding="async">'


def bust(p, h=760):
    w = {"neil": 576, "rj": 630, "jett": 642, "philip": 562, "aj": 562}.get(p["slug"], 580)
    return img(p["bust"], round(w * h / 760), h, "dl-bust")


# ---------------------------------------------------------------- cover: tall photo panels
def cover():
    out = []
    for i, p in enumerate(T):
        out.append(
            f'<button type="button" class="dl-pn{" is-on" if i == 0 else ""}" data-i="{i}" '
            f'data-in style="--d:{260 + i * 90}ms">'
            f'<span class="dl-pn-ph">{img(p["photo"], 600, 1071)}</span>'
            f'<span class="dl-pn-cap"><b class="dl-pn-first">{e(first(p))}</b>'
            f'<span class="dl-pn-more"><b>{e(p["name"])}</b><small>{e(p["role"])}</small>'
            f'<em><strong>{e(p["head"][0])}</strong> {e(p["head"][1])}</em></span></span>'
            f'</button>')
    return "".join(out)


# ---------------------------------------------------------------- flow: the people are the timeline
def flow():
    out = []
    for i, (key, title, what) in enumerate(D.STAGES):
        p = next(x for x in T if x["stage"] == key)
        does = "".join(f"<li>{e(d)}</li>" for d in p["does"])
        out.append(
            f'<div class="dl-fc" data-k="{i + 1}" style="--i:{i}">'
            f'<button type="button" class="dl-fc-h" aria-pressed="false" data-in style="--d:{200 + i * 80}ms">'
            f'<span class="dl-fc-n">{i + 1:02d}</span><b>{e(title)}</b></button>'
            f'<p class="dl-fc-w" data-in style="--d:{260 + i * 80}ms">{e(what)}</p>'
            f'<div class="dl-fc-fig" data-in data-fx="land" style="--d:{340 + i * 90}ms">{bust(p, 260)}</div>'
            f'<div class="dl-fc-who" data-in style="--d:{420 + i * 80}ms"><b>{e(p["name"])}</b><small>{e(p["role"])}</small></div>'
            f'<ul class="dl-fc-do" data-in style="--d:{480 + i * 80}ms">{does}</ul>'
            f'</div>')
    return "".join(out)


# ---------------------------------------------------------------- industries: sectors, and who has worked in each
def sectors():
    out = []
    for k, (row, cells) in enumerate(D.INDUSTRIES):
        n = len(cells)
        dots = "".join("<i></i>" for _ in range(n))
        out.append(
            f'<button type="button" class="dl-sc{" is-on" if k == 0 else ""}" data-k="{k}" aria-pressed="{"true" if k == 0 else "false"}" '
            f'aria-controls="dl-scp-{k}" data-in style="--d:{220 + k * 40}ms">'
            f'<span class="dl-sc-t">{e(row)}</span><span class="dl-sc-n" aria-hidden="true">{dots}</span><span class="sr-only">, {n} {"people" if n > 1 else "person"}</span></button>')
    return "".join(out)


def sectorpanes():
    out = []
    for k, (row, cells) in enumerate(D.INDUSTRIES):
        ppl = []
        for j, (slug, lab) in enumerate(cells.items()):
            p = BY[slug]
            own = "" if lab == row else f'<small class="dl-scp-own">In the profile: “{e(lab)}”</small>'
            ppl.append(f'<div class="dl-scp-p" style="--j:{j}"><div class="dl-scp-fig">{bust(p, 300)}</div>'
                       f'<b>{e(p["name"])}</b><span>{e(p["role"])}</span>{own}</div>')
        n = len(cells)
        out.append(f'<div class="dl-scp{" is-on" if k == 0 else ""}" id="dl-scp-{k}" data-k="{k}" role="region" aria-label="{e(row)}">'
                   f'<p class="dl-scp-h"><span>{e(row)}</span>{n} of the team {"have" if n > 1 else "has"} delivered here</p>'
                   f'<div class="dl-scp-ps" data-n="{n}">{"".join(ppl)}</div></div>')
    return "".join(out)


# ---------------------------------------------------------------- systems: one person at a time
def systabs():
    return "".join(
        f'<button type="button" class="dl-st{" is-on" if i == 0 else ""}" data-i="{i}" aria-pressed="{"true" if i == 0 else "false"}" '
        f'aria-controls="dl-syp-{p["slug"]}" data-in style="--d:{300 + i * 60}ms">{bust(p, 110)}<b>{e(first(p))}</b></button>'
        for i, p in enumerate(T))


def syspanes():
    out = []
    for i, p in enumerate(T):
        yrs = [(n, y, note) for n, y, note in p["systems"] if y]
        rest = [(n, note) for n, y, note in p["systems"] if not y]
        bars = "".join(
            f'<li style="--j:{j}"><span class="dl-yb-n">{e(n)}</span><span class="dl-yb-bar"><i style="--w:{y / YMAX * 100:.1f}%"></i></span>'
            f'<span class="dl-yb-y"><b data-to="{y}">{y}</b> {"year" if y == 1 else "years"}</span></li>' for j, (n, y, note) in enumerate(yrs))
        chips = "".join(f'<li>{e(n)}' + (f'<small>{e(note)}</small>' if note else "") + '</li>' for n, note in rest)
        body = ""
        if bars:
            body += f'<p class="dl-lab">Years on each system</p><ul class="dl-yb">{bars}</ul>'
        if chips:
            body += f'<p class="dl-lab">{"Also works with" if bars else "Systems"}</p><ul class="dl-ch">{chips}</ul>'
        if len(yrs) + len(rest) <= 5:
            body += '<p class="dl-lab">On a project</p><ul class="dl-do">' + "".join(f"<li>{e(d)}</li>" for d in p["does"]) + '</ul>'
        out.append(
            f'<div class="dl-syp{" is-on" if i == 0 else ""}" id="dl-syp-{p["slug"]}" data-i="{i}" role="region" aria-label="{e(p["name"])}">'
            f'<div class="dl-syp-fig">{bust(p, 560)}</div>'
            f'<div class="dl-syp-tx"><p class="dl-syp-who"><b>{e(p["name"])}</b><span>{e(p["role"])}</span></p>'
            f'<p class="dl-syp-hd"><b>{e(p["head"][0])}</b><span>{e(p["head"][1])}</span></p>{body}</div></div>')
    return "".join(out)


# ---------------------------------------------------------------- cases: one board, filtered by platform
def _cases():
    return [(p, pl, t) for p in T for pl, t in p["cases"]]


def casechips():
    allc, out = _cases(), []  # the first platform opens; casefirst() gives its name and count
    for pl in PLAT:
        n = sum(1 for _, x, _ in allc if x == pl)
        if n:
            on = not out
            out.append(f'<button type="button" class="dl-cf{" is-on" if on else ""}" data-pl="{e(pl)}" aria-pressed="{"true" if on else "false"}">{e(pl)} <b>{n}</b></button>')
    return "".join(out)


def casefirst():
    pl = next(x for x in PLAT if any(c[1] == x for c in _cases()))
    return f'<b class="dl-cs-num">{sum(1 for c in _cases() if c[1] == pl)}</b> <span class="dl-cs-pl">{e(pl)}</span> cases'


def cases():
    out = []
    for k, (p, pl, t) in enumerate(sorted(_cases(), key=lambda c: PLAT.index(c[1]))):
        hid = "" if pl == PLAT[0] else " hidden"
        out.append(f'<li class="dl-cl" data-pl="{e(pl)}"{hid}>{e(t)}</li>')
    return "".join(out)


def caselead():
    leads = [p for p in T if p["cases"]]
    p = leads[0]
    return (f'<div class="dl-cs-fig">{img(p["photo"], 600, 1071)}</div>'
            f'<p class="dl-cs-cap"><b>{e(p["name"])}</b><span>{e(p["role"])}</span>'
            f'<em><strong>{len(p["cases"])}</strong> cases led, client names withheld</em></p>')


# ---------------------------------------------------------------- close: the five in a row
def strip():
    return "".join(f'<span class="dl-sp" style="--j:{j}">{bust(p, 150)}<b>{e(first(p))}</b></span>' for j, p in enumerate(T))


def dl_expand(s):
    word = WORDS.get(len(T), str(len(T)))
    rep = {"n": word, "N": word.capitalize(), "ncases": str(len(_cases())), "nind": str(len(D.INDUSTRIES)),
           "cover": cover(), "flow": flow(), "sectors": sectors(), "sectorpanes": sectorpanes(), "systabs": systabs(),
           "syspanes": syspanes(), "casechips": casechips(), "casefirst": casefirst(), "cases": cases(), "caselead": caselead(), "strip": strip()}
    return re.sub(r"\{\{dl:([a-zA-Z]+)\}\}", lambda m: rep[m.group(1)], s)

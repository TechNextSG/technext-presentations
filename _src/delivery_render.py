# -*- coding: utf-8 -*-
"""HTML for the delivery team deck (technext-delivery), from delivery_data. build.py calls dl_expand() for {{dl:...}}:

  {{dl:n}} / {{dl:N}}       the number of people in words (five / Five)
  {{dl:ncases}}             how many cases the deck shows;  {{dl:nind}} how many sector rows
  {{dl:cover}}              cover: the five photos on the delivery path
  {{dl:flow}}               slide "flow": the five project stages and who owns each
  {{dl:ind}}                slide "industries": sectors x people
  {{dl:sys}}                slide "systems": one column per person, years as bars where the profile gives them
  {{dl:cases:A|B}}          a case board for the platforms A and B (in that order)
  {{dl:pending}}            slide "to-come": what each person still has to send
No pronouns for people, no company names, no contact details.
"""
import html

import delivery_data as D

T = D.TEAM
BY = {p["slug"]: p for p in T}
WORDS = {3: "three", 4: "four", 5: "five", 6: "six", 7: "seven"}
YMAX = max(y for p in T for _, y, _ in p["systems"] if y)


def e(s):
    return html.escape(s, quote=True)


def first(p):
    return p["name"].split()[0]


def av(p, size):
    return (f'<span class="pp-av has-photo" style="--s:{size}px"><img src="assets/img/team/{p["photo"]}?v={{{{v}}}}" alt="" '
            f'width="{size}" height="{size}"></span>')


def pend(text="to come"):
    return f'<span class="dl-pend">{{{{icon:clock}}}}{e(text)}</span>'


# ---------------------------------------------------------------- cover: the five on the delivery path
def cover():
    out = []
    for i, p in enumerate(T):
        out.append(f'<span class="dl-cv-p" style="--i:{i}">{av(p, 92)}<b>{e(p["name"])}</b><small>{e(p["role"])}</small></span>')
    return "".join(out)


# ---------------------------------------------------------------- flow: the five stages
def flow():
    out = []
    for i, (key, title, what) in enumerate(D.STAGES):
        p = next(x for x in T if x["stage"] == key)
        does = "".join(f"<li>{e(d)}</li>" for d in p["does"])
        out.append(
            f'<button type="button" class="dl-st" data-k="{i + 1}" aria-pressed="false" data-in style="--d:{220 + i * 70}ms">'
            f'<span class="dl-st-n">0{i + 1}</span>'
            f'<b class="dl-st-t">{e(title)}</b>'
            f'<span class="dl-st-w">{e(what)}</span>'
            f'<span class="dl-st-who">{av(p, 56)}<span><b>{e(p["name"])}</b><small>{e(p["role"])}</small></span></span>'
            f'<ul class="dl-st-do">{does}</ul>'
            f'</button>')
    return "".join(out)


# ---------------------------------------------------------------- industries: sectors x people
def ind():
    # people with sectors get wide columns; people still to send get narrow ones, so the table is not mostly empty
    cols = "--cols:" + " ".join("minmax(0,1fr)" if p["industries"] else "120px" for p in T)
    head = f'<div class="dl-in-h" style="{cols}"><span class="dl-in-c0">Sector</span>' + "".join(
        f'<button type="button" class="dl-in-p" data-p="{p["slug"]}" aria-pressed="false">{av(p, 44)}<b>{e(first(p))}</b>'
        + (f'<small>{len(p["industries"])} sectors</small>' if p["industries"] else f'<small>{pend()}</small>')
        + '</button>' for p in T) + "</div>"
    rows = []
    for k, (row, cells) in enumerate(D.INDUSTRIES):
        tds = []
        for p in T:
            lab = cells.get(p["slug"])
            if lab:
                tds.append(f'<span class="dl-in-td is-y" data-p="{p["slug"]}" title="{e(first(p))}: {e(lab)}"><i>{{{{icon:check}}}}</i></span>')
            else:
                tds.append(f'<span class="dl-in-td" data-p="{p["slug"]}"></span>')
        rows.append(f'<button type="button" class="dl-in-r" aria-pressed="false" data-in style="--d:{260 + k * 35}ms;{cols}">'
                    f'<span class="dl-in-c0">{e(row)}</span>{"".join(tds)}</button>')
    return head + '<div class="dl-in-b">' + "".join(rows) + "</div>"


# ---------------------------------------------------------------- systems: one column per person
def sys_():
    out = []
    for i, p in enumerate(T):
        items = []
        for name, yrs, note in p["systems"]:
            if yrs:
                bar = (f'<span class="dl-sy-bar"><i style="--w:{yrs / YMAX * 100:.1f}%"></i></span>'
                       f'<span class="dl-sy-y"><b data-to="{yrs}">{yrs}</b> yrs</span>')
            else:
                bar = ""  # no year in the profile yet: show the system only
            n = f'<small>{e(note)}</small>' if note else ""
            items.append(f'<li><span class="dl-sy-n">{e(name)}{n}</span>{bar}</li>')
        out.append(f'<div class="dl-sy-col card" data-in data-fx="land" style="--d:{180 + i * 70}ms">'
                   f'<div class="dl-sy-who">{av(p, 52)}<span><b>{e(p["name"])}</b><small>{e(p["role"])}</small></span></div>'
                   f'<div class="dl-sy-hd"><b>{e(p["head"][0])}</b><span>{e(p["head"][1])}</span></div>'
                   f'<ul class="dl-sy-l">{"".join(items)}</ul></div>')
    return "".join(out)


# ---------------------------------------------------------------- cases: a board per pair of platforms
def cases(platforms):
    out = []
    for gi, plat in enumerate(platforms):
        cards = []
        n = 0
        who = [p for p in T if any(pl == plat for pl, _ in p["cases"])]
        one = who[0] if len(who) == 1 else None  # one person led every case: say it once in the heading
        for p in who:
            for pl, text in p["cases"]:
                if pl != plat:
                    continue
                by = "" if one else f'<span class="dl-cs-by">{av(p, 26)}{e(first(p))}</span>'
                cards.append(f'<li class="dl-cs-c" data-in style="--d:{240 + gi * 120 + n * 30}ms">'
                             f'<span class="dl-cs-t">{e(text)}</span>{by}</li>')
                n += 1
        lead = f'<span class="dl-cs-lead">{av(one, 30)}Led by {e(one["name"])}</span>' if one else ""
        out.append(f'<div class="dl-cs-g" data-g="{gi}"><button type="button" class="dl-cs-gh" aria-pressed="false" data-in style="--d:{200 + gi * 120}ms">'
                   f'<b>{e(plat)}</b><span>{n} case{"s" if n != 1 else ""}</span>{lead}</button>'
                   f'<ul class="dl-cs-l" data-n="{n}">{"".join(cards)}</ul></div>')
    return "".join(out)


# ---------------------------------------------------------------- still to come: what each person has to send
def pending():
    out = []
    for i, p in enumerate(x for x in T if not x["cases_in"]):
        have = [f'{e(p["head"][0])} {e(p["head"][1])}']
        if p["industries"]:
            have.append(f'{len(p["industries"])} sectors')
        have.append(f'{len(p["systems"])} systems named')
        miss = "".join(f'<i>{e(m)}</i>' for m in p["missing"])
        out.append(f'<div class="dl-tc-p card" data-in style="--d:{200 + i * 70}ms">'
                   f'<div class="dl-tc-who">{av(p, 60)}<span><b>{e(p["name"])}</b><small>{e(p["role"])}</small></span></div>'
                   f'<p class="dl-tc-have"><span class="dl-lab">In the deck</span>{" · ".join(have)}</p>'
                   f'<div class="dl-tc-miss"><span class="dl-lab">Still to send</span><span>{miss}</span></div></div>')
    return "".join(out)


def dl_expand(s):
    import re
    word = WORDS.get(len(T), str(len(T)))
    s = s.replace("{{dl:n}}", word).replace("{{dl:N}}", word.capitalize())
    s = s.replace("{{dl:ncases}}", str(sum(len(p["cases"]) for p in T)))
    s = s.replace("{{dl:nind}}", str(len(D.INDUSTRIES)))
    s = s.replace("{{dl:cover}}", cover()).replace("{{dl:flow}}", flow()).replace("{{dl:ind}}", ind())
    s = s.replace("{{dl:sys}}", sys_()).replace("{{dl:pending}}", pending())
    s = re.sub(r"\{\{dl:cases:([^}]+)\}\}", lambda m: cases(m.group(1).split("|")), s)
    return s

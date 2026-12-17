# -*- coding: utf-8 -*-
"""Build the TechNext HTML decks.

Sources live in _src/decks/*.html and are written to the repo root with these tokens expanded:
  {{head}}                      shared <head> tags (charset, viewport, noindex, fonts, favicons, deck.css)
  {{icon:name}}                 inline SVG from the technext.asia icon set (_src/icons.json)
  {{odoo:module}} / {{odoo:module:size}}   official Odoo app icon (assets/img/odoo/<module>.svg)
  {{qr:key}}                    inline SVG QR code for a known link (see QR below)
  {{seamap:W:H}}                dot-matrix land map of Southeast Asia, W x H, as SVG circles
  {{mapxy:key:W:H}}             x,y of an office on that map (sg, ph, vn), e.g. for an SVG transform
  {{mappx:key:W:H}}             the same office as --x/--y, for HTML pins on that map
  {{phmap:W:H}}                 dot-matrix map of the Philippines (client proposals), W x H
  {{phxy:lon,lat:W:H}}          x,y of a place on that map; {{phpx:lon,lat:W:H}} gives --x/--y for HTML pins
  {{apps_json}}                 the Odoo app catalogue (assets/apps.json) inline, for scripts
  {{include:name}}              the contents of _src/partials/name.html
  {{people:cards|cover|roster|profiles}}   the people slides, from people_data.py (people_render.py)
Run: python -B _src/build.py
"""
import json, pathlib, re, sys, io, secrets

import segno

SRC = pathlib.Path(__file__).parent
ROOT = SRC.parent
sys.path.insert(0, str(SRC))
from mapdots import map_svg  # noqa: E402

ICONS = json.loads((SRC / "icons.json").read_text(encoding="utf-8"))
APPS = json.loads((ROOT / "assets/apps.json").read_text(encoding="utf-8"))
ASSET_V = "133"
BASE = "https://technextsg.github.io/technext-presentations/"

QR = {
    "meet": "https://technext.odoo.com/book/c82cf8a9",
    "whatsapp": "https://wa.me/6588396998",
    "site": "https://technext.asia/",
    "odoo": "https://technext.asia/solutions/odoo-erp",
    "icsite": "https://www.immaculateconnectionsph.com/",
}
OFFICES = {"sg": (103.8519697, 1.2989163), "ph": (121.0509849, 14.5350092), "vn": (106.7121703, 10.8440075)}

HEAD = """<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#1E4691">
<link rel="icon" type="image/png" sizes="48x48" href="assets/img/favicon-48.png">
<link rel="icon" type="image/png" sizes="192x192" href="assets/img/favicon-192.png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/plus-jakarta-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/fonts.css?v={v}">
<link rel="stylesheet" href="assets/deck.css?v={v}">""".replace("{v}", ASSET_V)

_maps = {}

# The launcher (index.html) is generated from this list: a deck appears once its HTML is built.
# Slide counts come from the built file; the PDF button shows only when pdf/<name> exists.
DECKS = [
    ("About TechNext", [
        dict(slug="company-profile", tags="odoo ai", title="Company profile", mins=10, pdf="TechNext-Company-Profile.pdf",
             alt="Company profile cover: We advise first, then deliver the whole solution.",
             desc="Who TechNext is: why clients trust us and the companies we've worked with, three offices on a live map, the three practices, the Odoo partnership, how an engagement runs and the company details."),
        dict(slug="company-profile-short", tags="odoo ai websites", title="Company profile (short)", mins=6, pdf="TechNext-Company-Profile-Short.pdf",
             alt="Short company profile cover: We are TechNext, your trusted, reliable and expert adviser.",
             desc="TechNext in five slides: your trusted, reliable and expert adviser (we advise first and install second), the three things we do (business process improvement, ERP/CRM end-to-end implementation, AI and automation), the fourteen services on technext.asia in three practices, the companies we helped improve and automate, and the discovery-call close."),
        dict(slug="technext-talent", tags="odoo ai websites", title="Our talent", mins=10, pdf="TechNext-Talent.pdf",
             alt="Our talent cover: the people behind the whole solution.",
             desc="Trusted, reliable, expert, and the people behind it: six kinds of adviser and the first-call question each one asks, where the consultants, developers and AI engineers sit, ten people with their skill groups, a picker that shows who joins for your problems, Listen · Advise · Implement · Stay, and the four rules our advisers keep."),
        dict(slug="technext-people", tags="odoo", title="People", mins=12, pdf="TechNext-People.pdf",
             alt="People cover: meet the people who advise, then deliver.",
             desc="The ten people behind the advice, by skill: the CEO and the general manager, a senior functional lead, a project manager, two Odoo developers, a functional ERP consultant, a business developer, a marketing officer and an IT developer expert. One profile each with the role, office, highlights and every skill grouped, click a group to focus it, then the discovery-call close."),
        dict(slug="technext-delivery", tags="odoo", title="Delivery team", mins=8, pdf="TechNext-Delivery-Team.pdf",
             alt="Delivery team cover: the people who deliver the work.",
             desc="The five people who deliver client projects: how a project moves through the team, the sectors each has worked in, the systems mastered with years, and 32 real cases without client names (Odoo, systems built from scratch, Acumatica, SAP, Oracle and NetSuite). Four profiles still have cases to come."),
        dict(slug="portfolio", tags="odoo websites marketing", title="Portfolio", mins=10, pdf="TechNext-Portfolio.pdf",
             alt="Portfolio cover: the clients TechNext has served.",
             desc="The clients we have served and what we built for each: websites, Odoo proposals and rollouts, social, video and brand work, on a map and client by client."),
    ]),
    ("What we solve", [
        dict(slug="coaching-business", tags="websites marketing odoo", title="For coaching businesses", mins=10, pdf="TechNext-Coaching-Business.pdf",
             alt="Coaching businesses cover: You run the sessions. We run the rest. A chat answered at 11:42 pm.",
             desc="A before / after deck for coaching, training and event-led businesses: six moments every client goes through (gets found, asks a question, registers and pays, the event published once, reminders and feedback, comes back), each shown today by hand and with TechNext side by side across a draggable seam, with the services behind each moment; an unnamed Singapore coaching group we already run this for, and the discovery-call close."),
        dict(slug="service-showcase", tags="odoo ai websites", title="Service showcase", mins=15, pdf="TechNext-Service-Showcase.pdf",
             alt="Service showcase cover: What we solve, and how it works.",
             desc="All fourteen solutions, each shown working: the implementation plan, a live CRM pipeline, multi-company Odoo, integrations with outages, and four AI demos."),
        dict(slug="marketing-showcase", tags="websites marketing", title="Marketing showcase", mins=10, pdf="TechNext-Marketing-Showcase.pdf",
             alt="Marketing showcase cover: websites TechNext has built.",
             desc="Every live website we have built, and the concepts we have mocked up, with each full page scrolling in a browser and on a phone."),
        dict(slug="bir-cas-process", tags="odoo", title="BIR CAS registration", mins=12, pdf="TechNext-BIR-CAS-Registration-Process.pdf",
             alt="BIR CAS registration cover: register first, go live second.",
             desc="BIR CAS registration and compliance in eight slides: register the system first and go live second, what an unregistered system costs (the penalty table and how repeat offences escalate), the process on two desks (yours and the BIR's), the pack to prepare before you file in ORUS, what continues every year, the TechNext Odoo Accounting + CAS package (5 implementation days, 2 users), and the next steps."),
    ]),
    ("Odoo", [
        dict(slug="what-is-odoo", tags="odoo", title="What is Odoo?", mins=8, pdf="What-Is-Odoo.pdf",
             alt="What is Odoo cover: one suite of business apps on one database.",
             desc="Odoo in eight slides: the problem it solves, the apps, one database, one order from lead to cash on a single slide, what's new in Odoo 20, and how we implement it."),
        dict(slug="odoo-accounting", tags="odoo", title="Odoo Accounting", mins=15, pdf="TechNext-Odoo-Accounting.pdf",
             alt="Odoo Accounting cover: books that keep up with your bank.",
             desc="One live Odoo 20 session on a sample Singapore company: bank lines fetched and matched by rule, a bill read from its PDF, reminders, a batch payment, the GST return checked and validated, the month locked."),
        dict(slug="odoo-sales", tags="odoo", title="Odoo Sales", mins=15, pdf="TechNext-Odoo-Sales.pdf",
             alt="Odoo Sales cover: quotes that get paid.",
             desc="One live Odoo 20 session: a quote from a template, priced by margin, signed and paid online, invoiced with the deposit deducted, then Shopee, Lazada and TikTok Shop orders and commissions."),
        dict(slug="odoo-crm", tags="odoo", title="Odoo CRM", mins=15, pdf="TechNext-Odoo-CRM.pdf",
             alt="Odoo CRM cover: every lead in one pipeline, none left waiting.",
             desc="One live Odoo 20 session: two leads merged, Lead Sourcing, assignment by rotation, a planned next step, predictive scoring, the quotation and the forecast."),
    ]),
    ("Client decks", [
        dict(slug="hitachi-elevator-ph", tags="odoo", title="Hitachi Elevator Philippines", mins=25, pdf="TechNext-Proposal-Hitachi-Elevator-PH.pdf",
             alt="Proposal cover: keep every lift moving, and prove it.",
             desc="An Odoo 20 service core beside GERP: breakdown calls, field visits, documents and installations for Makati, Cebu and Cagayan de Oro. A discussion draft."),
        dict(slug="jrtech-odoo-erp", tags="odoo", title="JR-Tech Solution", mins=45, pdf="TechNext-JR-Tech-Odoo-ERP.pdf",
             alt="JR-Tech cover: moving JR-Tech onto Odoo ERP.",
             desc="Eleven Odoo apps in three phases, the move from SQL Account to Odoo Accounting with SST and MyInvois, the cut-over runway and go / no-go gate, a narrated invoicing video with chapters, support after go-live, then the 28 accounting and billing questions, marked live in the room."),
        dict(slug="bhdasia-odoo-scope", tags="odoo", title="BHD Asia · HummingBeing", mins=30, pdf="TechNext-BHD-Asia-Implementation-Scope.pdf",
             alt="BHD Asia cover: six workflows, one Odoo.",
             desc="The implementation scope on Odoo Online: six workflows played step by step (event tickets, 1:1 sessions screened once then paid, free bookings, screened sales, waitlists, money and books), the nine go-live modules, phase two as switches, what is decided and settled (books in SGD), then the open items, marked live in the room."),
        dict(slug="hst-medical-website", tags="websites ai", title="HST Medical", mins=40, pdf="TechNext-HST-Medical-Website-Review.pdf",
             alt="HST Medical cover: ready for your review.",
             desc="The website and the product catalogue we built for HST Medical (Kowa Subsidiary): the site page by page, the RFP we can build line by line, ideas by direction, the flip-book and seven print fixes, feedback typed in live, then AI for the website (Ask HST today, rules vs AI, five opportunities, AI search), why TechNext (speed, an ERP implementation division, AI) and how we build and show."),
        dict(slug="immaculate-connections-website", tags="websites", title="Immaculate Connections", mins=25, pdf="TechNext-Immaculate-Connections-Website.pdf",
             alt="Immaculate Connections cover: your new website, live.",
             desc="A walkthrough of immaculateconnectionsph.com for the agency's team and partners: every page on desktop and phone, the home page's own trip photos, a tour finder over the 35 published Vietnam and China packages, a package page from its poster down, the four service documents that fill as you type, inquiry to quotation (and the partner tab), the Ask us assistant's real answers, the trip gallery, how the site is found on Google, how to share it, then working together: the client journey for travellers and partners, how new tours go live, and who does what."),
        dict(slug="stclare-odoo-hr", tags="odoo websites", title="St. Clare College", mins=30, pdf="TechNext-Proposal-St-Clare-College.pdf",
             alt="St. Clare College cover: every hour counted, every peso right.",
             desc="Timekeeping, attendance and payroll on Odoo 20 for Basic Education, Senior High and Tertiary, in three detailed phases: schedules and leave, time-ins stamped at a kiosk or online, then Philippine payroll with BIR reports, each with its gate; one teacher followed from time-in to payslip, an optional new stclareonline.com, quoted separately, and twelve questions marked live in the room."),
        dict(slug="moneybees-odoo-cas", tags="odoo", title="Moneybees", mins=30, pdf="TechNext-Proposal-Moneybees-Odoo-CAS.pdf",
             alt="Moneybees cover: keep your Odoo, add what CAS needs.",
             desc="An answer to Moneybees Forex Corporation's request for quotation: keep the existing Odoo and build only the gap for a computerised accounting system: the six books as Excel (with a downloadable sample workbook), Sales Invoices and Acknowledgement Receipts that print once and reprint under control, deployment on a staging copy, three recorded tutorials, the BIR CAS documentation pack and who signs what, the order of work, the five-line fee breakdown they asked for, and twelve questions marked live in the room."),
        dict(slug="cottoncentral-e-invoicing", tags="odoo", title="Cotton Central", mins=30, pdf="TechNext-Cotton-Central-E-Invoicing.pdf",
             alt="Cotton Central cover: every order, an e-invoice.",
             desc="A discovery deck for Cotton Central, Inc. on BIR e-invoicing: the rules in plain words (RR 26-2025, RMC 98-2026, the Permit to Issue, 31 December 2026, no edits after issue) with a live day counter, who the rules cover, a sample day of orders from cottoncentral.com, Shopee, Lazada, edamama and TikTok becoming invoices in one Odoo, one invoice confirmed, locked and corrected by a credit note, what Odoo 20 does, what we add and what we assess (the EIS connection), who does what, the order of work, and twelve questions marked live on the call."),
        dict(slug="ts-global-odoo-bir", tags="odoo", title="T&S Global Services", mins=20, pdf="TechNext-Proposal-TS-Global-Services-Odoo-BIR.pdf",
             alt="T&S Global Services cover: from QuickBooks to books set up for the BIR.",
             desc="A discovery deck for T&S Global Services (manufacturing, on QuickBooks): the BIR e-invoicing and CAS rules with a live day counter, the whole compliance flow as one camera journey through Odoo (invoice, EIS, books, BIR forms, audit trail), moving off QuickBooks bucket by bucket, Odoo apps for later phases, questions marked live, and the next step."),
        dict(slug="mol-enterprise-odoo-bir", tags="odoo", title="MOL Enterprise Philippines", mins=20, pdf="TechNext-Proposal-MOL-Enterprise-Odoo-BIR.pdf",
             alt="MOL Enterprise cover: Autocount ends in December, your books carry on.",
             desc="A discovery deck for MOL Enterprise Philippines (logistics, Autocount subscription ending December 2026): the BIR rules with a live day counter, the compliance flow as one camera journey through Odoo, a calendar that overlaps Odoo with the last Autocount months, Odoo apps for logistics later, questions marked live, and the next step."),
        dict(slug="hst-medical-kickoff", tags="websites", title="HST Medical · Project kickoff", mins=20, pdf="TechNext-HST-Medical-Project-Kickoff.pdf",
             alt="HST Medical kickoff cover: green light by 5 January, with the flight path through five design rounds.",
             desc="The project kickoff for HST Medical (15 Dec 2026): the website front-end design for hstmedical.com, then a classic WordPress build on GeneratePress. In scope or a Change Request, five design rounds to green light on 5 January 2027, a week-by-week calendar around leave and holidays, who's who with HST's names typed in live, and the six points to agree today."),
        dict(slug="bof-ph-kickoff", tags="odoo", title="BOF Spices and Flavours · Project kickoff", mins=30, pdf="TechNext-BOF-Spices-and-Flavours-Project-Kickoff.pdf",
             alt="BOF Spices and Flavours kickoff cover: live by 8 January, with the flight path from kickoff to go-live.",
             desc="The project kickoff for BOF Spices and Flavours (15 Dec 2026): Odoo Accounting set up for BIR CAS books and BIR e-invoicing, as one flight path to go-live on 8 January 2027. Key assumptions, in scope or a Change Request, five signed milestones with start and target dates, a week-by-week plan with a date scrubber, who's who, the communication plan, support after go-live, an interactive RACI and the points to agree today, with BOF's names typed in live."),
        dict(slug="atomy-ph-kickoff", tags="odoo", title="ATOMY Philippines · Project kickoff", mins=30, pdf="TechNext-ATOMY-Philippines-Project-Kickoff.pdf",
             alt="ATOMY Philippines kickoff cover: live by 29 December, with the flight path from kickoff to go-live.",
             desc="The project kickoff for ATOMY Philippines (27 Nov 2026): Odoo Accounting with BIR CAS books and BIR e-invoicing, as one flight path to go-live on 29 December. Key assumptions, in scope or a Change Request, five signed milestones, a week-by-week plan with a date scrubber, who's who, the communication plan, support after go-live, an interactive RACI and the points to agree today, with ATOMY's names typed in live."),
        dict(slug="koko-eis-pti", tags="odoo", title="Koko Global Hospitality · BIR EIS Permit to Issue", mins=15, pdf="TechNext-Koko-Global-Hospitality-BIR-EIS-PTI.pdf",
             alt="Koko Global Hospitality cover: the eight documents of a BIR EIS Permit to Issue e-invoices, fanned as a stack.",
             desc="The documents behind a BIR EIS Permit to Issue (PTI) e-invoices for Koko Global Hospitality: why the CAS certificate alone does not cover e-invoices, an eight-item checklist with who prepares and who signs each one and which items are in RMC 98-2026 or still RDO practice, one PTI per invoicing system with live switches, a sample e-invoice beside its JSON, the steps to filing, and what the BIR has published and what is pending (checked 2 December 2026)."),
        dict(slug="koko-bir-cas-plan", tags="odoo", title="Koko Global Hospitality · BIR CAS plan", mins=20, pdf="TechNext-Koko-Global-Hospitality-BIR-CAS-Plan.pdf",
             alt="Koko Global Hospitality cover: the BIR CAS project plan drawn as a hotel floor plan, one room per day, 21 December to 7 January.",
             desc="A project plan for Koko Global Hospitality (hotels in Manila and Cebu; Opera PMS, Symphony POS, Sun Systems): nine working days from 21 December 2026 to 7 January 2027 to set Odoo up for BIR CAS requirements at the first entity and prepare the CAS application with the client team. Background, project charter, a timeline projection from today to e-invoicing, the plan with a date scrubber, both weeks day by day, four signed milestones, the CAS document pack, a RACI, risks and what we do about them, what is ready on our side, what we need by 4 December, the team, and the points to agree today."),
        dict(slug="mol-enterprise-attendance-fleet", tags="odoo", title="MOL Enterprise · Attendances & Fleet", mins=10, pdf="TechNext-MOL-Enterprise-Attendances-Fleet.pdf",
             alt="MOL Enterprise cover: who is on shift, which truck is out.",
             desc="A short deck for MOL Enterprise Philippines on Odoo Attendances and Fleet: a depot kiosk that clocks crews in, a fleet board with each vehicle's driver, odometer and service costs, how both sit on the same employee records, and six questions marked live on the call."),
        dict(slug="laguna-metts-odoo-bir", tags="odoo", title="Laguna Metts Corporation", mins=20, pdf="TechNext-Proposal-Laguna-Metts-Odoo-BIR.pdf",
             alt="Laguna Metts cover: built for Thailand, set up for the BIR.",
             desc="A discovery deck for Laguna Metts Corporation (manufacturing, on an ERP from Thailand): the BIR rules with a live day counter, the compliance flow as one camera journey through Odoo, a localisation fit table to confirm together, Odoo apps for manufacturing later, questions marked live, and the next step."),
        dict(slug="laguna-metts-proposal", tags="odoo ai", title="Laguna Metts Corporation · Proposal", mins=15, pdf="TechNext-Proposal-Laguna-Metts-Odoo-AI.pdf",
             alt="Laguna Metts proposal cover: cast for Honda, invoiced for the BIR.",
             desc="The proposal for Laguna Metts Corporation (aluminium die-casting in the Honda-Metts group, SEPZ Laguna Technopark): the group and its sister plants, the BIR e-invoicing rules with a live day counter and the penalties, the compliance flow through Odoo with zero-rated export invoices, every part traced back to its die and lot, a phased roadmap (a BIR bridge first, then the plant), AI that removes keying, how the investment is built, a mutual action plan and questions marked live."),
        dict(slug="tti-laguna-odoo-bir", tags="odoo", title="TTI Laguna Philippines", mins=20, pdf="TechNext-Proposal-TTI-Laguna-Odoo-BIR.pdf",
             alt="TTI Laguna cover: 31 December is close, let us start now.",
             desc="A discovery deck for TTI Laguna Philippines (manufacturing and import/export, on SAP Business One), built around the 31 December 2026 date: a live countdown, the compliance flow as one camera journey through Odoo, a compressed plan from this week to December, import/export notes for later, questions marked live, and the next step."),
    ]),
    ("Case studies", [
        dict(slug="case-study-fnb", tags="odoo", title="Case study · F&B", mins=15, pdf="TechNext-Case-Study-FnB.pdf",
             alt="F&B case study cover: five outlets, one truth.",
             desc="An industry case study on a composite Singapore F&B group (a central kitchen, five outlets, two delivery apps): the tangled problem (one price rise found 38 days late, four flows that never meet), nine Odoo apps on one database, replenishment from the central kitchen played step by step, every plate costed as it sells, and a four-phase rollout. Sample data."),
        dict(slug="case-study-medical", tags="odoo", title="Case study · Medical", mins=15, pdf="TechNext-Case-Study-Medical.pdf",
             alt="Medical case study cover: recall at 9:00, traced by 9:05.",
             desc="An industry case study on a composite Singapore group of six GP and aesthetic clinics that could not trace a recalled vaccine lot, with expired stock written off and panel claims unbilled for months, and how Odoo 20 joins stock, sales and billing: lot traceability in one report, panel claims invoiced every Friday, and a phased rollout. Sample data."),
        dict(slug="case-study-travel", tags="odoo", title="Case study · Travel", mins=15, pdf="TechNext-Case-Study-Travel.pdf",
             alt="Travel case study cover: the margin flies home last.",
             desc="An industry case study on a composite Singapore tour operator (group tours to Japan, Korea and Europe plus incentive trips): a price fixed in SGD months ahead, costs in yen, won and euro, pax that change, suppliers paid before guests; every departure as an Odoo project with its own P&L, a booking from enquiry to balance, a yen bill posted and paid with its exchange difference, and a four-stop rollout. Sample data."),
        dict(slug="case-study-retail", tags="odoo", title="Case study · Retail", mins=15, pdf="TechNext-Case-Study-Retail.pdf",
             alt="Retail case study cover: right stock, wrong store.",
             desc="An industry case study on a composite Singapore apparel retailer (eight stores, one warehouse, a separate loyalty app): size M sold out in three stores while two sit on dead stock, markdowns that eat the margin and a buy plan that repeats the mistake; the season as one Odoo loop, store-to-store rebalancing step by step, one loyalty card across every store, and a four-phase rollout. Sample data."),
        dict(slug="case-study-ecommerce", tags="odoo", title="Case study · Ecommerce", mins=15, pdf="TechNext-Case-Study-Ecommerce.pdf",
             alt="Ecommerce case study cover: four shops, one shelf.",
             desc="An industry case study on a composite Singapore skincare brand selling on its website, Shopee, Lazada and TikTok Shop from one warehouse: the 11.11 knot (900 sold against 600 on the shelf, gift sets that hide their components, payouts that never match the bank), one Odoo stock figure played against hand updates, every payout matched to the bank, and a four-phase rollout. Sample data."),
        dict(slug="case-study-retail-ecommerce", tags="odoo", title="Case study · Retail & Ecommerce", mins=20, pdf="TechNext-Case-Study-Retail-Ecommerce.pdf",
             alt="Retail and ecommerce case study cover: one customer, every counter.",
             desc="An industry case study on a composite Singapore homeware brand with five stores, a website and two marketplaces, where one customer moves between every channel and the systems don't: paid online and sold at the till, five seams between two businesses; Point of Sale, eCommerce, Inventory, Accounting and CRM on one database, click and collect from a store's live stock, one customer and loyalty card from till to checkout to a corporate deal, every channel in one set of books, and a four-phase rollout. Sample data."),
        dict(slug="case-study-construction", tags="odoo", title="Case study · Construction", mins=15, pdf="TechNext-Case-Study-Construction.pdf",
             alt="Construction case study cover: every job green, red at handover.",
             desc="An industry case study on a composite Singapore fit-out and M&E contractor running twelve projects: margins green every month and red at handover (variations on WhatsApp, materials on the wrong job, late subcontractor invoices, forgotten retention), one project's costs in one place, a variation from site to signature, a progress claim from percent complete, and a four-phase rollout. Sample data."),
        dict(slug="case-study-manufacturing", tags="odoo", title="Case study · Manufacturing", mins=15, pdf="TechNext-Case-Study-Manufacturing.pdf",
             alt="Manufacturing case study cover: quoted blind, promised late.",
             desc="An industry case study on a composite Singapore precision sheet-metal shop (laser, CNC bending, welding, outsourced coating, 300 part numbers): one breakdown and one late steel sheet make five customers late and a +26% quote ends at -4%; Odoo 20 replans the work centres, keeps the floor on the current revision and quotes from the BoM and routing cost, with a four-phase rollout. Sample data."),
        dict(slug="case-study-wellness", tags="odoo", title="Case study · Health & Wellness", mins=15, pdf="TechNext-Case-Study-Health-Wellness.pdf",
             alt="Health & Wellness case study cover: paid today, earned later.",
             desc="An industry case study on a composite Singapore studio and spa group (four pilates and yoga studios, a day spa): money collected up front but earned class by class, S$412,640 owed to members on no report, four leaks from one root; one member record across Odoo apps, a class pack followed from sale to expiry on the books, spa rooms that can't be sold twice, and a four-phase rollout. Sample data."),
    ]),
    ("Pricing", [
        dict(slug="erp-tiers", tags="odoo", title="ERP tier list", mins=8, pdf="TechNext-ERP-Tier-List.pdf",
             alt="ERP tier list cover: three tiers, then add exactly what you need.",
             desc="Essentials, Growth and Enterprise for an Odoo rollout, priced as TechNext's service fee (the Odoo licence is separate), eight customisation add-ons, a which-tier-fits finder and a plan that turns into a quotation request."),
        dict(slug="marketing-tiers", tags="websites marketing", title="Marketing tier list", mins=8, pdf="TechNext-Marketing-Tier-List.pdf",
             alt="Marketing tier list cover: three tiers to get you seen and booked.",
             desc="Launch, Growth and Brand for websites, social and brand, priced as TechNext's service fee, eight customisation add-ons, a which-tier-fits finder and a plan that turns into a quotation request."),
    ]),
]
# ---------------------------------------------------------------- share links
# Each deck also builds as s-<token>.html: the same deck with no Home button and no links to the other decks,
# for sending one presentation on its own. Tokens live in _src/share.json; change one to retire its link.
SHARE_FILE = SRC / "share.json"
_share = {}


def share_tokens():
    if not _share:
        tok = json.loads(SHARE_FILE.read_text(encoding="utf-8")) if SHARE_FILE.exists() else {}
        new = [d["slug"] for _, ds in DECKS for d in ds if d["slug"] not in tok]
        for slug in new:
            tok[slug] = "".join(secrets.choice("abcdefghijkmnpqrstuvwxyz23456789") for _ in range(7))
        if new:
            SHARE_FILE.write_text(json.dumps(tok, indent=1) + "\n", encoding="utf-8")
        _share.update(tok)
    return _share


def share_copy(html, slug):
    """The shared copy of a built deck: no way back to the launcher, links to other decks (data-internal) removed."""
    name = f"s-{share_tokens()[slug]}.html"
    s = html.replace(' data-home="./"', " data-shared", 1)
    s = re.sub(r"<(p|a|div|li|section)\b[^>]*\bdata-internal\b[^>]*>.*?</\1>", "", s, flags=re.S)
    s = s.replace(f'<meta property="og:url" content="{BASE}{slug}.html">', f'<meta property="og:url" content="{BASE}{name}">')
    decks = "|".join(re.escape(d["slug"]) for _, ds in DECKS for d in ds)
    leak = re.findall(r'href="((?:\./|index\.html|(?:%s)\.html)[^"]*)"' % decks, s)
    if leak or "data-shared" not in s:
        sys.exit(f"{slug}: the shared copy still leads to {leak or 'the launcher'}: mark those links data-internal")
    return name, s


WORDS = {1: "One", 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten"}


# One line under each launcher group's heading, and its key for the filter (the URL keeps it: #g=odoo).
GROUPS = {
    "About TechNext": ("about", "Who we are and who we have worked for."),
    "What we solve": ("build", "Every solution and every website, shown working."),
    "Odoo": ("odoo", "Odoo from scratch, then one app at a time in a live session."),
    "Client decks": ("client", "Proposals and reviews made for one client. Send them with Share."),
    "Case studies": ("cases", "One industry, one hard problem, and how Odoo solves it."),
    "Pricing": ("pricing", "Three tiers each, priced as TechNext's service fee."),
}
TOPICS = [("odoo", "Odoo"), ("ai", "AI"), ("websites", "Websites"), ("marketing", "Marketing")]


GROUP_CAP = 4   # cards per category in the default launcher view; any filter shows every match


def deck_added():
    """{slug: unix time the deck's source was first committed}; decks not yet committed count as now (newest)."""
    import subprocess, time
    out = {}
    try:
        log = subprocess.run(["git", "log", "--diff-filter=A", "--format=@%ct", "--name-only", "--", "_src/decks"],
                             cwd=str(ROOT), capture_output=True, text=True, timeout=60).stdout
    except Exception:
        log = ""
    t = 0
    for line in log.splitlines():
        line = line.strip()
        if line.startswith("@"):
            t = int(line[1:])
        elif line.startswith("_src/decks/") and line.endswith(".html"):
            out.setdefault(line[len("_src/decks/"):-5], t)   # git log is newest first: keep the oldest add
    return out, int(time.time())


def launcher():
    groups, tabs, n, slides_all, mins_all = [], [], 0, 0, 0
    added, now = deck_added()
    for gname, decks in DECKS:
        gkey, blurb = GROUPS[gname]
        cards = []
        # newest first: the deck added most recently (git) leads its category; not yet committed = newest
        decks = sorted(decks, key=lambda d: -added.get(d["slug"], now))
        for d in decks:
            html = ROOT / (d["slug"] + ".html")
            if not html.exists():
                continue
            slides = len(re.findall(r'<section class="slide[ "]', html.read_text(encoding="utf-8")))
            th = f"assets/img/thumbs/{d['slug']}"
            second = (f'\n        <img class="ix-thumb-2" src="{th}-2.jpg" alt="" width="960" height="540" loading="lazy" decoding="async">' if (ROOT / f"{th}-2.jpg").exists() else "")
            has_pdf = (ROOT / "pdf" / d["pdf"]).exists()
            pdf = (f'<a class="ix-btn ix-btn--t" href="pdf/{d["pdf"]}">{{{{icon:file}}}}PDF</a>' if has_pdf else "")
            share = (f'<button type="button" class="ix-btn ix-btn--t ix-share" data-share="{BASE}s-{share_tokens()[d["slug"]]}.html" data-title="{d["title"]}"'
                     f' aria-haspopup="dialog" aria-expanded="false">{{{{icon:link}}}}Share</button>')
            # PDF and Share sit beside Present and Kiosk loop, all on one row
            more = f'\n          <span class="ix-more">{pdf}{share}</span>'
            tags = d.get("tags", "").split()
            chips = "".join(f'<span class="ix-tag">{label}</span>' for key, label in TOPICS if key in tags)
            words = " ".join([d["title"], d["desc"], gname] + [label for key, label in TOPICS if key in tags]).lower()
            cards.append(f"""    <article class="ix-card" data-g="{gkey}" data-tags="{' '.join(tags)}" data-mins="{d['mins']}" data-slides="{slides}" data-order="{n}" data-added="{added.get(d["slug"], now)}" data-title="{_html.escape(d['title'].lower())}" data-words="{_html.escape(words)}">
      <a class="ix-thumb" href="{d['slug']}.html" aria-label="Open {d['title']}" tabindex="-1">
        <img src="{th}.jpg" alt="{d['alt']}" width="960" height="540" loading="lazy">{second}
        <span class="ix-len">{d['mins']} min</span>
      </a>
      <div class="ix-body">
        <p class="ix-meta"><span class="ix-cat">{gname}</span><span class="ix-sl">{slides} slides</span></p>
        <h3><a href="{d['slug']}.html">{d['title']}</a></h3>
        <p class="ix-desc">{d['desc']}</p>
        <p class="ix-tags">{chips}</p>
        <div class="ix-acts">
          <a class="ix-btn ix-btn--p" href="{d['slug']}.html">Present</a>
          <a class="ix-btn" href="{d['slug']}.html?kiosk" aria-label="Kiosk loop">Kiosk<span class="ix-kl">&nbsp;loop</span></a>{more}
        </div>
      </div>
    </article>""")
            n += 1
            slides_all += slides
            mins_all += d["mins"]
        if cards:
            tabs.append(f'<button type="button" class="ix-tab" data-g="{gkey}" aria-pressed="false">{gname}<span>{len(cards)}</span></button>')
            groups.append(f'  <section class="ix-group" data-g="{gkey}" style="--n:{min(len(cards), 4)}" aria-labelledby="g-{gkey}">\n'
                          f'    <header class="ix-gh"><h2 id="g-{gkey}">{gname}</h2><span class="ix-gn">{len(cards)}</span><p>{blurb}</p></header>\n'
                          f'    <div class="ix-grid">\n' + "\n".join(cards) + "\n    </div>\n"
                          + (f'    <p class="ix-gmore"><button type="button" class="ix-btn ix-gall" data-g="{gkey}">Show all {len(cards)} {gname.lower()}</button></p>\n' if len(cards) > GROUP_CAP else "")
                          + "  </section>")
    topics = "".join(f'<button type="button" class="ix-chip" data-t="{k}" aria-pressed="false">{v}</button>' for k, v in TOPICS)
    bar = f"""  <div class="ix-bar" id="decks" role="search" aria-label="Find a presentation">
    <div class="ix-bar-1">
      <label class="ix-q">{{{{icon:search}}}}<input type="search" placeholder="Search the decks" aria-label="Search the decks" autocomplete="off" spellcheck="false"><kbd aria-hidden="true">/</kbd></label>
      <div class="ix-tabs" role="group" aria-label="Group"><button type="button" class="ix-tab" data-g="" aria-pressed="true">All<span>{n}</span></button>{''.join(tabs)}</div>
    </div>
    <div class="ix-bar-2">
      <div class="ix-chips" role="group" aria-label="Topic"><span class="ix-lbl">Topic</span>{topics}</div>
      <div class="ix-chips" role="group" aria-label="Length"><span class="ix-lbl">Length</span><button type="button" class="ix-chip" data-len="s" aria-pressed="false">Up to 10 min</button><button type="button" class="ix-chip" data-len="m" aria-pressed="false">15 to 25 min</button><button type="button" class="ix-chip" data-len="l" aria-pressed="false">30 min +</button></div>
      <div class="ix-end">
        <label class="ix-sort"><span class="ix-lbl">Sort</span><select aria-label="Sort"><option value="">By group</option><option value="az">A to Z</option><option value="short">Shortest first</option><option value="long">Longest first</option></select></label>
        <div class="ix-view" role="group" aria-label="View"><button type="button" data-view="grid" aria-pressed="true" aria-label="Grid">{{{{icon:grid}}}}</button><button type="button" data-view="list" aria-pressed="false" aria-label="List">{{{{icon:menu}}}}</button></div>
      </div>
    </div>
  </div>
  <p class="ix-count" role="status" aria-live="polite"><span data-count>All {n} decks</span><button type="button" class="ix-clear" data-clear hidden>Clear filters</button></p>
  <div class="ix-results">
"""
    empty = '  <div class="ix-empty" hidden><b>No deck matches that.</b><p>Try another word, or <button type="button" data-clear>clear the filters</button>.</p></div>\n'
    flat = '  <div class="ix-grid ix-flat" hidden></div>\n'
    return bar + "\n".join(groups) + "\n" + flat + empty + "  </div>", n, slides_all, mins_all


def seamap(w, h):
    key = (w, h)
    if key not in _maps:
        _maps[key] = map_svg(w, h, step=0.42, r=2.1)
    return _maps[key]


WORLD_BOX = (-25.0, 155.0, -42.0, 66.0)   # Europe to Japan and Australia: where TechNext's clients are


PH_BOX = (116.6, 127.0, 4.5, 19.6)   # the Philippine archipelago, for client proposals


def phmap(w, h):
    key = ("ph", w, h)
    if key not in _maps:
        _maps[key] = map_svg(w, h, step=0.14, r=2.1, box=PH_BOX)
    return _maps[key]


def worldmap(w, h):
    key = ("w", w, h)
    if key not in _maps:
        _maps[key] = map_svg(w, h, step=1.6, r=2.6, box=WORLD_BOX)
    return _maps[key]


def qr_svg(key):
    q = segno.make(QR[key], error="m")
    buf = io.BytesIO()
    q.save(buf, kind="svg", scale=1, border=0, dark="#1F1F3D", light=None, xmldecl=False, svgns=True, nl=False, svgclass="qr", lineclass="qr-p", omitsize=True)
    s = buf.getvalue().decode("utf-8")
    return s.replace("<svg ", '<svg aria-hidden="true" preserveAspectRatio="xMidYMid meet" ', 1)


def icon(name):
    if name not in ICONS:
        raise KeyError("unknown icon: " + name)
    return ICONS[name]


def odoo(mod, size="40"):
    if not (ROOT / "assets/img/odoo" / (mod + ".svg")).exists():
        raise KeyError("unknown odoo app icon: " + mod)
    return f'<img class="oi" src="assets/img/odoo/{mod}.svg" alt="" width="{size}" height="{size}" style="width:{size}px;height:{size}px" loading="lazy" decoding="async">'



# ---------------------------------------------------------------- Marketing Showcase: slides generated from showcase_data + sites_meta
import html as _html
import showcase_data as SC


def _sm():
    p = SRC / "sites_meta.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def _psrc(slug, kind):
    """The print crop of a page picture (assets/showcase.js swaps it in for ?print), when there is one."""
    return f' data-psrc="assets/img/sites/{slug}-{kind}p.jpg"' if kind + "p" in _sm().get(slug, {}) else ""


def _e(s):
    return _html.escape(s, quote=True)


PH_BAR = 28  # the phone's status bar (assets/showcase.css .ph-view::before): the page scrolls below it


def sc_feature(e, kind):
    M = _sm().get(e["slug"])
    if not M or "d" not in M:
        return ""
    slug = e["slug"]
    dw, dh = M["d"]; travel = max(0, dh - 560); dur = max(16, round(travel / 170 / .38))
    phone = ""
    if "m" in M:
        mw, mh = M["m"]; disp = mh * 238 / mw; tm = max(0, round(disp - (516 - PH_BAR))); durm = max(16, round(tm / 120 / .38))
        phone = ('<div class="ph"><div class="ph-view"><img class="scroller" data-src="assets/img/sites/' + slug + '-m.jpg"' + _psrc(slug, "m") + ' alt="" width="238" height="' + str(round(disp)) +
                 '" style="--travel:' + str(tm) + 'px;--dur:' + str(durm) + 's"></div></div>')
    chips = "".join('<span>{{icon:' + i + '}}' + _e(t) + '</span>' for i, t in e["chips"])
    meta = "".join('<li><span>' + _e(a) + '</span><b>' + _e(b) + '</b></li>' for a, b in e["meta"])
    label = "Visit the live site" if kind == "live" else "Open the concept"
    return f"""
<section class="slide" id="site-{slug}" data-title="{_e(e['name'])}">
  <div class="sf">
    <div class="sf-copy">
      <span class="kicker" data-in>{_e(e['kicker'])}</span>
      <h2 data-in style="--d:80ms">{_e(e['name'])}</h2>
      <a class="sf-dom" href="{e['url']}" target="_blank" rel="noopener" data-in style="--d:120ms">{{{{icon:globe}}}}{_e(e['dom'])}</a>
      <p data-in style="--d:160ms">{_e(e['what'])}</p>
      <div class="sf-chips" data-in style="--d:220ms">{chips}</div>
      <ul class="sf-meta" data-in style="--d:280ms">{meta}</ul>
      <div class="sf-acts" data-in style="--d:340ms"><a class="btn btn-primary" href="{e['url']}" target="_blank" rel="noopener">{label} {{{{icon:arrow}}}}</a></div>
    </div>
    <div class="sf-stage" data-i data-in data-fx="fade" style="--d:150ms">
      <div class="bw"><div class="bw-bar"><i></i><i></i><i></i><span class="bw-url">{{{{icon:lock}}}}{_e(e['dom'])}</span></div>
        <div class="bw-view"><img class="scroller" data-src="assets/img/sites/{slug}-d.jpg"{_psrc(slug, "d")} alt="{_e(e['name'])}: the full page" width="900" height="{dh}" style="--travel:{travel}px;--dur:{dur}s"></div></div>
      {phone}
      <p class="sf-hint">{{{{icon:search}}}}Each page scrolls on its own · hover to pause</p>
    </div>
  </div>
  <aside class="notes"><p>{_e(e['what'])}</p></aside>
</section>"""


def _tile_rows():
    M = _sm()
    rows = [(e["slug"], e["name"], "live", "Live site", "site-" + e["slug"], e["url"]) for e in SC.LIVE] + \
           [(e["slug"], e["name"], "concept", "Concept", "site-" + e["slug"], e["url"]) for e in SC.CONCEPTS] + \
           [(s, n, "concept", "Concept", "", u) for s, n, _, u in SC.MORE] + \
           [(s, n, "pitch", "Showcase" if k == "show" else "Proposal", "", u) for s, n, _, k, u in SC.PITCH]
    return [r for r in rows if r[0] in M]


def mz_layout(n):
    """Columns for the wall of n tiles, and whether the first tile is 2x2: every row full (33 tiles: 9 columns
    with the big tile; 29: 8 with it), 9 columns when nothing fits."""
    for c in (9, 8, 10):
        if (n + 3) % c == 0:
            return c, True
        if n % c == 0:
            return c, False
    return 9, False


def sc_tiles():
    rows = _tile_rows(); out = []
    _, big_first = mz_layout(len(rows))
    for i, (slug, name, k, lab, go, url) in enumerate(rows):
        attr = f'data-go="{go}"' if go else f'data-url="{url}"'
        big = " is-big" if i == 0 and big_first else ""
        out.append(f'<button type="button" class="mz-t{big}" data-k="{k}" {attr} title="{_e(name)}"><img data-src="assets/img/sites/{slug}-top.jpg" alt="" width="480" height="270">'
                   f'<span class="mz-cap"><b>{_e(name)}</b><small>{lab}</small></span></button>')
    return "\n".join(out)


def sc_wall():
    M = _sm(); slugs = [e["slug"] for e in SC.LIVE + SC.CONCEPTS] + [s for s, *_ in SC.MORE] + [p[0] for p in SC.PITCH]
    slugs = [s for s in slugs if s in M]
    cols = [slugs[i::3] for i in range(3)]
    html = []
    for i, c in enumerate(cols):
        imgs = "".join(f'<img src="assets/img/sites/{s}-top.jpg" alt="" width="480" height="270" decoding="async">' for s in c)
        html.append(f'<div class="sw-col" style="--t:{64 + i * 9}s">{imgs}{imgs}</div>')
    return "".join(html)


def sc_cards(rows, view_h):
    M = _sm(); out = []
    for slug, name, sub, url in rows:
        if slug not in M or "w" not in M[slug]:
            continue
        ww, wh = M[slug]["w"]; card_w = 1; pan = 0
        out.append(f'<a class="cw-c" href="{url}" target="_blank" rel="noopener" data-h="{wh}"><div class="bw-bar"><i></i><i></i><i></i></div>'
                   f'<div class="cw-view" style="height:{view_h}px"><img data-src="assets/img/sites/{slug}-w.jpg"{_psrc(slug, "w")} alt="" width="480" height="{wh}"></div>'
                   f'<div class="cw-t"><b>{_e(name)}</b><small>{_e(sub)}</small></div></a>')
    return "\n".join(out)


def sc_expand(s):
    s = s.replace("{{sc:wall}}", sc_wall()).replace("{{sc:tiles}}", sc_tiles()).replace("{{sc:mz-cols}}", str(mz_layout(len(_tile_rows()))[0]))
    kinds = [r[2] for r in _tile_rows()]
    for k in ("live", "concept", "pitch"):
        s = s.replace("{{sc:n:" + k + "}}", str(kinds.count(k)))
    s = s.replace("{{sc:live}}", "".join(sc_feature(e, "live") for e in SC.LIVE))
    s = s.replace("{{sc:concepts}}", "".join(sc_feature(e, "concept") for e in SC.CONCEPTS))
    s = s.replace("{{sc:more}}", sc_cards(SC.MORE, 150))
    s = s.replace("{{sc:pitch}}", sc_cards([(p[0], p[1], p[2], p[4]) for p in SC.PITCH], 120))
    return s


# ---------------------------------------------------------------- Portfolio: generated from portfolio_data (+ sites_meta for pictures)
import portfolio_data as PF
from people_render import people_expand  # noqa: E402
from delivery_render import dl_expand  # noqa: E402


def _scroll(slug, W, H, kind="d"):
    """A page picture that scrolls inside a W x H window: the whole page, down and back up."""
    M = _sm().get(slug)
    if not M or kind not in M:
        return ""
    iw, ih = M[kind]; disp = ih * W / iw; travel = max(0, round(disp - (H - PH_BAR if kind == "m" else H))); dur = max(16, round(travel / (170 if kind == "d" else 120) / .38))
    return (f'<img class="scroller" data-src="assets/img/sites/{slug}-{kind}.jpg"{_psrc(slug, kind)} alt="" width="{W}" height="{round(disp)}" style="--travel:{travel}px;--dur:{dur}s">')


def _thumb(slug):
    return f'<img data-src="assets/img/sites/{slug}-top.jpg" alt="" width="480" height="270">' if slug in _sm() else ""


def pf_expand(s):
    import re as _re
    C = PF.CLIENTS
    # cover: rows of client names drifting past, between fainter rows of the work itself
    icon = dict(web="globe", leads="calendar", seo="search", social="play", odoo="layers", ai="bot", pitch="layout", brand="sparkle")

    def crow(r, t):
        spans = "".join(f'<span><i style="background:#fff;color:{c["c"]}">{c["mono"]}</i>{_e(c["name"])}</span>' for c in r)
        return f'<div class="mq-row" style="--t:{t}s">{spans * 4}</div>'

    def srow(order, t):
        spans = "".join('<span><i>{{icon:' + icon[k] + '}}</i>' + _e(lab) + '</span>' for k, lab in order)
        return f'<div class="mq-row is-svc" style="--t:{t}s">{spans * 4}</div>'
    S = PF.SERVICES
    mq = [crow(C[0::3], 58), srow(S, 84), crow(C[1::3], 66), srow(S[4:] + S[:4], 92), crow(C[2::3], 74)]
    s = s.replace("{{pf:marquee}}", "".join(mq))
    # the map
    _, project, _ = worldmap(1000, 600)
    pins = []
    for key, lon, lat, country, names, solid, side in PF.PINS:
        x, y = project(lon, lat)
        cls = "pm-pin" + ("" if solid else " is-hollow") + {"l": " is-l", "t": " is-t", "b": " is-b"}.get(side, "")
        pins.append(f'<div class="{cls}" style="--px:{x:.1f}px;--py:{y:.1f}px;--d:{len(pins) * .4:.1f}s"><i></i><b>{_e(country)}<small>{_e(names)}</small></b></div>')
    s = s.replace("{{pf:pins}}", "".join(pins))
    # directory cards + data for the detail panel
    cards = []
    for c in C:
        tags = " ".join(k for k, v in c["svc"].items() if v)
        cards.append(f'<button type="button" class="pf-c" data-slug="{c["slug"]}" data-svc="{tags}" data-status="{c["status"]}" aria-pressed="false">'
                     f'<span class="pf-mono" style="--c:{c["c"]}">{c["mono"]}</span><span><b>{_e(c["name"])}</b><small>{_e(c["ind"])} · {_e(c["where"])}</small></span></button>')
    s = s.replace("{{pf:cards}}", "\n".join(cards))
    data = [dict(slug=c["slug"], name=c["name"], mono=c["mono"], c=c["c"], ind=c["ind"], where=c["where"], status=PF.STATUS[c["status"]],
                 svc=[lab for k, lab in PF.SERVICES if c["svc"].get(k)], did=c["did"], links=c["links"]) for c in C]
    s = s.replace("{{pf:data}}", json.dumps(data, ensure_ascii=False))
    s = _re.sub(r"\{\{scroll:([a-z0-9-]+):(\d+):(\d+)(?::([dm]))?\}\}", lambda m: _scroll(m.group(1), int(m.group(2)), int(m.group(3)), m.group(4) or "d"), s)
    s = _re.sub(r"\{\{thumb:([a-z0-9-]+)\}\}", lambda m: _thumb(m.group(1)), s)
    return s


def og(s, name, page):
    """Open Graph tags from the page's own <title> and description, with the deck's cover as the image."""
    t = re.search(r"<title>(.*?)</title>", s).group(1)
    d = re.search(r'<meta name="description" content="(.*?)">', s).group(1)
    url = BASE + ("" if page == "index.html" else page)
    return (f'<meta property="og:type" content="website">\n<meta property="og:site_name" content="TechNext">\n'
            f'<meta property="og:title" content="{t}">\n<meta property="og:description" content="{d}">\n'
            f'<meta property="og:url" content="{url}">\n<meta property="og:image" content="{BASE}assets/img/thumbs/{name}-og.jpg">\n'
            f'<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">')


def expand(s, page=""):
    s = re.sub(r"\{\{og:([a-z-]+)\}\}", lambda m: og(s, m.group(1), page), s)
    if "{{sc:" in s:
        s = sc_expand(s)
    if "{{pf:" in s or "{{scroll:" in s or "{{thumb:" in s:
        s = pf_expand(s)
    if "{{people:" in s:
        s = people_expand(s)
    if "{{dl:" in s:
        s = dl_expand(s)
    for _ in range(3):   # partials may include partials
        s = re.sub(r"\{\{include:([a-z0-9_-]+)\}\}", lambda m: (SRC / "partials" / (m.group(1) + ".html")).read_text(encoding="utf-8"), s)
    s = s.replace("{{head}}", HEAD).replace("{{v}}", ASSET_V)
    s = s.replace("{{apps_json}}", json.dumps(APPS, ensure_ascii=False, separators=(",", ":")))
    s = re.sub(r"\{\{icon:([a-z0-9_-]+)\}\}", lambda m: icon(m.group(1)), s)
    s = re.sub(r"\{\{odoo:([a-z0-9_]+)(?::(\d+))?\}\}", lambda m: odoo(m.group(1), m.group(2) or "40"), s)
    s = re.sub(r"\{\{qr:([a-z]+)\}\}", lambda m: qr_svg(m.group(1)), s)
    s = re.sub(r"\{\{seamap:(\d+):(\d+)\}\}", lambda m: seamap(int(m.group(1)), int(m.group(2)))[0], s)
    s = re.sub(r"\{\{worldmap:(\d+):(\d+)\}\}", lambda m: worldmap(int(m.group(1)), int(m.group(2)))[0], s)
    s = re.sub(r"\{\{phmap:(\d+):(\d+)\}\}", lambda m: phmap(int(m.group(1)), int(m.group(2)))[0], s)

    def phxy(m, css=False):
        _, project, _ = phmap(int(m.group(3)), int(m.group(4)))
        x, y = project(float(m.group(1)), float(m.group(2)))
        return f"--x:{x:.1f}px;--y:{y:.1f}px" if css else f"{x:.1f},{y:.1f}"
    s = re.sub(r"\{\{phxy:(-?[\d.]+),(-?[\d.]+):(\d+):(\d+)\}\}", phxy, s)
    s = re.sub(r"\{\{phpx:(-?[\d.]+),(-?[\d.]+):(\d+):(\d+)\}\}", lambda m: phxy(m, True), s)

    def worldxy(m):
        _, project, _ = worldmap(int(m.group(3)), int(m.group(4)))
        x, y = project(float(m.group(1)), float(m.group(2)))
        return f"{x:.1f},{y:.1f}"
    s = re.sub(r"\{\{worldxy:(-?[\d.]+),(-?[\d.]+):(\d+):(\d+)\}\}", worldxy, s)

    def mapxy(m):
        _, project, _ = seamap(int(m.group(2)), int(m.group(3)))
        x, y = project(*OFFICES[m.group(1)])
        return f"{x:.1f},{y:.1f}"
    s = re.sub(r"\{\{mapxy:([a-z]+):(\d+):(\d+)\}\}", mapxy, s)

    def mappx(m):
        _, project, _ = seamap(int(m.group(2)), int(m.group(3)))
        x, y = project(*OFFICES[m.group(1)])
        return f"--x:{x:.1f}px;--y:{y:.1f}px"
    s = re.sub(r"\{\{mappx:([a-z]+):(\d+):(\d+)\}\}", mappx, s)
    # pictures carry the asset version too, so a deck saved for offline use (sw.js) never keeps showing an old capture
    s = re.sub(r'(assets/img/(?:sites|thumbs)/[a-z0-9-]+\.jpg)(?=")', r"\1?v=" + ASSET_V, s)
    left = re.findall(r"\{\{[^}]*\}\}", s)
    if left:
        raise ValueError("unexpanded tokens: " + ", ".join(sorted(set(left))[:10]))
    return s


def main():
    out = []
    # decks first, the launcher last (it reads the built decks)
    for p in sorted((SRC / "decks").glob("*.html"), key=lambda p: p.name == "index.html"):
        src = p.read_text(encoding="utf-8")
        if "{{launcher}}" in src:
            cards, n, ns, nm = launcher()
            src = (src.replace("{{launcher}}", cards).replace("{{deck_count}}", WORDS.get(n, str(n)))
                   .replace("{{slide_count}}", str(ns)).replace("{{hours}}", str(round(nm / 60))))
        html = expand(src, p.name)
        (ROOT / p.name).write_text(html, encoding="utf-8", newline="\n")
        out.append((p.name, len(html)))
        if p.stem in share_tokens():
            name, shared = share_copy(html, p.stem)
            (ROOT / name).write_text(shared, encoding="utf-8", newline="\n")
    live = {f"s-{t}.html" for t in share_tokens().values()}
    for old in ROOT.glob("s-*.html"):
        if old.name not in live:
            old.unlink(); print("  retired share link", old.name)
    for name, n in out:
        print(f"  {name:28s} {n/1024:7.1f} KB")
    sites_check("--prune" in sys.argv)


def sites_check(prune):
    """Site pictures: fail on a missing one; with --prune, delete the variants no deck uses
       (_src/sites_images.py writes every variant for every site)."""
    ref = set()
    for f in list(ROOT.glob("*.html")) + list((ROOT / "assets").glob("*.js")):
        ref |= set(re.findall(r"assets/img/sites/([a-z0-9-]+\.jpg)", f.read_text(encoding="utf-8")))
    have = {p.name: p for p in (ROOT / "assets/img/sites").glob("*.jpg")}
    missing = sorted(ref - set(have))
    if missing:
        sys.exit("missing site pictures (re-run _src/sites_images.py): " + ", ".join(missing))
    unused = sorted(set(have) - ref)
    if prune:
        for n in unused:
            have[n].unlink()
        print(f"  site pictures: {len(ref)} used, {len(unused)} unused deleted")
    elif unused:
        print(f"  site pictures: {len(ref)} used, {len(unused)} unused (build.py --prune deletes them)")


if __name__ == "__main__":
    main()

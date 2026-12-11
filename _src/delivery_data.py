# -*- coding: utf-8 -*-
"""The delivery team deck (technext-delivery): the five people who deliver client projects.

Brief (Pia Cachola, 11 Dec 2026, team chat): a new version of the team deck with delivery-related work only (admin and
marketing out; the company-wide People deck stays as it is). Show the industries each person has worked in, actual cases
(no company names) and the products mastered (systems, years of experience).

Source: the technext.asia team data (tn-futuro `_src/advisors.py`, read 11 Dec 2026), which came from the CVs. Neil's
cases are the `projects` list on the website profile, already anonymised from the résumé. Nothing here may be added from
anywhere else: no year, case, industry or system that is not in that source. Rules: no company names, no contact details,
no pronouns for people.

`cases_in` False = that person's cases are still being collected (Pia asked the team on 11 Dec 2026): the deck shows the
column, card or row as "to come", never a guess. When a person sends industries, systems with years and 3-5 cases, fill
them in here and set cases_in True.

Fields: slug, name, role, photo (assets/img/team/delivery/<slug>-tall.jpg: a 0.56 portrait crop of the Dec 2026 office photo),
bust (the same photo cut out to head and shoulders, WebP with alpha; made by qa/delivery-photos/assets.py), line, stage (the part of a project the person owns, from the bio),
does [the bio's own verbs], head (value, label) the headline figure, industries [str], systems [(name, years|None, note)],
cases [(platform, text)], cases_in bool, missing [str].
"""

TEAM = [
    {"slug": "neil", "name": "Neil Matan", "role": "BIR Compliance Expert", "photo": "delivery/neil-tall.jpg", "bust": "delivery/neil-bust.webp",
     "line": "Neil has moved 80+ companies onto new business systems over 24 years, from discovery to go-live.",
     "stage": "discover",
     "does": ["Sits down with your finance and operations teams", "Maps how the work really happens",
              "Plans the data migration, local tax and multi-currency"],
     "head": ("24+", "years in business systems"),
     "industries": ["Manufacturing", "Food processing and restaurants", "Retail and distribution", "Construction",
                    "Property management", "Hospitality", "Banking, lending and pawnshops", "Insurance and payments",
                    "Audit and accounting firms", "Utilities and government", "BPO", "Automotive dealerships"],
     "systems": [("Acumatica ERP", 14, ""), ("Odoo ERP", 10, ""), ("Shopify", 10, ""),
                 ("SAP Business One, ECC and S/4HANA", 5, ""), ("Microsoft Dynamics 365 BC, AX, NAV and SL", 5, ""),
                 ("Oracle NetSuite and Fusion", 5, ""), ("Salesforce", 5, ""),
                 ("ServiceNow, Microsoft CRM and Workday", None, "")],
     "cases": [
         ("Odoo", "Migration from Acumatica to Odoo for a large property management company"),
         ("Odoo", "Odoo for a high-growth property management company"),
         ("Odoo", "Odoo for a growing retail and distribution company"),
         ("Odoo", "Odoo for a hospitality company"),
         ("Odoo", "End-to-end Odoo implementation as CTO"),
         ("Acumatica", "Food processing company"),
         ("Acumatica", "Chocolate manufacturer and distributor"),
         ("Acumatica", "Restaurant group"),
         ("Acumatica", "Large fishery farm"),
         ("Acumatica", "Local water district"),
         ("Acumatica", "Government financial and lending institution"),
         ("Acumatica", "Construction company, integrated with Microsoft Project"),
         ("Acumatica", "Pawnshop and financing operations"),
         ("Acumatica", "Multi-branch hardware and lumber distributor"),
         ("Acumatica", "CCTV retail and distribution company"),
         ("Acumatica", "Aluminium fabrication company"),
         ("Acumatica", "Manufacturing and distribution company"),
         ("Acumatica", "NetSuite-to-Acumatica migrations for a construction company and an international client"),
         ("SAP, Oracle & NetSuite", "Oracle Fusion for an audit and accounting firm"),
         ("SAP, Oracle & NetSuite", "Oracle Fusion with Aloha POS for a multi-branch restaurant group"),
         ("SAP, Oracle & NetSuite", "Oracle NetSuite for an auditing firm"),
         ("SAP, Oracle & NetSuite", "NetSuite with Salesforce for a mid-market retailer"),
         ("SAP, Oracle & NetSuite", "SAP Business One for a food retail and distribution company"),
         ("SAP, Oracle & NetSuite", "SAP Business One with payroll for a BPO"),
         ("SAP, Oracle & NetSuite", "SAP ECC for a plastic packaging manufacturer"),
         ("SAP, Oracle & NetSuite", "SAP S/4HANA with Dynamics 365 dealer management and Salesforce"),
         ("Built from scratch", "Point-of-sale (POS) system, developed and rolled out"),
         ("Built from scratch", "HR and payroll system with automated pay rules"),
         ("Built from scratch", "Core banking and lending platform"),
         ("Built from scratch", "Flight monitoring system"),
         ("Built from scratch", "Enterprise data centre: design, hardware and build"),
         ("Built from scratch", "VersaPay payments integration"),
     ],
     "cases_in": True, "missing": []},

    {"slug": "rj", "name": "RJ Sarreal", "role": "Project Manager", "photo": "delivery/rj-tall.jpg", "bust": "delivery/rj-bust.webp",
     "line": "RJ has run ERP projects for 17 years and keeps every sprint on track.",
     "stage": "plan",
     "does": ["Writes down exactly what you need", "Agrees the scope and timeline with you",
              "Keeps every sprint on track"],
     "head": ("17", "years in ERP"),
     "industries": ["Energy and utilities", "Banking", "Retail", "Food and consumer goods", "Manufacturing", "Education",
                    "Automotive"],
     "systems": [("Microsoft Dynamics SL (Solomon)", None, ""), ("Microsoft Dynamics NAV", None, ""),
                 ("Oracle Fusion", None, ""), ("Oracle NetSuite", None, "4 NetSuite certificates"),
                 ("SAP Workforce time and attendance", None, "")],
     "cases": [], "cases_in": False, "missing": ["Cases", "Years per system"]},

    {"slug": "jett", "name": "Jett Balanza", "role": "Functional ERP Consultant", "photo": "delivery/jett-tall.jpg", "bust": "delivery/jett-bust.webp",
     "line": "Jett turns what your team needs into a working Odoo set-up, documented, tested and ready for go-live.",
     "stage": "configure",
     "does": ["Gathers the requirements and writes the process documents", "Configures and customises Odoo",
              "Runs user acceptance testing and trains your people"],
     "head": ("8", "weeks per roll-out, from 12"),
     "industries": [],
     "systems": [("Odoo", None, "HRIS implementation, Odoo Studio"), ("Workday", None, ""),
                 ("SAP SuccessFactors", None, ""), ("Salesforce", None, "")],
     "cases": [], "cases_in": False, "missing": ["Industries", "Cases", "Years per system"]},

    {"slug": "philip", "name": "Philip Gallan", "role": "Odoo Developer Expert", "photo": "delivery/philip-tall.jpg", "bust": "delivery/philip-bust.webp",
     "line": "Philip builds and connects Odoo on every version from 14 to 19.",
     "stage": "build",
     "does": ["Builds the parts of Odoo you can't get off the shelf", "Connects Odoo to other systems through an API or EDI",
              "Deploys it and keeps it running"],
     "head": ("6", "Odoo versions"),
     "industries": [],
     "systems": [("Odoo 14, 15, 16, 17, 18 and 19", None, "Owl, ORM and API"), ("PostgreSQL", None, ""),
                 ("REST APIs and EDI over SFTP", None, "")],
     "cases": [], "cases_in": False, "missing": ["Industries", "Cases", "Years per system"]},

    {"slug": "aj", "name": "AJ Cubilla", "role": "Odoo Developer Expert", "photo": "delivery/aj-tall.jpg", "bust": "delivery/aj-bust.webp",
     "line": "AJ builds and supports Odoo solutions for clients across many industries.",
     "stage": "support",
     "does": ["Listens to what each team needs and builds the solution", "Stays on to support it",
              "Trains partner teams to run the systems day to day"],
     "head": ("3+", "years with Odoo clients"),
     "industries": [],
     "systems": [("Odoo", 3, "years with Odoo clients"), ("Python, JavaScript and PostgreSQL", None, ""),
                 ("POS systems", None, "")],
     "cases": [], "cases_in": False, "missing": ["Industries", "Cases"]},
]

# The project stages, in order, and who owns each (from each person's own bio).
STAGES = [
    ("discover", "Discover", "Map how the work really happens, then plan the data migration and local tax."),
    ("plan", "Scope and plan", "Write down what you need, agree the scope and timeline, run the sprints."),
    ("configure", "Configure and test", "Set Odoo up, document it, run user acceptance testing, train your people."),
    ("build", "Build and connect", "Build what Odoo doesn't do off the shelf and connect it to your other systems."),
    ("support", "Go live and support", "Stay on after go-live to support the system and train your team."),
]

# The industry rows: one row per sector, with each person's OWN label in it (people name sectors differently; nothing
# is ticked that the person's profile does not list).
INDUSTRIES = [
    ("Manufacturing", {"neil": "Manufacturing", "rj": "Manufacturing"}),
    ("Food, restaurants and consumer goods", {"neil": "Food processing and restaurants", "rj": "Food and consumer goods"}),
    ("Retail and distribution", {"neil": "Retail and distribution", "rj": "Retail"}),
    ("Banking and lending", {"neil": "Banking, lending and pawnshops", "rj": "Banking"}),
    ("Utilities, energy and government", {"neil": "Utilities and government", "rj": "Energy and utilities"}),
    ("Automotive", {"neil": "Automotive dealerships", "rj": "Automotive"}),
    ("Construction", {"neil": "Construction"}),
    ("Property management", {"neil": "Property management"}),
    ("Hospitality", {"neil": "Hospitality"}),
    ("Insurance and payments", {"neil": "Insurance and payments"}),
    ("Audit and accounting firms", {"neil": "Audit and accounting firms"}),
    ("BPO", {"neil": "BPO"}),
    ("Education", {"rj": "Education"}),
]


def check():
    """Every industry cell must be a label the person's own list carries."""
    by = {p["slug"]: p for p in TEAM}
    for row, cells in INDUSTRIES:
        for slug, lab in cells.items():
            assert lab in by[slug]["industries"], (row, slug, lab)
    for p in TEAM:
        used = {c[p["slug"]] for _, c in INDUSTRIES if p["slug"] in c}
        assert used == set(p["industries"]), (p["slug"], set(p["industries"]) - used)


check()

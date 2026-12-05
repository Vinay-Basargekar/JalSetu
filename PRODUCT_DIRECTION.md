# JalSetu product direction

This document records the direction supplied on 5 December 2026. JalSetu is a searchable, source-backed water information and accountability service for Pune and Pimpri-Chinchwad. A locality profile must remain useful when few local records exist. The interface must say what is known, what was reported, and what has not been verified.

## Current pilot audit

| Area | Current implementation | Gap to close |
| --- | --- | --- |
| Locality and map search | Searchable localities, postal polygons, electoral wards, and approximate pins | Wards and PINs are map aids; neither proves a water service assignment for an address. Keep this distinction visible. |
| Water supply | The hero promises notices; there is no active notices dataset or supply section in the locality profile | Add a clearly scoped supply panel with an explicit unavailable state, source coverage, and last check date. Never infer normal supply from no notice. |
| Responsible authorities | Reviewed locality engineer, zone contacts, and official complaint links for the nine seed localities | Recheck officer and phone details against current official directories before labeling them current; attach per-contact verification dates. |
| Public works | Ten manually indexed procurement records with original links, stage, amounts, and a chart | Model a project separately from its tender, award, work order, payment, and completion evidence. Show documents chronologically. The chart is a total of listed values, not expenditure. |
| Local reporting | Two source-linked news items | Label these as news reports, keep publication date and affected geography, and avoid treating a report as an official notice. |
| Water resources and governance | Neer Vazhvu is linked as an independent source; no reservoir or city metrics are indexed | Add only source-dated regional or city records. Keep them in a separate context area rather than assigning them to a locality. |
| Gemini | No production Gemini workflow; complaint drafts use a local template | Keep AI document extraction and explanations in a later phase. Every generated claim needs a source URL and document page. |
| Availability | Empty states exist for works and news | Use explicit statuses across every category: available, not found in checked sources, not published, or needs verification. Distinguish missing from a true numeric zero. |

## Locality profile contract

1. Show the selected locality and municipal jurisdiction.
2. Put water supply information first: verified local notices, schedules, or an honest unavailable state.
3. Show the responsible water department, service area if evidenced, named officials where reviewed, and official grievance channels.
4. Show locality-linked projects and reports with their exact affected geography. Show zone and city context in separate groups.
5. Keep each record close to its original source, publication date, check date, and verification state.
6. Show no invented availability, completion, spending, or water quality figures. A published procurement amount is not an actual payment.

## Data contract for future records

Each record should have an ID, category, geographic scope (`locality`, `ward`, `zone`, `city`, or `regional`), named geography, municipal authority, source type (`government`, `news`, `dataset`, or `citizen`), source URL, source document/page where relevant, publication date if known, last verified date, availability status, and review confidence. A ward ID is optional and must not be inferred from a PIN. A project can link multiple documents and multiple named areas. Store record facts separately from generated summaries. Ambiguous location matches require human review.

## Build order

### Phase 1 — reliable civic profile

- Add the supply information state and accurately state which sources were checked.
- Audit the existing contact directory and grievance links, then add contact-level verification dates.
- Convert works to project records with linked tender, agreement, and work-order documents where they actually exist.
- Add source scope and status to works and news; keep locality, zone, and city information visually separate.
- Keep sparse locality pages useful through contacts, complaint links, source coverage, and relevant regional context.

### Phase 2 — water context

- Research and index dated reservoir readings, infrastructure, budgets, water quality, and governance data only at supported geographic scopes.
- Add local reports and city context with clear labels and original links.

### Phase 3 — source-backed AI

- Use Gemini to extract fields and explain municipal PDFs with page citations, confidence, and review before publication.
- Add language support and natural-language search after the underlying records are trustworthy.

### Phase 4 — participation

- Explore resident reporting, complaint tracking, and official integrations only after privacy, moderation, and API availability are established.

## Release gate

Before deployment, review every displayed fact and link, verify the stated geography and time period, check Marathi and English empty states, and confirm a resident can find the correct official next step without assuming a live water status. The current seed is a reviewed snapshot, not a complete or live municipal feed.

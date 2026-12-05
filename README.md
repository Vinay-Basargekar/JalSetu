# JalSetu

JalSetu helps residents of Pune and Pimpri-Chinchwad find municipal water contacts, public works and local updates. This release includes nine reviewed localities, ten procurement records, and English and Marathi views.

## Stack

| Layer | Choice and purpose |
| --- | --- |
| Browser | React, TypeScript, Tailwind CSS and Vite. Leaflet displays the OpenStreetMap basemap and approximate locality pins. |
| Data | Typed records in `src/data.ts` so the demo can be reviewed and deployed without provisioning a database. The locality ID is separate from postal and service-area identifiers. |
| Production | Node.js 22 and Express serve the built frontend and `/healthz` from one Cloud Run service. |
| Next data integration | Firestore for reviewed records, Cloud Storage for allowable source snapshots, and Cloud Run Jobs plus Cloud Scheduler for scheduled collection. Use Gemini for source-backed Marathi extraction or complaint wording when those workflows are ready. |

## Run locally

Use Node 22.12 or newer on the Node 22 line.

```sh
cd "$HOME/Desktop/JalSetu"
npm ci
npm run dev
```

Open the URL printed by Vite. The production build uses the same app and starts on port 8080 by default.

```sh
npm run build
npm start
```

## Deploy to Google Cloud Run

Run in this folder with the Google Cloud CLI installed and an authenticated project with billing. The source deployment uses the included Dockerfile and Cloud Build. Local Docker is optional. The project needs the Cloud Run, Cloud Build and Artifact Registry APIs, plus the deployer and build service account roles in the Google guide.

```sh
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
gcloud run deploy jalsetu --source . --region asia-south1 --allow-unauthenticated
```

`--allow-unauthenticated` makes the pilot public. Use `--no-allow-unauthenticated` for a private demo if public access is not intended. The app listens on Cloud Run's injected `PORT` on all interfaces. After deployment, open the service URL and check the home page, `/?area=dhayari` and `/healthz`.

[Cloud Run source deployment, permissions and prerequisites](https://docs.cloud.google.com/run/docs/deploying-source-code) · [Cloud Run regions](https://docs.cloud.google.com/run/docs/locations)

## What to demo

- Choose a pin on the map, or select a locality using the text controls above it. Switch the map from localities to works to see how many records JalSetu has per area. The pins represent approximate localities. The OpenStreetMap basemap needs a network connection.
- Search **वाकड**, **Baner**, **PCMC 16**, or a PIN such as **412101**. The map shows the selected locality, ward or postal boundary. A PIN can overlap several wards and does not determine the water officer for an individual address.
- Switch between Tathawade and Punawale. They have different published engineering assignments and share one work-order record.
- Compare Wakad’s published tender amount and work-order stage with Dhayari’s tender estimate. Both cards explicitly indicate the payment evidence gap.
- Prepare and edit a Marathi or English complaint. The draft stays in the browser. The resident can copy it and separately open the published municipal channel.

## Visual credits

The Shaniwar Wada photograph by Vasukrishnan57 was resized and used with a display crop. The image is available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Original photograph](https://commons.wikimedia.org/wiki/File:Shaniwar_Wada,_Pune.jpg)

The footer skyline and the labelled water tanker illustration were generated for JalSetu. The live map credits [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## Ward layer

The bundled [2025 electoral ward map](public/maps/electoral-wards-2025.geojson) contains 41 PMC and 32 PCMC polygons. Geometry and ward numbers are from the [Nagrik public ward feed](https://nagrik.in.net/api/v1/wards/geojson?city=PUN). Nagrik credits Parisar / OpenCity for Pune and the final PCMC election maps for Pimpri-Chinchwad. [Boundary provenance](https://nagrik.in.net/pune/sources)

JalSetu highlights a ward when at least one of its nine approximate locality pins falls inside the polygon. A ward may include places beyond the pins shown. Water contacts come from the published service assignments and the ward layer does not change who serves an address.

## Evidence and current coverage

The portal uses reviewed source-backed snapshots. The screen identifies the source-check date, and procurement cards carry source links. There is no live outage or payment feed. The main help card links directly to PCMC’s published water department email or the PMC CARE WhatsApp number published by PMC, as well as a telephone channel. The general web complaint forms remain to be verified. The current complaint helper uses a local template. Firestore, scheduled ingestion, tanker records, water quality and Gemini are future integrations.

Nagrik documents the distinction between open procurement listings and manually supervised historical searches. Neer Vazhvu documents a promising PMC tanker register and why recipient information should be aggregated before publication. JalSetu’s seed uses the linked municipal documents for public procurement and responsibility records. [Nagrik methodology](https://nagrik.in.net/pune/sources) · [Neer Vazhvu Pune sources](https://www.neervazhvu.org/pune/about)


## Postal search data

The postal search uses 68 postal areas intersecting or near the mapped Pune and Pimpri-Chinchwad wards. The boundaries are a simplified local extract from the Department of Posts’ 2025 [All India PIN Code Boundary GeoJSON](https://www.data.gov.in/catalog/all-india-pincode-boundary-geo-json), distributed by [Bharatlas](https://bharatlas.com/view/datagov_pincodes) under the [Government Open Data License](https://data.gov.in/government-open-data-license-india). Ward names and boundaries use the [Nagrik ward feed](https://nagrik.in.net/pune/sources). Overlap is calculated from the two polygon datasets, excluding intersections under approximately one hectare. A locality is associated with a PIN only when its approximate map pin falls inside that postal polygon. These results are a map aid, and cannot resolve an individual address or establish the water service assignment. Data coverage and boundaries can change.

## Ward office coverage

The PMC ward view includes the 15 administrative offices and their mapped 41 electoral wards from the [official PMC ward offices API](https://webadmin.pmc.gov.in/api/ward/ward_offices?lang=en), checked on 5 December 2026. The snapshot in `src/pmcWardOffices.json` preserves the published office name, address, phone, email, officer, and mapped ward IDs. These are **municipal ward offices**, not ward-specific water engineers. The ward view still links to the municipality's official complaint route.

PCMC's 32 electoral ward outlines are available on the map, but an equivalent verified administrative-office mapping was not obtained in this research pass. The [PCMC water department directory](https://www.pcmcindia.gov.in/departments-details?Id=15) supplies service-area contacts for the reviewed localities, and the ward page supplies the general SARATHI route. PCMC's website returned a Firecrawl proxy error during the 5 December check, so additional ward assignments were not added without evidence. Published works and news remain the reviewed locality-linked collection; an empty ward does not imply there are no municipal projects or water issues there.

## Water information and regional context

The supply panel reports that JalSetu has no verified locality notice or schedule in its current collection; it does **not** report normal or interrupted supply. It links to the relevant municipal water department and official help number. The app does not ingest a live notice feed yet.

The regional resource panel uses a dated **3 December 2026** snapshot of six reservoirs from [Neer Vazhvu's Pune dashboard](https://www.neervazhvu.org/pune), which states its daily source is the [Maharashtra Water Resources Department bulletin](https://wrd.maharashtra.gov.in/). The figures are static and should be refreshed from the source before a public release. PMC treatment capacity (18 plants, 1,854 MLD) is cited to the [PMC Draft Environment Status Report 2025–26](https://webadmin.pmc.gov.in/sites/default/files/2026-08/PMC%20Draft%20ESR%202025-26_compressed.pdf), as linked by Neer Vazhvu. Both sets of figures are regional or city context, not a reading of a selected ward's water availability.

Work cards show the original available documents and explicitly mark contract award, contractor, payment, deadline, and completion details unavailable where the indexed documents have not established them. Document dates are shown only when present. The existing work-order and tender records remain a reviewed subset, not a complete expenditure register.

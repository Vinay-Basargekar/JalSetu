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

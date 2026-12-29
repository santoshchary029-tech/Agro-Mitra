# AgroMitra AI

[Open the owner-only deployment](https://agromitra-farm-advisor.leapingridge1024.chatgpt.site) · [Model notes](MODEL.md)

AgroMitra opens on the farm dashboard. Select the location in the top bar to replace Pune, then use the profile circle to set your name, acreage with units, crop, irrigation and soil type. From My farm you can add a separate farm, record planting dates and manage tasks, field notes, income and expenses in rupees.

## Running locally

Use Node 24 with npm. Run these commands in this folder on Windows, macOS or Linux.

```sh
npm run install:ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_worthless_sentinel.sql
npm run dev
```

Only run the migration once per new local database. The normal development address is http://localhost:5173. To run a built Worker after a build, use `npm start -- --port 8787` and http://127.0.0.1:8787. Localhost uses a shared development identity. Keep the preview on loopback. No personal data belongs in a shared development preview.

Set GEMINI_API_KEY in an untracked .dev.vars file for local AI. Optional GEMINI_MODEL selects a compatible Gemini model. The default is gemini-3.1-flash-lite. Restart the local process after changes. Use a fresh key, keep the file private and never commit it. The hosted key is separate. The browser never needs a Gemini key. Weather, manual soil tests and crop planning can work independently of Gemini.

## Architecture

```mermaid
flowchart LR
  Farmer --> UI[React and Vinext]
  UI -->|same origin| Worker[Cloudflare Worker]
  Worker -->|owner ID| DB[(Cloudflare D1)]
  Worker -->|forecast and places| OM[Open-Meteo]
  Worker -->|text or attachment| Gemini
  UI --> Cache[Device records and PWA cache]
  UI -->|optional| Model[ONNX Runtime Web and MobileNetV2]
```

- app/page.tsx contains the responsive app, forms, browser voice APIs, hash navigation, report printing and optimistic synchronization.
- app/farm.ts holds the weather rules, place-independent crop filters, TNAU nutrient bands, schemes and image processing. Edit the arrays here to revise screening ranges or directory entries. DM Sans is bundled under its accompanying font license. The farm and action illustrations are generated artwork.
- app/api/[op]/route.ts validates the requests and sends outbound requests from the Worker. Hosted identity comes from the Sites sign-in boundary. The API has no separate password store. Keep this deployment private. On another host, replace the trusted identity headers with a verified session before enabling the API.
- db/schema.ts defines farm_books and ai_usage. One book per owner contains versioned farm records, reports, task dates, ledger entries, chat threads and bookmarks. Each write compares the current version. AI calls are limited to twelve per owner per minute. The package includes the SQL migration and Drizzle metadata.
- public/sw.js caches the shell and static resources in production. Voice features depend on browser, microphone permissions, installed voices and, for some speech services, connectivity.

## API

Signed-in requests use the same origin as the page. Use application/json for POST. Errors have an error string.

| Route | Input or output |
| --- | --- |
| GET /api/health | Boolean AI configuration and database binding flags, no secret value |
| GET /api/book | Book, revision number and capability flags |
| POST /api/book | Send book plus current version. A stale version returns HTTP 409 |
| GET /api/places?q=Pune | Open-Meteo geocoding results |
| GET /api/weather?lat=18.52&lon=73.85 | Current conditions, hourly and daily local forecast |
| POST /api/ai | task of chat, scan, translate or extract, question, lang, context and optional data URL image. Returns answer and model |

The database caps one book at 1.55 MB, 20 farms and 400 records per farm. Export records in Settings before deleting old reports. In the event of a revision conflict, export the device copy, preserve the latest server data and reconcile edits manually. Browser storage is device-local and may be cleared. Use a private device. Sign out in Settings to remove the local record copy. Sign out only after synchronization. Report thumbnails are saved with the book. The app sends attachments to Gemini for online analysis. Remove personal data before uploading. Browser voice recognition may use the device vendor’s service.

## Deployment and operations

Keep .openai/hosting.json bound to this Site, DB set to DB and r2 null. Set GEMINI_API_KEY as a secret using the Site’s environment settings and deploy a new version after a rotation. Run the TypeScript check, production build and browser checks before publishing. The Sites source workflow synchronizes Git and the build archive. Sites applies the committed migrations during publication. A different Site needs its own ID, credentials, database and secret. For future schema changes run npm run db:generate, review the SQL and keep existing migrations intact.

The public directory and dist/client alone are insufficient for the API. The Worker entry is dist/server/index.js. Local preview and cloud database contents are separate.

## Practical limits

- This is a hackathon application. Test with local farmers and an agronomist before operational use. The crop planner compares eight crops with illustrative pH, water and season rules. It does not predict yield. The [TNAU chart](https://agritech.tnau.ac.in/agriculture/agri_soil_rating.html) is a general regional reference for elemental N, P and K. Do not use oxide or ppm readings as kg/ha.
- [Open-Meteo](https://open-meteo.com/en/docs) provides the forecast. Weather prompts flag minimum temperatures at or below 2 °C, maximum temperatures at or above 36 °C, daily rain of at least 20 mm, wind above 20 km/h, rain probability at or above 55%, or seven forecast days each under 1 mm. These configurable code thresholds are demonstration heuristics. They are not official alerts. The app refreshes every 30 minutes while open.
- The schemes directory links to official portals. Confirm eligibility, deadlines and amounts there. It does not submit applications. Interface translations are machine-generated. Some specialist guidance and scheme descriptions remain in English. Use Translate on a report or Ask Mitra for a localized explanation.
- A model download, network service or microphone may be unavailable. Use manual records, saved reports and the offline guide as appropriate. There is no custom-trained YOLO detector, live sensor integration or independent field benchmark in this release.


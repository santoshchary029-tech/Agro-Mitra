# AgroMitra AI

[Open the public deployment](https://agromitra-farm-advisor.leapingridge1024.chatgpt.site) · [Model notes](MODEL.md)

AgroMitra opens on the farm dashboard. Select the location in the top bar to replace Pune, then use the profile circle to set your name, acreage with units, crop, irrigation and soil type. From My farm you can add a separate farm, record planting dates and manage tasks, field notes, income and expenses in rupees.

## Running locally

Use Node 24 with npm. Run these commands in this folder on Windows, macOS or Linux.

```sh
npm run install:ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_worthless_sentinel.sql
npm run dev
```

Only run the migration once per new local database. The normal development address is http://localhost:5173. To run a built Worker after a build, use `npm start -- --port 8787` and http://127.0.0.1:8787. Each browser profile gets its own private notebook access key. Keep the preview on loopback. No personal data belongs in a shared development preview.

Set GEMINI_API_KEY in an untracked .dev.vars file for local AI. Optional GEMINI_MODEL selects a compatible Gemini model. The default is gemini-3.1-flash-lite. Restart the local process after changes. Use a fresh key, keep the file private and never commit it. The hosted key is separate. The browser never needs a Gemini key. Weather, manual soil tests and crop planning can work independently of Gemini.

## Architecture

```mermaid
flowchart LR
  Farmer --> UI[React and Vinext]
  UI -->|same origin| Worker[Cloudflare Worker]
  Worker -->|browser key digest| DB[(Cloudflare D1)]
  Worker -->|forecast and places| OM[Open-Meteo]
  Worker -->|text or attachment| Gemini
  UI --> Cache[Device records and PWA cache]
  UI -->|optional| Model[ONNX Runtime Web and MobileNetV2]
```

- app/page.tsx contains the responsive app, forms, browser voice APIs, hash navigation, report printing and optimistic synchronization.
- app/farm.ts holds the weather rules, place-independent crop filters, TNAU nutrient bands, schemes and image processing. Edit the arrays here to revise screening ranges or directory entries. DM Sans is bundled under its accompanying font license. The farm and action illustrations are generated artwork.
- app/api/[op]/route.ts validates the requests and sends outbound requests from the Worker. The client creates an anonymous random key and stores it in browser storage. The API hashes the key to select a notebook. No ChatGPT account is needed.
- db/schema.ts defines farm_books and ai_usage. One book per browser profile contains versioned farm records, reports, task dates, ledger entries, chat threads and bookmarks. Each write compares the current version. AI calls are limited to twelve per browser per minute with shared limits of 60 per minute and 600 per UTC day. The package includes the SQL migration and Drizzle metadata.
- public/sw.js caches the shell and static resources in production. Voice capture uses AudioWorklet and Gemini. Playback uses bundled voice data.

## API

Use the same origin as the page. The app supplies the X-Agro-Device access token for the book and AI routes. Never log or share this token. Use application/json for POST. Errors have an error string.

| Route | Input or output |
| --- | --- |
| GET /api/health | Boolean AI configuration and database binding flags, no secret value |
| GET /api/book | Book, revision number and capability flags |
| POST /api/book | Send book plus current version. A stale version returns HTTP 409 |
| GET /api/places?q=Pune | Open-Meteo geocoding results |
| GET /api/weather?lat=18.52&lon=73.85 | Current conditions, hourly and daily local forecast |
| POST /api/ai | task of chat, scan, translate or extract, question, lang, context and optional data URL image. Returns answer and model |

The database caps one book at 1.55 MB, 20 farms and 400 records per farm. Export records in Settings before deleting old reports. In the event of a revision conflict, export the device copy, preserve the latest server data and reconcile edits manually. Browser storage is device-local and may be cleared. Use a private device. Browsers do not share notebooks. Clearing site data loses access to the synced guest notebook. Anyone sharing your browser profile can see its records. Export your data first. Existing private deployment records stay separate from public notebooks. Report thumbnails are saved with the book. The app sends attachments to Gemini for online analysis. Remove personal data before uploading. Recorded questions are sent to Gemini when recording stops.

## Deployment and operations

Keep .openai/hosting.json bound to this Site, DB set to DB and r2 null. Set GEMINI_API_KEY as a secret using the Site’s environment settings and deploy a new version after a rotation. Run the TypeScript check, production build and browser checks before publishing. The Sites source workflow synchronizes Git and the build archive. Sites applies the committed migrations during publication. A different Site needs its own ID, credentials, database and secret. For future schema changes run npm run db:generate, review the SQL and keep existing migrations intact.

The public directory and dist/client alone are insufficient for the API. The Worker entry is dist/server/index.js. Local preview and cloud database contents are separate.

## Practical limits

- This is a hackathon application. Test with local farmers and an agronomist before operational use. The crop planner compares eight crops with illustrative pH, water and season rules. It does not predict yield. The [TNAU chart](https://agritech.tnau.ac.in/agriculture/agri_soil_rating.html) is a general regional reference for elemental N, P and K. Do not use oxide or ppm readings as kg/ha.
- [Open-Meteo](https://open-meteo.com/en/docs) provides the forecast. Weather prompts flag minimum temperatures at or below 2 °C, maximum temperatures at or above 36 °C, daily rain of at least 20 mm, wind above 20 km/h, rain probability at or above 55%, or seven forecast days each under 1 mm. These configurable code thresholds are demonstration heuristics. They are not official alerts. The app refreshes every 30 minutes while open.
- The schemes directory links to official portals. Confirm eligibility, deadlines and amounts there. It does not submit applications. The interface translations are machine-assisted and need native-speaker review. Official program names, proper names and existing saved notes retain their original text. Use Translate in a report for a localized version.
- A model download, network service or microphone may be unavailable. Use manual records, saved reports and the offline guide as appropriate. There is no custom-trained YOLO detector, live sensor integration or independent field benchmark in this release.



## Language, voice and time
New visitors choose a language on first use. The globe button and Settings reopen the selector without discarding form input. This browser remembers the language, simple mode, contrast, text size, speech rate and 12/24-hour time preference. Run `node scripts/check-languages.mjs` to verify dictionary coverage and scripts for English, Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia and Assamese. Keep the client language table and server validation in sync.

The clock uses device time in the farm forecast time zone. The default Pune location uses India time. Without a known farm zone the device zone is used. The clock refreshes each second and on returning to a background tab. Greetings change at 05:00, 12:00, 17:00 and 21:00. Bundled calendar names cover browsers with limited locale support.

Translations, calendar names and script fonts are local assets. Allow one complete online load and service worker activation for offline use. New forecasts, AI chat and remote analysis require network access. Recording requires HTTPS, microphone permission, a modern browser and a connection. Playback uses Web Audio with a bundled eSpeak NG module independent of phone voices. Typed input and readable text stay available.

## Voice interaction
The speaker on each language card plays the localized introduction. Settings and a new chat also provide replay. Tap the microphone, choose Start recording, speak, then choose Stop. Stopping or reaching 30 seconds sends a mono 16 kHz MP3 (or WAV fallback) to Gemini for transcription. Cancel before stopping to discard. If the connection fails the retry control can reuse the recording until the dialog closes. The encoder uses an unmodified @breezystack/lamejs 1.2.7 module, based on [LAME](https://lame.sourceforge.net/) under the LGPL. Leaving the tab releases the microphone. Review and edit the transcribed question before sending it. Dictated questions play their answer automatically. Use Listen or Stop for any text response. Only submitted text and replies enter the notebook. The service does not save audio in the database. Provider terms apply to transcription.

The audio module in public/speech is an independent eSpeak NG web worker with twelve selected language packs, licensed under GPLv3 or later. See COPYING.txt and SOURCE.txt in that directory. The introduction MP3s use the corresponding Meet Mitra texts. The worker and data are cached after use. The generated voices can sound synthetic. Confirm local pronunciations, numbers and regional terminology with speakers of each language.

## Place names
GPS and previously saved coordinate labels use local nearest-place matching from compressed regional GeoNames data. See public/places/NOTICE.txt. Only the approximate region tile is downloaded for lookup. Weather still uses the chosen latitude and longitude. Tap the location and choose Name this location to correct a label without moving the farm. Search selects a new place and moves the farm. Close matches may differ from administrative boundaries.

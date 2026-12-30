# AgroMitra local review

This version has not been published. Keep the public version unchanged until review and provider testing are complete.

## Try it

1. Pick a language and open Hey Mitra. Enable the microphone and say “Hey Mitra” on its own. Wait for a reply and ask a farming question. Speak again after each reply or tap the speaker to interrupt. Use Edit to correct the transcript and send again.
2. After 32 seconds of silence the assistant waits for a similar wake phrase, learned from the standalone greeting in this session. If it missed the greeting, tap the microphone to resume. Keep the panel open and the screen awake. Switching tabs stops capture. Spoken questions go to the AI service. Use synthetic data for testing.
3. Open Farm market and create a farmer profile using fictional details. Post a lot. Use another browser profile as buyer. Reserve the lot, accept from the farmer profile, choose payment at pickup or test checkout, mark ready and confirm collection. Refresh between steps. Use a service provider profile to offer rentals, transport or labour. Phone and WhatsApp links can open real apps.
4. Compare net proceeds using your own quotes. Explore the calendar, community, schemes and morning briefing. Local records and family profiles share a browser and are not private accounts.

## Local setup

Use Node 24, npm ci and npm run build. On a fresh local database apply each drizzle/000*.sql in ascending order, replacing FILE each time.

    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/FILE

Create an untracked .dev.vars with PREVIEW_ONLY=yes for loopback-only test identities and payment simulation. Run npm run dev -- --host 127.0.0.1. Without a local GEMINI_API_KEY this preview forwards AI requests to the existing AgroMitra site. For independent operation set your own server key. Never commit credentials or enable preview mode in production.

## Before release

- Bind DB and BUCKET and apply pending migrations. Supply FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_APP_ID and FIREBASE_PROJECT_ID. Enable phone and Google login and test authorized domains with real devices.
- Configure DATA_GOV_KEY for mandi prices. Check coverage and freshness before use.
- Test RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in test mode first. Verify capture, retries and cancellation. Whole lots only. Automated seller settlements, refunds, webhook reconciliation and delivery logistics are not implemented. Keep real-money checkout disabled pending these decisions.
- Verify consent, contact sharing, abuse reporting, moderation, retention and privacy before public use. Check accents, noisy conditions and wake accuracy with native speakers in each language. Built-in offline speech output is synthetic. AI answers and transcription require connectivity. Image grading is a visual estimate.
- Run node scripts/check-languages.mjs and node node_modules/typescript/bin/tsc --noEmit. Obtain owner approval before deployment.


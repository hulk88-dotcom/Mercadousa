# Public listing pages

Android and iOS share the same HTTPS URL under `/listing/<uuid>`. Keep this origin stable after shipping an APK. The Worker renders listing pages and Open Graph tags on each request. Supabase migration `20261207002453_public_listing_share.sql` installs the anonymous read-only RPC with an explicit public projection and the existing listing visibility policies.

Build with Node.js and ImageMagick 6 using `node web/build.mjs`. Test with `node --test web/worker.test.mjs`. The build creates the Sites Worker artifact in `web/dist`. Publish to the Sites project in `web/.openai/hosting.json`.

The Android association uses the release certificate fingerprint. The signed APK workflow compares each build to releases 1.3.10 and 1.1.8 before publishing. The iOS app includes the associated domain entitlement. To complete Apple's association, set `IOS_TEAM_ID` on the Worker to the Apple application identifier prefix used by the signed iOS build, and sign an iOS build with the entitlement. Set `IOS_APP_STORE_ID` once an iOS listing is available to enable the App Store button.

The public page stays on HTTPS. Android Chrome can open the verified listing in the app through a user-initiated intent whose fallback is the same listing in the selected language. Embedded browsers can display the HTTPS listing when they keep navigation inside their web view.

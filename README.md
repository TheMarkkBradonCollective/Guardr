# Guardr

**Anytime. Anywhere. Security, When You Need It.**

Guardr is an independent contractor marketplace connecting licensed security professionals with clients who need security services.

**Live app (beta):** [https://guardr.themarkkbrandoncollective-2d9.workers.dev](https://guardr.themarkkbrandoncollective-2d9.workers.dev) — Cloudflare Worker + Neon Postgres until a custom domain is attached.

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite 6, Tailwind 4, Base Web |
| API | Cloudflare Worker (`worker/`), Hono, `@neondatabase/serverless` |
| Database | Neon PostgreSQL (`guardr`), schema in `db/neon-schema.sql` |
| Auth | PBKDF2 + JWT (`JWT_SECRET`), `users` table |
| Files | Cloudflare R2 bucket `guardr-files` |
| Payments | Stripe Connect |
| Android | Capacitor 7 — WebView loads the Worker origin |

Historical Supabase/Vercel schema reference: `docs/legacy/complete_schema_setup.sql`.

## Run locally

```bash
npm install
cp .env.example .dev.vars   # Wrangler secrets (DATABASE_URL, JWT_SECRET, …)
npm run db:schema:generate  # after editing legacy schema
npm run db:neon:apply       # direct Neon URL — empty DB only
npm run db:seed             # STAFF_ADMIN_PASSWORD + NEON_DATABASE_URL_UNPOOLED
npm run dev                 # wrangler dev (API + Vite dist assets)
```

Client env for builds:

```env
VITE_APP_URL=https://guardr.themarkkbrandoncollective-2d9.workers.dev
```

## Deploy Worker (no DNS change)

```bash
npm run build
wrangler secret put DATABASE_URL
wrangler secret put JWT_SECRET
# … Stripe, VAPID, CRON_SECRET — see .env.example
npm run worker:dry-run
wrangler deploy
```

Details: **[docs/CLOUDFLARE-NEON-MIGRATION.md](docs/CLOUDFLARE-NEON-MIGRATION.md)**, **[docs/DEPLOYMENT-GUARDR-CO.md](docs/DEPLOYMENT-GUARDR-CO.md)** (updated for Worker hosting).

## Android APKs

Four independent applications, each with its own package, icon, and artifact:

| App | Package | Artifact |
|-----|---------|----------|
| Guardr Client | `com.tmbcworks.guardr.client` | `Guardr-Client.apk` |
| Guardr Guard | `com.tmbcworks.guardr.guard` | `Guardr-Guard.apk` |
| Guardr Staff | `com.tmbcworks.guardr.staff` | `Guardr-Staff.apk` |
| Guardr Messenger | `com.tmbcworks.guardr.messenger` | `Guardr-Messenger.apk` |

`Guardr-All-APKs.zip` contains all four. Build against the Worker URL:

```bash
VITE_APP_URL=https://guardr.themarkkbrandoncollective-2d9.workers.dev npm run android:apk:all
npm run apk:verify   # inspects package ids, labels, versions, distinct bytes, zip contents
```

CI: [.github/workflows/cf-android-release.yml](.github/workflows/cf-android-release.yml) on `main` — see **[docs/ANDROID-APK.md](docs/ANDROID-APK.md)** and the four-app audit in **[docs/FOUR-APPS-RELEASE-AUDIT.md](docs/FOUR-APPS-RELEASE-AUDIT.md)**.

## Docs

- [Product guide](docs/guardr.md)
- [Design patterns](docs/design-patterns.md)
- [Neon database](docs/NEON-MIGRATION.md)
- [Google Play](docs/GOOGLE-PLAY.md)

## Verify

```bash
npm run lint && npm test && npm run build && npm run worker:dry-run
```

## Four applications

| App | Package | Artifact | Launcher |
| --- | --- | --- | --- |
| Guardr Client | `com.tmbcworks.guardr.client` | `Guardr-Client.apk` | Guardr Client |
| Guardr Guard | `com.tmbcworks.guardr.guard` | `Guardr-Guard.apk` | Guard |
| Guardr Staff | `com.tmbcworks.guardr.staff` | `Guardr-Staff.apk` | Staff |
| Guardr Messenger | `com.tmbcworks.guardr.messenger` | `Guardr-Messenger.apk` | Messenger |

```bash
npm run android:apk:all   # build all four + zip, then verify package/label/hash
npm run apk:verify        # re-check existing artifacts (no rebuild)
npm run apk:publish       # upload to R2 and verify every public URL (needs CF secrets)
```

Messenger covers conversation search, image and file attachments, unread counts, the three role
community channels, multi-guard job chats and push routing to the Messenger subscription. Attachments
are validated server-side against the sender's own file namespace; see
`docs/FOUR-APPS-RELEASE-AUDIT.md` §8 for the verification log and the remaining blockers.

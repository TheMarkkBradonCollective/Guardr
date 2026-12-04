# Four applications — separation, release audit and testing report

Date: 2026-12-04 · Branch: `main` (worktree `freebuff/8887397fd285aa0ecd425518`) · Version: 1.1.1 (Client/Guard/Staff), 1.1.2 (Messenger)

This is an implementation audit. Every claim below was checked against the source and, where marked, the built artifacts.

## 1. What the platform actually is

| Layer | Reality in the repository |
|-------|---------------------------|
| Frontend | React 19 + Vite, one web bundle, four product shells selected by path/bake |
| API | Cloudflare Worker (`worker/app.ts`, Hono) with `@neondatabase/serverless` |
| Database | Neon PostgreSQL, schema `db/neon-schema.sql`; one shared schema for all roles |
| Auth | PBKDF2 password hash + signed JWT; identity re-read from the DB per request |
| Files | R2 (`guardr-files`) through `worker/routes/files.ts` |
| Android | Capacitor 7, `server.url` loads the Worker origin, one Gradle project, product flavors + `-PguardrProductApp` |
| Product identity | `src/lib/productApps.ts`, `src/lib/platform/appExperience.ts`, `src/lib/messengerCompanion.ts` |

Product shells already existed: Client (`/client`), Guard (`/guard`), Staff (`/staff`), Messenger (`/messenger`, a constrained companion), plus the public website/account shell. Messenger restricts routes to messages, support, settings, profile and guide (`constrainRouteToMessenger`), so it is not a second operational dashboard.

## 2. What already worked (preserved, not rebuilt)

- **Server-side authorization.** `lib/auth/requestIdentity.ts` verifies the bearer JWT, refuses revoked tokens, re-reads the account row, checks the email matches, refuses `user_status = 'blocked'`, and derives the platform role from the database. Client-sent roles are never trusted. `/api/*` resolves this once in `worker/app.ts`.
- **Staff tier enforcement.** `worker/security/staffRules.ts` gates approval columns at Moderator, account/job destruction and staff creation at Administrator, money columns and the payments ledger to finance, payment/fee/payout settings to Founder/Owner — compared against stored rows, not the frontend.
- **Messaging privacy.** `lib/http/routes/messages/{clients,guards,staff}.ts` resolve the caller identity and check participation; group-chat deletion has its own rank rule (`chatDeleteAuth.ts`).
- **Role applications.** Distinct applicationIds, launcher labels, generated icons, splash chrome, and per-role routes.
- **Messenger companion** works for all three roles, with role-aware inboxes and support.

## 3. Defects found

1. **Four downloads, one file.** `src/lib/githubApkRelease.ts` set `GITHUB_CLIENT_APK`, `GITHUB_GUARD_APK`, `GITHUB_STAFF_APK`, `GITHUB_MESSENGER_APK`, `GITHUB_ALL_APKS_ZIP` all to `…/guardr/latest.apk` — the *combined* `com.tmbcworks.guardr` package. "Download Guard" installed a different application, and the in-app "Install update" reinstalled the combined package instead of updating the running one.
2. **Messenger missing from the ZIP.** `scripts/build-android-apk-all.mjs` collected only the three role APKs into `Guardr-All-APKs.zip` and logged "Messenger (companion, not in zip)".
3. **Messenger had no native identity.** `NATIVE_APPLICATION_IDS`, `NATIVE_URL_SCHEMES` and `parseBakedNativeProductApp` omitted `com.tmbcworks.guardr.messenger`; the manifest had no `guardr-messenger` scheme, no `/messenger` https path, and no `<queries>` entry for the package.
4. **The baked identity never reached the running app.** APKs use Capacitor `server.url`, so the locally baked `assets/public/native-product-app.js` never executes. `window.__GUARDR_NATIVE_PRODUCT_APP__` stayed empty in real installs; only the e2e harness set it. Every APK therefore fell back to the website product shell, and the update URL could not be chosen per app.
5. **Every APK claimed every app's links.** The checked-in `AndroidManifest.xml` declared all four schemes and all https paths, so Guard could be offered for `guardr-client://` or `/client`.
6. **Release workflow could not run on `main`.** `.github/workflows/cf-android-release.yml` triggered on `cloudflare-neon-migration`, published a fixed tag `v1.1.0-cf-beta`, never verified the artifacts, and had no R2 upload step even though every download constant points at the R2 bucket.
7. **Version metadata lied.** `public/download/version.json` had `apkApps` with three identical `latest.apk` URLs, no Messenger entry, and no per-app version data; `lib/appVersion.generated.ts` had no Messenger version.
8. **Download UI.** Messenger was a bare ghost link; cards showed no purpose text and no per-app version; the ZIP was not offered anywhere.

## 4. What changed

| Area | Change |
|------|--------|
| `src/lib/githubApkRelease.ts` | One artifact per app (`Guardr-Client.apk`, `-Guard`, `-Staff`, `-Messenger`), `APK_APPLICATION_IDS`, `APK_RELEASE_PRODUCTS` with purpose copy, `apkUrlForProductApp`. `latest.apk` remains only for the combined legacy package. |
| `src/lib/downloadVersionTypes.ts`, `src/lib/bundledDownloadManifest.ts` | `apkApps` for all four + `apkAppReleases` (version, versionCode, file, url); bundled manifest no longer points the ZIP at an APK. |
| `scripts/generate-download-version.mjs` | Writes distinct `apkApps`, per-app releases, the ZIP URL, and Messenger version constants. |
| `src/lib/productApps.ts` | `NativeProductAppId` (incl. `messenger`), Messenger application id and scheme, `productAppFromApplicationId`, `bakedNativeProductAppId`. |
| `src/lib/platform/nativeProductIdentity.ts` (new) | Resolves the running app from `App.getInfo().id` before first render and sets the baked identity. |
| `src/main.tsx` | Boot awaits product identity before surface preload and render. |
| `src/lib/platform/apkUpdate.ts` | `apkDownloadUrlForCurrentApp` — the update installs this app's artifact. |
| `src/components/app/AppDownloadScreen.tsx` | Four product cards with purpose, per-app version, own download file; Messenger promoted to a first-class card; all-APKs ZIP offered when device policy allows; the native card names the running app and compares against its own release. |
| `scripts/android-role-build.mjs` | Per-app `AndroidManifest.xml` deep-link patch (scheme + https paths) applied for each assemble and restored afterwards. |
| `android/app/src/main/AndroidManifest.xml` | Added `guardr-messenger`, `/messenger` paths, Messenger package query for the combined package. |
| `scripts/build-android-apk-all.mjs` | Messenger included in `apkPaths` (so in the ZIP), stale ZIP removed, artifact verification run as part of the build. |
| `scripts/verify-apk-artifacts.mjs` (new) | Fails unless the four APKs exist, are APK containers, carry the expected package name (aapt2 when available), are byte-distinct, and the ZIP contains all four. Wired as `npm run apk:verify` and into the build. |
| `.github/workflows/cf-android-release.yml` | Runs on `main`, tags `v<version>-apps`, verifies artifacts, uploads to R2 when `CLOUDFLARE_API_TOKEN` is set, publishes all five files plus `version.json`. |
| `public/download/index.html` | Names all four apps with their purposes (still gated: no public APK hrefs), per-app update link in the native shell. |
| `public/apps/index.html` (new) | Showcase page for the four applications: purpose, capabilities, interface previews, artifact names, and the one-platform guarantees. |
| `docs/ANDROID-APK.md` | Rewritten for the four-artifact pipeline, identity, deep links, verification and CI. |

## 5. Verification performed

Commands run in this environment (Node 24, Temurin JDK 21, Android SDK 35, Gradle 8.11.1):

```
npx tsc --noEmit                                   → 0 errors
node --import tsx --test <product/download tests>   → 40 pass, 0 fail
npm test                                           → 1139 pass, 2 fail (see §6)
npm run build                                      → success
npm run android:apk:all                            → exit 0
node scripts/verify-apk-artifacts.mjs              → pass
```

Artifact inspection (`aapt2 dump badging`, `apksigner`, `unzip`):

| File | Package | Label | Version | Signature | SHA-256 (first 12) |
|------|---------|-------|---------|-----------|--------------------|
| Guardr-Client.apk | `com.tmbcworks.guardr.client` | Customer | 1.1.1 (1101) | Android Debug | `8193be426504` |
| Guardr-Guard.apk | `com.tmbcworks.guardr.guard` | Guard | 1.1.1 (1101) | Android Debug | `d5ae2a71e160` |
| Guardr-Staff.apk | `com.tmbcworks.guardr.staff` | Staff | 1.1.1 (1101) | Android Debug | `2702b3b38828` |
| Guardr-Messenger.apk | `com.tmbcworks.guardr.messenger` | Messenger | 1.1.2 (233) | Android Debug | `6fadb429cb6c` |
| Guardr-All-APKs.zip | — | — | — | — | contains all four files |
| guardr.apk (combined) | `com.tmbcworks.guardr` | Guardr | 1.1.1 (1101) | Android Debug | — |

Per-app deep links read back from the built manifests: Client claims `guardr-client` + `/client`, `/account`, `/app/client`; Guard `guardr-guard` + `/guard`, `/app/guard`; Staff `guardr-staff` + `/staff`, `/dispatch`, `/app/staff`; Messenger `guardr-messenger` + `/messenger`. Sibling schemes appear only inside `<queries>` (package visibility), not as handled intents.

Icons and splash are generated per app and differ (`generate-android-icons.mjs --productApp=<app>`): all four launcher and splash files hash differently. Baked identity inside each APK is `client` / `guard` / `staff` / `messenger`; the combined package is empty.

## 6. Not verified — remaining blockers

1. **R2 upload not performed.** The four per-app URLs currently return HTTP 404: only `…/guardr/latest.apk` exists in the bucket. Publishing needs `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` (and optionally `R2_APK_BUCKET`); the new workflow step does the upload. Until it runs, the four download buttons point at correct-but-empty paths.
2. **No live backend in this environment.** There is no `DATABASE_URL`/`JWT_SECRET`/Neon instance, so seeded accounts (Client personal/business/security-company, Guard pending/approved/active/suspended, six staff tiers, three Messenger logins), cross-role messaging, permission enforcement and notification routing were **not** exercised. The unit-level authorization tests (`worker/security/round4-7`) pass.
3. **No Android device or emulator.** Installability side by side, first-launch routing, push, GPS/camera permissions and in-app update were not run on hardware. Only package/label/version/signature/manifest inspection was possible.
4. **Playwright e2e not run.** The suite needs a live Worker + database and installed browsers; not available here.
5. **Two pre-existing unit failures** in `scripts/field-test-report.test.mjs` and `scripts/field-test-start-chat.test.mjs`: `scripts/field-test-lib.mjs` writes to the hard-coded `/opt/cursor/artifacts/…` path and hits `EACCES` on this host. Unrelated to these changes.
6. **Messenger feature gaps versus the brief.** Conversation search and image/file sharing are not implemented in the message UI (`ChatThreadPanel` and the three inbox panels have no search or attachment controls; the message model has no attachment field). Push, unread counts, role-aware inboxes, support threads and job chats do exist. These need a schema addition, R2 upload wiring and UI work, plus a live backend to test — deliberately not half-built here.
7. **Client account-type differentiation** exists in data and copy (personal/business/security-company capabilities in `src/lib/clientType.ts`, `clientCapabilities.ts`, `clientProductModules.ts`), but was not visually verified.
8. **Launcher label** for the client application is `Customer` (existing product terminology), while the artifact, package and download card are `Guardr Client` / `Guardr-Client.apk`.

## 7. How to finish the release

```bash
# CI (recommended): add CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID secrets,
# then run the "Guardr Android Release (four apps)" workflow on main.
# It builds, verifies, uploads to R2, and publishes the GitHub Release.

# Local rebuild (artifacts land in public/download):
export ANDROID_HOME="$HOME/Android/Sdk"
export JAVA_HOME=/path/to/jdk-21
ALLOW_APK_WITHOUT_FCM=1 npm run android:apk:all
npm run apk:verify
```

Then run the field test against a seeded database: `npm run db:seed`, `npm run db:seed:qa`, `npm run test:e2e:auth`.

## 8. Post-build completion pass (December 4, 2026)

This pass continued from the four-app build instead of restarting it.

### 8.1 Client launcher branding

- Gradle now writes `app_name` / `title_activity_main` = **Guardr Client** for the client assemble
  (`android/app/build.gradle`), so the launcher, recents card and installer all say Guardr Client.
- `PRODUCT_APP_NAMES` / `productAppName()` in `src/lib/productApps.ts` name the app everywhere it is
  named as an app (open-app CTA, "you need the app" copy, Messenger companion bar).
- **`PRODUCT_APP_LABELS.client` stays `Customer`** — Customer account, Customer chat and staff
  "Customers" rosters are account terminology and were left alone.
- Verified on the built binary with `aapt2 dump badging`:
  `package: name='com.tmbcworks.guardr.client'` and `application-label:'Guardr Client'`.
- `scripts/verify-apk-artifacts.mjs` now asserts that label, so a regression fails the build.

### 8.2 Messenger

| Capability | Implementation | Enforcement |
| --- | --- | --- |
| Conversation search | `src/lib/conversationSearch.ts`, search field in the Client / Guard / Staff inboxes | client-side over rows already authorized for that viewer |
| Image sharing + file attachments | `lib/chatAttachments.ts`, `lib/http/routes/messages/attachments.ts`, upload via `/api/files/upload` (R2), rendered in `ChatThreadPanel` | Worker re-validates: key must sit under the **sender's** profile namespace, ≤15 MB, MIME normalised; non-images download, never render |
| Unread counts | `src/lib/unreadCounts.ts` + `useConversationReadState`, per-row pill and bold row | per account **per device**; opening a thread advances the mark, own messages never count |
| Group conversations | the three role community channels plus multi-guard job chats (client ↔ several guards) | existing channel-shape rules in `lib/jobChat.ts`, `lib/chatPermissions.ts` |
| Push routing | `lib/push/channel.ts` already routes `support_message`, `job_chat_message`, `staff_message`, `guard_message`, `client_message` to the Messenger subscription with a main-app fallback | covered by `lib/http/routes/_push/routing.test.ts`, `notificationChannel.test.ts` |
| Role permissions | `verifyStaffSession` / `verifyActiveGuardSession` / `verifyClientChatSession` re-read the account row before every read or write | server-side; hidden buttons are never the boundary |

Schema: `attachment_key/_name/_type/_bytes` added to `job_chat_messages`, `staff_messages`,
`guard_messages`, `client_messages` in `docs/legacy/complete_schema_setup.sql`, with matching
`ALTER TABLE ... ADD COLUMN IF NOT EXISTS` upgrades for existing databases, then regenerated into
`db/neon-schema.sql` with `npm run db:schema:generate`.

Not built: user-created ad-hoc groups (a new membership table plus an invite UI). Group messaging
already exists as the role channels and multi-guard job chats; inventing a second group model without
a database to test it against would have been unverified code, so it is listed as the remaining
Messenger gap rather than half-shipped.

### 8.3 Release plumbing

- `npm run apk:publish` (`scripts/publish-apk-r2.mjs`) uploads the four APKs, the ZIP and the combined
  package, then verifies **every** public URL (HEAD length must equal the local byte count, plus a
  byte-range GET). It refuses to report success otherwise.
- `Guardr-All-APKs.zip` (34 MB) now builds into `artifacts/apks/` instead of `public/download/`:
  Cloudflare Workers assets cap a single file at 25 MiB, so leaving it in `public/` made the Worker
  undeployable. `dist/download` dropped from 118 MB to 85 MB and contains only APKs under the cap.

### 8.4 Verification performed in this pass

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | 0 errors |
| `npm test` (full unit suite) | **1172 pass, 0 fail** (was 1139 pass, 2 fail) |
| Focused Messenger/schema/push tests | 126 pass |
| `npx playwright test` (public + four surfaces + installed-app auth) | **27 passed, 9 skipped** (the 9 are the authenticated QA matrix) |
| `npm run android:apk:all` | 4 APKs + ZIP built |
| `npm run apk:verify` | all four packages, labels, distinct hashes, ZIP contains 4 APKs |
| Launcher label in the binary | `application-label:'Guardr Client'` via `aapt2` |
| Showcase screenshots | captured from the running Worker build with Chromium (see `public/apps/screenshots/`) |

The two previously failing tests failed because `scripts/field-test-lib.mjs` wrote to the
hard-coded `/opt/cursor/artifacts/...`. Its default output directory is now
`os.tmpdir()/guardr-field-test`, still overridable with `GUARDR_FIELD_TEST_OUT`. No assertion changed.

### 8.5 Still blocked (not claimed as done)

1. **R2 publication.** No `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` exist in this environment
   (`wrangler whoami` → not authenticated). Live check of the public bucket:
   `Guardr-Client.apk`, `Guardr-Guard.apk`, `Guardr-Staff.apk`, `Guardr-Messenger.apk` and
   `Guardr-All-APKs.zip` all return **404**; only the legacy `latest.apk` returns 206. Nothing is
   published until those secrets are set and `npm run apk:publish` prints four verified URLs.
2. **Authenticated end-to-end tests and the seeded role matrix.** They need `QA_DATABASE_URL` (and
   `QA_JWT_SECRET`) from a QA Neon branch; without it Playwright skips all 9 authenticated tests and
   `npm run test:e2e:auth` exits at its guard.
3. **Android device testing.** No emulator (no KVM) or device is attached, so install,
   side-by-side installation, deep-link routing, push delivery and in-app update are **not** verified
   on hardware. Only the APK contents are verified.
4. **Signed-in screenshots.** Role screens sit behind activation and no database is configured here,
   so the showcase uses real screenshots for the public/sign-in/download surfaces and keeps its
   in-app miniatures explicitly labelled "interface preview".

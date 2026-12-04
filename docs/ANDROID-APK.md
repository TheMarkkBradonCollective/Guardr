# Android APKs — four independent applications

APKs are Capacitor shells that load the Guardr UI from the **Cloudflare Worker** origin (not guardr.co or Vercel). Each of the four applications is a separate installable package with its own identity.

## The four applications

| App | Package name | Artifact | Launcher label | Purpose |
|-----|--------------|----------|----------------|---------|
| Guardr Client | `com.tmbcworks.guardr.client` | `Guardr-Client.apk` | Customer | Hire coverage, manage locations, track guards, review reports, pay |
| Guardr Guard | `com.tmbcworks.guardr.guard` | `Guardr-Guard.apk` | Guard | Shifts, GPS check-in, patrols, incidents, earnings |
| Guardr Staff | `com.tmbcworks.guardr.staff` | `Guardr-Staff.apk` | Staff | Operations, approvals, people, finance, audit by staff tier |
| Guardr Messenger | `com.tmbcworks.guardr.messenger` | `Guardr-Messenger.apk` | Messenger | Messages and support for Client, Guard, and Staff accounts |

`Guardr-All-APKs.zip` contains all four. `latest.apk` is the combined legacy package (`com.tmbcworks.guardr`) kept for existing installers.

All four packages install side by side: installing one never replaces another.

## Where the files are published

One R2 prefix, one file per application (`src/lib/githubApkRelease.ts`):

```
https://pub-07d688bf950545ddba9025a723c0798e.r2.dev/guardr/
  Guardr-Client.apk
  Guardr-Guard.apk
  Guardr-Staff.apk
  Guardr-Messenger.apk
  Guardr-All-APKs.zip
  latest.apk            (combined legacy package)
```

`public/download/version.json` carries the same paths in `apkApps`, plus per-app version metadata in `apkAppReleases`. The in-app update button installs the artifact for the app that is running (resolved from the installed package name), not a shared file.

## Identity, icons, splash, deep links

Built by `scripts/build-android-apk-all.mjs` → `scripts/android-role-build.mjs` for each app:

- **applicationId** and version come from Gradle (`-PguardrProductApp=<app>`).
- **Launcher icon and splash** from `scripts/generate-android-icons.mjs --productApp=<app>`.
- **Status bar / splash chrome** patched into `capacitor.config.json` for the assemble.
- **Deep links**: the manifest is rewritten for the assemble so each app claims only its own links:
  - Client — `guardr-client://`, `/client`, `/account`, `/app/client`
  - Guard — `guardr-guard://`, `/guard`, `/app/guard`
  - Staff — `guardr-staff://`, `/staff`, `/dispatch`, `/app/staff`
  - Messenger — `guardr-messenger://`, `/messenger`
  - The combined package keeps every scheme and path.
- **Runtime identity**: role APKs load the Worker origin, so the locally baked `native-product-app.js` does not run. `src/lib/platform/nativeProductIdentity.ts` resolves the running app from `App.getInfo().id` before React's first render and sets `window.__GUARDR_NATIVE_PRODUCT_APP__`.

## Build locally

```bash
export ANDROID_HOME="$HOME/Android/Sdk"     # or any installed SDK
export JAVA_HOME=/path/to/jdk-21
export VITE_APP_URL=https://guardr.themarkkbrandoncollective-2d9.workers.dev
ALLOW_APK_WITHOUT_FCM=1 npm run android:apk:all
```

Outputs land in `public/download/`. `ALLOW_APK_WITHOUT_FCM=1` is only for local builds without Firebase; CI supplies `GOOGLE_SERVICES_JSON`.

## Verify a release

```bash
node scripts/verify-apk-artifacts.mjs
```

It fails unless all four APKs exist in `public/download`, are real APK/ZIP containers, carry the expected package name (read with `aapt2` when build-tools are installed), are byte-distinct from each other, and `Guardr-All-APKs.zip` contains all four files.

## CI

`.github/workflows/cf-android-release.yml` runs on `main` (and manual dispatch):

1. builds the four APKs plus the ZIP,
2. runs `verify-apk-artifacts.mjs`,
3. uploads each artifact to R2 (`CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` secrets, bucket from the `R2_APK_BUCKET` repository variable, default `guardr-files`),
4. publishes a GitHub Release tagged `v<version>-apps` with all five files and `version.json`.

Without the Cloudflare secrets the R2 upload step is skipped; the GitHub Release still publishes.

## Firebase / FCM

Native push requires `google-services.json` (or `GOOGLE_SERVICES_JSON` in CI). Each application package must have its own Firebase Android app entry; `scripts/android-role-build.mjs` patches the package name in `google-services.json` for each assemble and restores it afterwards.

## Play Store

See [GOOGLE-PLAY.md](./GOOGLE-PLAY.md). Play builds use the same `VITE_APP_URL` Worker origin and the `play` product flavor.

## Publishing the four apps to R2

The public download host is `https://pub-07d688bf950545ddba9025a723c0798e.r2.dev/guardr/`.
Artifacts are uploaded with one command:

```bash
export CLOUDFLARE_API_TOKEN=...        # Workers R2 Storage:Edit
export CLOUDFLARE_ACCOUNT_ID=...
npm run android:apk:all                # build + verify locally
npm run apk:publish                    # upload, then verify every public URL
```

`apk:publish` does not print success unless each URL returns the exact byte length of the local
artifact (HEAD) and answers a byte-range GET. Until then the URLs return 404 and no download may be
announced.

### Where the artifacts live

| Artifact | Path | Why |
| --- | --- | --- |
| `Guardr-Client.apk` … `Guardr-Messenger.apk` | `public/download/` | served by the Worker and by R2 |
| `Guardr-All-APKs.zip` | `artifacts/apks/` | 34 MB — above the 25 MiB per-file limit for Workers assets |
| combined `guardr.apk` | `public/download/` | legacy installers only |

### Launcher names

| App | `applicationId` | Launcher label |
| --- | --- | --- |
| Client | `com.tmbcworks.guardr.client` | **Guardr Client** |
| Guard | `com.tmbcworks.guardr.guard` | Guard |
| Staff | `com.tmbcworks.guardr.staff` | Staff |
| Messenger | `com.tmbcworks.guardr.messenger` | Messenger |

"Customer" remains the in-product account word (Customer account, Customer chat) and is no longer the
client app's launcher name. `npm run apk:verify` fails if the label or package drifts.

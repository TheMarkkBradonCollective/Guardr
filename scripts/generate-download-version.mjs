#!/usr/bin/env node
/**
 * Single source of truth for web + APK versions on the download page and MBC App Market catalog.
 * Writes public/download/version.json, public/version.json, APK QR code, and syncs android/app/build.gradle.
 */
import { createHash } from 'node:crypto';
import { copyFile, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import QRCode from 'qrcode';

const ROOT = process.cwd();
const WORKER_ORIGIN = 'https://guardr.themarkkbrandoncollective-2d9.workers.dev';
const R2_APK_BASE = 'https://pub-07d688bf950545ddba9025a723c0798e.r2.dev/guardr';
/** File names must match scripts/build-android-apk-all.mjs and src/lib/githubApkRelease.ts. */
const APK_FILES = {
  client: 'Guardr-Client.apk',
  guard: 'Guardr-Guard.apk',
  staff: 'Guardr-Staff.apk',
  messenger: 'Guardr-Messenger.apk',
  all: 'Guardr-All-APKs.zip',
  combined: 'latest.apk',
};
const apkUrl = (file) => `${R2_APK_BASE}/${file}`;
/** Combined package kept for existing installers and the MBC App Market entry. */
const R2_APK_URL = apkUrl(APK_FILES.combined);
const APK_DIRECT_URL = R2_APK_URL;
const APK_SLUG = 'guardr';
const MBC_APK_PATH = `public/${APK_SLUG}.apk`;
const DOWNLOAD_APK_PATH = 'public/download/guardr.apk';

const RELEASE_NOTES = {
  '1.1.1':
    'Cloudflare Worker + Neon build (com.tmbcworks.guardr 1.1.1, versionCode 1101) — the APK published at the R2 download link. Web, /api/health, and download metadata now report the same version.',
  '1.0.135':
    'Firebase Cloud Messaging enabled for Guardr and Messenger Android builds (guardr-tmbc). Native push registers on launch when permission is granted; Worker reads FCM_SERVICE_ACCOUNT_JSON at runtime.',
  '1.1.0':
    'Neon Postgres + Cloudflare Worker backend, JWT auth, R2 uploads, GitHub Release APKs (v1.1.0-cf-beta). API at guardr.themarkkbrandoncollective-2d9.workers.dev.',
  '1.0.134':
    'Audit hardening (account shell gate, device role blocks on sign-in). User manuals and Guide for app-first + deployment checklist. Single Guardr PWA (/manifest.json) — no per-role home-screen manifests. PWA cache bust; web/APK versionCode 234.',
  '1.0.133':
    'Device policy: one device id, one Guardr account, one role app (Messenger exempt); block cross-role APK downloads. Full Supabase schema sync (guard suggestions, Finance side_role, crew coordination removed). PWA cache bust and aligned web/APK version metadata.',
  '1.0.132':
    'Issue backlog fixes: staff control center labels, staff signup requested-role picker, Founder staff cap editor, /client/sites routing, role-filtered APK downloads, SLA approval metric, guard card expiry collection, client credential verify fix — Customer/Guard stay app-first in browser.',
  '1.0.131':
    'Staff platform and auth now say Customer(s) everywhere; sidebar create buttons removed with add actions restored on Management and Credentials pages.',
  '1.0.130':
    'UI terminology: guards see customer labels on shifts; staff ops see hiring accounts instead of clients; auth uses personal/business account wording. Internal client role unchanged.',
  '1.0.129':
    'Full platform release: CI-built sideload APK and Play AAB; web + PWA alignment for Aug 18 session (roster tabs, staff activation, client credentials, SQL catch-up).',
  '1.0.128':
    'Consolidated Supabase SQL catch-up snippet for Aug 18 session (client types, credentials, staff ID bounce).',
  '1.0.127':
    'Staff activation fixes: approved hires locked to activation; management stays approved until Profile ID upload; client credential library moved to Permissions; Android APK+AAB CI.',
  '1.0.126':
    'Staff roster tabs: Clients Personal/Business, Guards armed class, Staff role tabs; Management page for Manager+; status sub-filters on every roster; job posting review moved to Permissions.',
  '1.0.125':
    'Mobile hamburger drawer for all roles (guard, client, staff); notification bell and profile on the header right; map pages keep the shell header visible; three-surface UI sculpt (mobile, tablet, desktop ops layouts).',
  '1.0.124':
    'Personal vs Business client accounts (who hires and pays); separate platform fee tables by account and guard type; posted job prices stay frozen when fees change; staff ID bounce without photos; client credential library.',
  '1.0.123':
    'Fieldtest Staff chat start/end reports in plain English; Guardr-branded field-test operator; chat message delete (own messages + higher staff in group chats); Google Play release pipeline and printable manuals.',
  '1.0.122':
    'User manuals: each role is a standalone printable PDF; combined binder merges those same files in order.',
  '1.0.121':
    'Staff revenue-share raised to ~50% of platform fees with a tighter role ladder (Director ~11.1%, Founder ~11.9%).',
  '1.0.120':
    'Expanded user manuals: pay/payouts for guards, client costs, staff compensation, and contractor vs employee legal positioning.',
  '1.0.119':
    'Renamed all source files that contained uber in their names (gr-* CSS, mobility landing, GuardrDataTable, DirectTopHeader).',
  '1.0.118':
    'Removed third-party brand mentions from docs and comments; renamed design docs to design-patterns.md.',
  '1.0.117':
    'Homepage Download and Manuals links in nav and footer; PDF manuals on /manuals.',
  '1.0.116':
    'Print-ready PDF user manuals downloadable on website and in-app (Guide, Settings, pending screens); /manuals/*.pdf.',
  '1.0.115':
    'Staff onboarding (application, gov ID, Stripe payouts), staff pay on Payments (Prop 22 add-ons), signup clarity (Work at Guardr vs marketplace), guard timesheet read-only from clock audit.',
  '1.0.114':
    'Unified Payments page for guards, staff, and clients; guard profile Timesheet tab (read-only shift clock history).',
  '1.0.113': 'Desktop workbench alignment across staff, client, and guard pages; desktop workspace table splits and credentials fix.',
};

async function fileExists(relPath) {
  try {
    await stat(path.join(ROOT, relPath));
    return true;
  } catch {
    return false;
  }
}

async function sha256File(relPath) {
  const data = await readFile(path.join(ROOT, relPath));
  return createHash('sha256').update(data).digest('hex');
}

const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'));
const version = pkg.version || '1.0.0';
const numericVersion = version.split('-')[0];
const parts = numericVersion.split('.').map((part) => Number.parseInt(part, 10) || 0);
// Android versionCode: major*1000 + minor*100 + patch (1.1.1 → 1101, matching the published APK).
// Keep patch below 100 so codes always increase.
if ((parts[2] || 0) >= 100 || (parts[1] || 0) >= 10) {
  throw new Error(`Version ${version}: minor must be < 10 and patch < 100 for the Android versionCode scheme`);
}
const versionCode = parts[0] * 1000 + (parts[1] || 0) * 100 + (parts[2] || 0);

const cacheSlug = version.replace(/\./g, '-');
// Bump when precached brand assets change without an app version bump (the SW cache is
// cache-first for icons, so a new cache name is what evicts the old files from installed clients).
const CACHE_ASSET_REV = 'redesign-2';
const cacheName = `guardr-cache-v${cacheSlug}-${CACHE_ASSET_REV}`;

const messengerVersionName = '1.1.2';
const messengerVersionCode = 233;

const roleRelease = {
  version,
  versionCode,
  file: '',
  url: '',
};

const apkApps = {
  client: apkUrl(APK_FILES.client),
  guard: apkUrl(APK_FILES.guard),
  staff: apkUrl(APK_FILES.staff),
  messenger: apkUrl(APK_FILES.messenger),
};

const downloadManifest = {
  webVersion: version,
  apkVersion: version,
  apkVersionCode: versionCode,
  apkUrl: R2_APK_URL,
  apkDirectUrl: R2_APK_URL,
  appsZipUrl: apkUrl(APK_FILES.all),
  appsZipDirectUrl: apkUrl(APK_FILES.all),
  // One artifact per app — four download buttons must never share one file.
  apkApps,
  apkAppReleases: {
    client: { ...roleRelease, file: APK_FILES.client, url: apkApps.client },
    guard: { ...roleRelease, file: APK_FILES.guard, url: apkApps.guard },
    staff: { ...roleRelease, file: APK_FILES.staff, url: apkApps.staff },
    messenger: {
      version: messengerVersionName,
      versionCode: messengerVersionCode,
      file: APK_FILES.messenger,
      url: apkApps.messenger,
    },
  },
  updatedAt: new Date().toISOString(),
};

await writeFile(
  path.join(ROOT, 'public/download/version.json'),
  `${JSON.stringify(downloadManifest, null, 2)}\n`,
);

const qrPath = path.join(ROOT, 'public/download/apk-qr.png');
await QRCode.toFile(qrPath, APK_DIRECT_URL, {
  type: 'png',
  width: 320,
  margin: 2,
  color: { dark: '#000000', light: '#ffffff' },
});

let apkReady = false;
let apkFileSize = 0;
let apkSha256 = '';

if (await fileExists(DOWNLOAD_APK_PATH)) {
  await copyFile(path.join(ROOT, DOWNLOAD_APK_PATH), path.join(ROOT, MBC_APK_PATH));
  const apkStat = await stat(path.join(ROOT, MBC_APK_PATH));
  apkFileSize = apkStat.size;
  apkSha256 = await sha256File(MBC_APK_PATH);
  apkReady = apkFileSize > 0;
}

const releaseNotes =
  RELEASE_NOTES[numericVersion] ??
  `Guardr ${numericVersion} — security marketplace for clients, guards, and staff.`;

const catalogManifest = {
  webVersion: version,
  apk: {
    ready: apkReady,
    version: numericVersion,
    versionCode,
    url: R2_APK_URL,
    downloadName: `${APK_SLUG}-v${numericVersion}.apk`,
    fileSize: apkFileSize,
    sha256: apkSha256,
    releaseNotes,
  },
  updatedAt: downloadManifest.updatedAt,
};

await writeFile(
  path.join(ROOT, 'public/version.json'),
  `${JSON.stringify(catalogManifest, null, 2)}\n`,
);

const gradlePath = path.join(ROOT, 'android/app/build.gradle');
let gradle = await readFile(gradlePath, 'utf8');
gradle = gradle.replace(/def guardrVersionCode = \d+/, `def guardrVersionCode = ${versionCode}`);
gradle = gradle.replace(/def guardrVersionName = "[^"]+"/, `def guardrVersionName = "${version}"`);
gradle = gradle.replace(
  /def messengerVersionCode = \d+/,
  `def messengerVersionCode = ${messengerVersionCode}`,
);
gradle = gradle.replace(
  /def messengerVersionName = "[^"]+"/,
  `def messengerVersionName = "${messengerVersionName}"`,
);
await writeFile(gradlePath, gradle);

const swPath = path.join(ROOT, 'public/sw.js');
let sw = await readFile(swPath, 'utf8');
if (!/const CACHE_NAME = 'guardr-cache-v[^']+';/.test(sw)) {
  throw new Error('public/sw.js missing CACHE_NAME constant');
}
sw = sw.replace(/const CACHE_NAME = 'guardr-cache-v[^']+';/, `const CACHE_NAME = '${cacheName}';`);
await writeFile(swPath, sw);

const serviceWorkerPath = path.join(ROOT, 'public/service-worker.js');
const serviceWorker = `// Guardr service worker entry — push + offline shell (see sw.js for implementation)
// Bust import cache on each release: v${versionCode}
importScripts('/sw.js?v=${versionCode}');
`;
await writeFile(serviceWorkerPath, serviceWorker);

await writeFile(
  path.join(ROOT, 'lib/appVersion.generated.ts'),
  `// Generated by scripts/generate-download-version.mjs — do not edit.\nexport const APP_VERSION = '${version}';\nexport const APK_VERSION_CODE = ${versionCode};\nexport const MESSENGER_APP_VERSION = '${messengerVersionName}';\nexport const MESSENGER_APP_VERSION_CODE = ${messengerVersionCode};\n`,
);

console.log(`Download manifest: web/apk v${version} (code ${versionCode})`);
console.log(`MBC catalog: /version.json apk.ready=${apkReady} size=${apkFileSize}`);
if (apkReady) {
  console.log(`MBC APK: /${APK_SLUG}.apk sha256=${apkSha256.slice(0, 16)}…`);
}
console.log(`APK direct URL: ${APK_DIRECT_URL}`);
console.log(`APK QR code: public/download/apk-qr.png`);
console.log(`Service worker cache: ${cacheName}`);

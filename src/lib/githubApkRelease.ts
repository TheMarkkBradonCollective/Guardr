/**
 * Public R2 host for sideload APKs (Cloudflare beta track).
 *
 * Every product app ships its own artifact. Four download buttons must never
 * resolve to the same file: each APK has a distinct applicationId, launcher
 * icon, baked product identity, and version, so installing one must not
 * replace another.
 */

export const R2_APK_PUBLIC_BASE = 'https://pub-07d688bf950545ddba9025a723c0798e.r2.dev';

const R2_APK_PREFIX = `${R2_APK_PUBLIC_BASE}/guardr`;

/** The four independently installable Guardr applications. */
export type ApkProductId = 'client' | 'guard' | 'staff' | 'messenger';

/** Package names — one per application, all installable side by side. */
export const APK_APPLICATION_IDS: Record<ApkProductId, string> = {
  client: 'com.tmbcworks.guardr.client',
  guard: 'com.tmbcworks.guardr.guard',
  staff: 'com.tmbcworks.guardr.staff',
  messenger: 'com.tmbcworks.guardr.messenger',
};

/** Artifact file names written by scripts/build-android-apk-all.mjs. */
export const APK_ARTIFACT_FILES: Record<ApkProductId | 'all' | 'combined', string> = {
  client: 'Guardr-Client.apk',
  guard: 'Guardr-Guard.apk',
  staff: 'Guardr-Staff.apk',
  messenger: 'Guardr-Messenger.apk',
  all: 'Guardr-All-APKs.zip',
  /** Combined package (com.tmbcworks.guardr) kept for existing installers. */
  combined: 'latest.apk',
};

export function r2ApkUrl(file: string): string {
  return `${R2_APK_PREFIX}/${file}`;
}

export const GITHUB_CLIENT_APK = r2ApkUrl(APK_ARTIFACT_FILES.client);
export const GITHUB_GUARD_APK = r2ApkUrl(APK_ARTIFACT_FILES.guard);
export const GITHUB_STAFF_APK = r2ApkUrl(APK_ARTIFACT_FILES.staff);
export const GITHUB_MESSENGER_APK = r2ApkUrl(APK_ARTIFACT_FILES.messenger);
export const GITHUB_ALL_APKS_ZIP = r2ApkUrl(APK_ARTIFACT_FILES.all);

/** Combined legacy APK — also the MBC App Market catalog artifact. */
export const R2_APK_LATEST_URL = r2ApkUrl(APK_ARTIFACT_FILES.combined);

export const GITHUB_APK_RELEASE_REPO = 'TheMarkkBradonCollective/Guardr';

/** Kept for compatibility; downloads now come from R2, not GitHub Releases. */
export const GITHUB_APK_RELEASE_TAG = 'v1.1.0-cf-beta';

export const GITHUB_APK_RELEASE_LATEST = R2_APK_LATEST_URL;

export interface ApkReleaseProduct {
  id: ApkProductId;
  label: string;
  /** Full product name used in the website / release notes. */
  productName: string;
  /** Who the app is for and what it does — shown on every download surface. */
  purpose: string;
  tagline: string;
  file: string;
  url: string;
  applicationId: string;
}

const PRODUCTS: Record<ApkProductId, ApkReleaseProduct> = {
  client: {
    id: 'client',
    label: 'Client',
    productName: 'Guardr Client',
    purpose: 'For customers hiring security coverage — post jobs, track guards, review reports, pay.',
    tagline: 'Hiring, coverage, and reports',
    file: APK_ARTIFACT_FILES.client,
    url: GITHUB_CLIENT_APK,
    applicationId: APK_APPLICATION_IDS.client,
  },
  guard: {
    id: 'guard',
    label: 'Guard',
    productName: 'Guardr Guard',
    purpose: 'For independent security contractors in the field — shifts, check-in, patrols, reports, pay.',
    tagline: 'Shifts, check-in, and field work',
    file: APK_ARTIFACT_FILES.guard,
    url: GITHUB_GUARD_APK,
    applicationId: APK_APPLICATION_IDS.guard,
  },
  staff: {
    id: 'staff',
    label: 'Staff',
    productName: 'Guardr Staff',
    purpose: 'For Guardr employees and management — operations, people, approvals, finance, audit.',
    tagline: 'Operations, people, and administration',
    file: APK_ARTIFACT_FILES.staff,
    url: GITHUB_STAFF_APK,
    applicationId: APK_APPLICATION_IDS.staff,
  },
  messenger: {
    id: 'messenger',
    label: 'Messenger',
    productName: 'Guardr Messenger',
    purpose: 'For every Guardr user — messages, job chats, and support for Client, Guard, and Staff accounts.',
    tagline: 'Messages, support, and team chat',
    file: APK_ARTIFACT_FILES.messenger,
    url: GITHUB_MESSENGER_APK,
    applicationId: APK_APPLICATION_IDS.messenger,
  },
};

/** Role applications (Client, Guard, Staff) in install-card order. */
export const GITHUB_ROLE_APKS: readonly ApkReleaseProduct[] = [
  PRODUCTS.client,
  PRODUCTS.guard,
  PRODUCTS.staff,
];

export const GITHUB_MESSENGER_APP: ApkReleaseProduct = PRODUCTS.messenger;

/** All four applications, in the order the download surfaces present them. */
export const APK_RELEASE_PRODUCTS: readonly ApkReleaseProduct[] = [
  PRODUCTS.client,
  PRODUCTS.guard,
  PRODUCTS.staff,
  PRODUCTS.messenger,
];

/** Download URL for one product app (never falls back to another app's file). */
export function apkUrlForProductApp(app: ApkProductId): string {
  return PRODUCTS[app].url;
}

/** Artifact file name for one product app. */
export function apkFileForProductApp(app: ApkProductId): string {
  return PRODUCTS[app].file;
}

export function apkProduct(app: ApkProductId): ApkReleaseProduct {
  return PRODUCTS[app];
}

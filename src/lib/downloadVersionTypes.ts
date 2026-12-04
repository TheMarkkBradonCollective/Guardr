import type { ApkProductId } from './githubApkRelease';

/** Per-application release metadata — each APK tracks its own version. */
export interface ApkAppRelease {
  version: string;
  versionCode: number;
  file: string;
  url: string;
}

export interface DownloadVersionManifest {
  webVersion: string;
  apkVersion: string;
  apkVersionCode: number;
  /** Combined legacy APK (com.tmbcworks.guardr). */
  apkUrl: string;
  apkDirectUrl?: string;
  appsZipUrl?: string;
  appsZipDirectUrl?: string;
  /** One artifact per product app — never a shared file. */
  apkApps?: Partial<Record<ApkProductId, string>>;
  /** Version tracking for each product app. */
  apkAppReleases?: Partial<Record<ApkProductId, ApkAppRelease>>;
  updatedAt?: string;
}

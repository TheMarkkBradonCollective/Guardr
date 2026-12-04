import { APP_VERSION } from './appVersion';
import type { DownloadVersionManifest } from './downloadVersionTypes';
import {
  APK_ARTIFACT_FILES,
  GITHUB_ALL_APKS_ZIP,
  GITHUB_CLIENT_APK,
  GITHUB_GUARD_APK,
  GITHUB_MESSENGER_APK,
  GITHUB_STAFF_APK,
  R2_APK_LATEST_URL,
} from './githubApkRelease';
import {
  APK_VERSION_CODE,
  MESSENGER_APP_VERSION,
  MESSENGER_APP_VERSION_CODE,
} from '../../lib/appVersion.generated';

/** Version metadata baked into the APK — no guardr.co fetch required for day-to-day use. */
export function bundledDownloadVersionManifest(): DownloadVersionManifest {
  const versionCode = Number.parseInt(
    (import.meta as ImportMeta & { env?: Record<string, string> }).env?.VITE_APP_VERSION_CODE ?? '',
    10
  );
  const code = Number.isFinite(versionCode) ? versionCode : APK_VERSION_CODE;

  return {
    webVersion: APP_VERSION,
    apkVersion: APP_VERSION,
    apkVersionCode: code,
    apkUrl: R2_APK_LATEST_URL,
    apkDirectUrl: R2_APK_LATEST_URL,
    appsZipUrl: GITHUB_ALL_APKS_ZIP,
    appsZipDirectUrl: GITHUB_ALL_APKS_ZIP,
    apkApps: {
      client: GITHUB_CLIENT_APK,
      guard: GITHUB_GUARD_APK,
      staff: GITHUB_STAFF_APK,
      messenger: GITHUB_MESSENGER_APK,
    },
    apkAppReleases: {
      client: {
        version: APP_VERSION,
        versionCode: code,
        file: APK_ARTIFACT_FILES.client,
        url: GITHUB_CLIENT_APK,
      },
      guard: {
        version: APP_VERSION,
        versionCode: code,
        file: APK_ARTIFACT_FILES.guard,
        url: GITHUB_GUARD_APK,
      },
      staff: {
        version: APP_VERSION,
        versionCode: code,
        file: APK_ARTIFACT_FILES.staff,
        url: GITHUB_STAFF_APK,
      },
      messenger: {
        version: MESSENGER_APP_VERSION,
        versionCode: MESSENGER_APP_VERSION_CODE,
        file: APK_ARTIFACT_FILES.messenger,
        url: GITHUB_MESSENGER_APK,
      },
    },
  };
}

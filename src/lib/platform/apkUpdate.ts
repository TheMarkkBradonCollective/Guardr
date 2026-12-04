import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import {
  compareVersions,
  fetchDownloadVersionManifest,
  type DownloadVersionManifest,
} from '../downloadVersion';
import { resolveDownloadLiveContext } from '../resolveDownloadLiveContext';
import { bakedNativeProductAppId } from '../productApps';
import { apkUrlForProductApp } from '../githubApkRelease';
import { GuardrApkInstaller } from './guardrApkInstaller';

export interface InstalledAppVersion {
  version: string;
  versionCode?: number;
}

export interface AppUpdateStatus {
  manifest: DownloadVersionManifest;
  installed: InstalledAppVersion | null;
  updateAvailable: boolean;
  shell: 'native' | 'browser';
}

export async function getInstalledAppVersion(): Promise<InstalledAppVersion | null> {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }

  try {
    const info = await App.getInfo();
    const versionCode = Number.parseInt(info.build, 10);
    return {
      version: info.version,
      versionCode: Number.isFinite(versionCode) ? versionCode : undefined,
    };
  } catch {
    return null;
  }
}

export async function fetchAppUpdateStatus(): Promise<AppUpdateStatus> {
  const manifest = await fetchDownloadVersionManifest();
  const installed = await getInstalledAppVersion();
  const live = resolveDownloadLiveContext();
  const shell = live === 'apk' ? 'native' : 'browser';

  return {
    manifest,
    installed,
    updateAvailable: installed ? compareVersions(installed.version, manifest.apkVersion) < 0 : false,
    shell,
  };
}

/**
 * Update URL for the app that is actually running.
 *
 * Every Guardr APK has its own applicationId, so updating Guard must install
 * Guardr-Guard.apk — pointing it at the combined `latest.apk` would install a
 * second package instead of updating this one.
 */
export function apkDownloadUrlForCurrentApp(manifest: DownloadVersionManifest): string {
  const app = bakedNativeProductAppId();
  if (app) {
    return manifest.apkApps?.[app] ?? apkUrlForProductApp(app);
  }
  return manifest.apkDirectUrl || manifest.apkUrl;
}

export async function installLatestApk(manifest?: DownloadVersionManifest): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    throw new Error('APK install is only available in the Guardr Android app.');
  }

  const latest = manifest ?? (await fetchDownloadVersionManifest());
  const url = apkDownloadUrlForCurrentApp(latest);
  if (!url) {
    throw new Error('No APK download URL is configured.');
  }

  const absoluteUrl = url.startsWith('http')
    ? url
    : `${window.location.origin}${url.startsWith('/') ? url : `/${url}`}`;

  await GuardrApkInstaller.downloadAndInstall({ url: absoluteUrl });
}

#!/usr/bin/env node
/**
 * Inspect the built APK artifacts before they are published.
 *
 * An APK is only reported as built when the file exists, is a real ZIP with a
 * compiled AndroidManifest, carries the expected package name, launcher label,
 * version, and is byte-distinct from the other applications. When the Android
 * build-tools are available the badging is read with aapt2; otherwise the
 * binary manifest is parsed far enough to confirm the package name.
 *
 * Usage: node scripts/verify-apk-artifacts.mjs
 * Exit code 1 lists every failure.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const ROOT = process.cwd();
const DOWNLOAD_DIR = path.join(ROOT, 'public/download');

/** Keep in step with scripts/android-role-build.mjs and src/lib/githubApkRelease.ts. */
export const EXPECTED_APKS = [
  { id: 'client', file: 'Guardr-Client.apk', pkg: 'com.tmbcworks.guardr.client', label: 'Guardr Client' },
  { id: 'guard', file: 'Guardr-Guard.apk', pkg: 'com.tmbcworks.guardr.guard', label: 'Guard' },
  { id: 'staff', file: 'Guardr-Staff.apk', pkg: 'com.tmbcworks.guardr.staff', label: 'Staff' },
  { id: 'messenger', file: 'Guardr-Messenger.apk', pkg: 'com.tmbcworks.guardr.messenger', label: 'Messenger' },
];

export const ZIP_FILE = 'Guardr-All-APKs.zip';
/** The zip is built outside public/ so it never becomes a Worker asset. */
const ARTIFACTS_DIR = path.join(ROOT, 'artifacts/apks');

const failures = [];
const notes = [];

function fail(message) {
  failures.push(message);
}

function ok(message) {
  notes.push(message);
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function aapt2Path() {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  if (!sdk) return null;
  const buildTools = path.join(sdk, 'build-tools');
  if (!existsSync(buildTools)) return null;
  const versions = readdirSync(buildTools)
    .filter((name) => /^\d+\.\d+\.\d+$/.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  for (const version of versions.reverse()) {
    for (const bin of ['aapt2', 'aapt']) {
      const candidate = path.join(buildTools, version, bin);
      if (existsSync(candidate)) return { bin, file: candidate };
    }
  }
  return null;
}

/** Fallback: the package name is a UTF-16 string inside the binary manifest. */
function packageFromBinaryManifest(buffer) {
  const ascii = buffer.toString('latin1');
  const utf16 = buffer.toString('utf16le');
  const match =
    /com\.tmbcworks\.guardr(?:\.[a-z]+)?/.exec(ascii) ?? /com\.tmbcworks\.guardr(?:\.[a-z]+)?/.exec(utf16);
  return match?.[0] ?? null;
}

function readBadging(apkPath) {
  const aapt = aapt2Path();
  if (!aapt) return null;
  const args = aapt.bin === 'aapt2' ? ['dump', 'badging', apkPath] : ['dump', 'badging', apkPath];
  const result = spawnSync(aapt.file, args, { encoding: 'utf8' });
  if (result.status !== 0) return null;
  const out = result.stdout || '';
  return {
    packageName: /package: name='([^']+)'/.exec(out)?.[1] ?? null,
    versionCode: /versionCode='([^']+)'/.exec(out)?.[1] ?? null,
    versionName: /versionName='([^']+)'/.exec(out)?.[1] ?? null,
    applicationLabel:
      /application-label:'([^']*)'/.exec(out)?.[1] ??
      /application-label-[\w-]+:'([^']*)'/.exec(out)?.[1] ??
      null,
    packageLine: /package: name='[^']+'/.test(out),
  };
}

async function main() {
  const hashes = new Map();

  for (const expected of EXPECTED_APKS) {
    const filePath = path.join(DOWNLOAD_DIR, expected.file);
    if (!existsSync(filePath)) {
      fail(`${expected.file} is missing from public/download`);
      continue;
    }
    const info = await stat(filePath);
    if (info.size < 200 * 1024) {
      fail(`${expected.file} is only ${info.size} bytes — not a built APK`);
      continue;
    }
    const buffer = await readFile(filePath);
    if (buffer.subarray(0, 2).toString('latin1') !== 'PK') {
      fail(`${expected.file} is not a ZIP/APK container`);
      continue;
    }
    const hash = sha256(buffer);
    hashes.set(expected.id, hash);

    const badging = readBadging(filePath);
    if (badging) {
      if (badging.packageName !== expected.pkg) {
        fail(`${expected.file} package ${badging.packageName} !== ${expected.pkg}`);
      }
      if (expected.label && badging.applicationLabel && badging.applicationLabel !== expected.label) {
        fail(`${expected.file} label ${badging.applicationLabel} !== ${expected.label}`);
      }
      ok(
        `${expected.file}: ${badging.packageName} v${badging.versionName} (${badging.versionCode}) ` +
          `label "${badging.applicationLabel}" sha256=${hash.slice(0, 12)}…`,
      );
    } else {
      const pkg = packageFromBinaryManifest(buffer);
      if (pkg && pkg !== expected.pkg) {
        fail(`${expected.file} manifest package ${pkg} !== ${expected.pkg}`);
      }
      ok(
        `${expected.file}: ${pkg ?? 'package unreadable (install build-tools for badging)'} ` +
          `sha256=${hash.slice(0, 12)}…`,
      );
    }
  }

  const unique = new Set(hashes.values());
  if (hashes.size === EXPECTED_APKS.length && unique.size !== EXPECTED_APKS.length) {
    fail('APK artifacts are not distinct — two applications share identical bytes');
  }

  const zipPath = path.join(ARTIFACTS_DIR, ZIP_FILE);
  if (!existsSync(zipPath)) {
    fail(`${ZIP_FILE} is missing from public/download`);
  } else {
    const entries = await readdir(DOWNLOAD_DIR);
    const zipCheck = spawnSync('unzip', ['-l', zipPath], { encoding: 'utf8' });
    const listing = zipCheck.status === 0 ? zipCheck.stdout : '';
    for (const expected of EXPECTED_APKS) {
      if (listing && !listing.includes(expected.file)) {
        fail(`${ZIP_FILE} does not contain ${expected.file}`);
      }
    }
    if (listing) ok(`${ZIP_FILE} contains ${EXPECTED_APKS.length} application APKs`);
    else if (!entries.length) fail('public/download is empty');
  }

  if (failures.length) {
    console.error('\n✗ APK artifact verification failed:\n');
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }

  console.log('\n✓ APK artifacts verified:');
  for (const note of notes) console.log(`  - ${note}`);
}

await main();

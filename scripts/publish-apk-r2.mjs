#!/usr/bin/env node
/**
 * Publish the four Guardr APKs and the combined ZIP to the R2 bucket that
 * serves the download page, then verify every public URL.
 *
 * Required environment:
 *   CLOUDFLARE_API_TOKEN   token with Workers R2 Storage:Edit
 *   CLOUDFLARE_ACCOUNT_ID  account that owns the bucket
 * Optional:
 *   R2_APK_BUCKET          bucket name (default: guardr-files)
 *   R2_APK_PREFIX          key prefix    (default: guardr)
 *   R2_APK_PUBLIC_BASE     public bucket host used for verification
 *
 * Nothing is reported as published until an HTTP range request against the
 * public host returns the exact byte length of the local artifact.
 */
import { execFileSync } from 'node:child_process';
import { statSync, existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DOWNLOAD_DIR = path.join(ROOT, 'public/download');
/** The zip is built here, not in public/, so it never has to fit the 25 MiB asset cap. */
const ARTIFACTS_DIR = path.join(ROOT, 'artifacts/apks');
const BUCKET = process.env.R2_APK_BUCKET || 'guardr-files';
const PREFIX = (process.env.R2_APK_PREFIX || 'guardr').replace(/^\/+|\/+$/g, '');
const PUBLIC_BASE = (
  process.env.R2_APK_PUBLIC_BASE || 'https://pub-07d688bf950545ddba9025a723c0798e.r2.dev'
).replace(/\/$/, '');

const ARTIFACTS = [
  'Guardr-Client.apk',
  'Guardr-Guard.apk',
  'Guardr-Staff.apk',
  'Guardr-Messenger.apk',
  'Guardr-All-APKs.zip',
  // Combined legacy package kept for existing installers.
  'latest.apk',
];

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`✗ ${name} is not set.`);
    console.error('  Add it under Settings → Project settings → Secrets (or GitHub Actions secrets) and run again.');
    process.exit(2);
  }
  return value;
}

const token = requireEnv('CLOUDFLARE_API_TOKEN');
const accountId = requireEnv('CLOUDFLARE_ACCOUNT_ID');

const artifactPath = (file) =>
  file.endsWith('.zip') ? path.join(ARTIFACTS_DIR, file) : path.join(DOWNLOAD_DIR, file);

const missing = ARTIFACTS.filter((file) => !existsSync(artifactPath(file)));
if (missing.length > 0) {
  console.error(`✗ Missing local artifacts: ${missing.join(', ')}`);
  console.error('  Run `npm run android:apk:all` first.');
  process.exit(1);
}

const env = {
  ...process.env,
  CLOUDFLARE_API_TOKEN: token,
  CLOUDFLARE_ACCOUNT_ID: accountId,
};

for (const file of ARTIFACTS) {
  const local = artifactPath(file);
  const key = `${BUCKET}/${PREFIX}/${file}`;
  const bytes = statSync(local).size;
  console.log(`→ Uploading ${file} (${bytes} bytes) to ${key}…`);
  execFileSync(
    'npx',
    ['wrangler', 'r2', 'object', 'put', key, '--file', local, '--remote', '--content-type', contentType(file)],
    { cwd: ROOT, env, stdio: 'inherit' },
  );
}

let failures = 0;
for (const file of ARTIFACTS) {
  const url = `${PUBLIC_BASE}/${PREFIX}/${file}`;
  const expected = statSync(artifactPath(file)).size;
  const result = await verifyUrl(url, expected);
  if (result.ok) {
    console.log(`✓ ${file} — HTTP ${result.status}, ${result.bytes} bytes at ${url}`);
  } else {
    failures += 1;
    console.error(`✗ ${file} — ${result.reason} (${url})`);
  }
}

if (failures > 0) {
  console.error(`\n✗ ${failures} artifact(s) did not verify. Do not announce these downloads yet.`);
  process.exit(1);
}

console.log('\n✓ All four APKs plus the ZIP are published and verified.');

function contentType(file) {
  if (file.endsWith('.apk')) return 'application/vnd.android.package-archive';
  if (file.endsWith('.zip')) return 'application/zip';
  return 'application/octet-stream';
}

async function verifyUrl(url, expectedBytes) {
  try {
    const head = await fetch(url, { method: 'HEAD' });
    if (!head.ok) {
      return { ok: false, status: head.status, reason: `HTTP ${head.status} on HEAD` };
    }
    const length = Number(head.headers.get('content-length') ?? '0');
    if (length !== expectedBytes) {
      return {
        ok: false,
        status: head.status,
        bytes: length,
        reason: `content-length ${length} !== local ${expectedBytes}`,
      };
    }
    // Byte-range GET proves the object is actually served, not just HEAD-mapped.
    const range = await fetch(url, { headers: { range: 'bytes=0-1' } });
    if (range.status !== 206 && range.status !== 200) {
      return { ok: false, status: range.status, reason: `HTTP ${range.status} on range GET` };
    }
    return { ok: true, status: head.status, bytes: length };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'network error',
    };
  }
}

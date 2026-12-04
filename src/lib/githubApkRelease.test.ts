import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  APK_APPLICATION_IDS,
  APK_RELEASE_PRODUCTS,
  GITHUB_ALL_APKS_ZIP,
  GITHUB_CLIENT_APK,
  GITHUB_GUARD_APK,
  GITHUB_STAFF_APK,
  GITHUB_MESSENGER_APP,
  GITHUB_MESSENGER_APK,
  GITHUB_ROLE_APKS,
  R2_APK_LATEST_URL,
  apkFileForProductApp,
  apkUrlForProductApp,
} from './githubApkRelease.ts';

const R2_BASE = 'https://pub-07d688bf950545ddba9025a723c0798e.r2.dev/guardr';

describe('APK download URLs', () => {
  it('gives every application its own artifact', () => {
    assert.equal(GITHUB_CLIENT_APK, `${R2_BASE}/Guardr-Client.apk`);
    assert.equal(GITHUB_GUARD_APK, `${R2_BASE}/Guardr-Guard.apk`);
    assert.equal(GITHUB_STAFF_APK, `${R2_BASE}/Guardr-Staff.apk`);
    assert.equal(GITHUB_MESSENGER_APK, `${R2_BASE}/Guardr-Messenger.apk`);
    assert.equal(GITHUB_ALL_APKS_ZIP, `${R2_BASE}/Guardr-All-APKs.zip`);
  });

  it('never points two download buttons at one file', () => {
    const urls = APK_RELEASE_PRODUCTS.map((app) => app.url);
    assert.equal(new Set(urls).size, 4);
    assert.equal(new Set(APK_RELEASE_PRODUCTS.map((app) => app.file)).size, 4);
    assert.ok(urls.every((url) => !url.endsWith('/latest.apk')));
  });

  it('keeps the combined legacy package separately', () => {
    assert.equal(R2_APK_LATEST_URL, `${R2_BASE}/latest.apk`);
    assert.ok(APK_RELEASE_PRODUCTS.every((app) => app.url !== R2_APK_LATEST_URL));
  });

  it('maps each application to its own package name', () => {
    assert.equal(APK_APPLICATION_IDS.client, 'com.tmbcworks.guardr.client');
    assert.equal(APK_APPLICATION_IDS.guard, 'com.tmbcworks.guardr.guard');
    assert.equal(APK_APPLICATION_IDS.staff, 'com.tmbcworks.guardr.staff');
    assert.equal(APK_APPLICATION_IDS.messenger, 'com.tmbcworks.guardr.messenger');
    assert.equal(new Set(Object.values(APK_APPLICATION_IDS)).size, 4);
  });

  it('resolves the artifact per application', () => {
    assert.equal(apkUrlForProductApp('guard'), GITHUB_GUARD_APK);
    assert.equal(apkFileForProductApp('messenger'), 'Guardr-Messenger.apk');
  });
});

describe('APK product cards', () => {
  it('presents the three role apps plus Messenger in product order', () => {
    assert.deepEqual(
      APK_RELEASE_PRODUCTS.map((app) => app.label),
      ['Client', 'Guard', 'Staff', 'Messenger'],
    );
    assert.deepEqual(
      GITHUB_ROLE_APKS.map((app) => app.label),
      ['Client', 'Guard', 'Staff'],
    );
    assert.equal(GITHUB_MESSENGER_APP.id, 'messenger');
  });

  it('explains who each application is for', () => {
    for (const app of APK_RELEASE_PRODUCTS) {
      assert.ok(app.purpose.length > 20, `${app.id} needs a purpose`);
      assert.match(app.productName, /^Guardr /);
    }
    assert.match(GITHUB_MESSENGER_APP.purpose, /Client, Guard, and Staff/);
    assert.match(GITHUB_MESSENGER_APP.tagline, /Messages, support, and team chat/);
  });

  it('does not publish APK hrefs on the public /download page', () => {
    const html = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), '../../public/download/index.html'),
      'utf8',
    );
    assert.match(html, /Android apps are private/);
    assert.match(html, /\?auth=sign-up/);
    assert.match(html, /\?auth=sign-in/);
    assert.doesNotMatch(html, /Guardr-Guard\.apk/);
    assert.doesNotMatch(html, /Guardr-Client\.apk/);
    assert.doesNotMatch(html, /Guardr-Staff\.apk/);
    assert.doesNotMatch(html, /Guardr-Messenger\.apk/);
    assert.doesNotMatch(html, /Guardr-All-APKs\.zip/);
  });
});

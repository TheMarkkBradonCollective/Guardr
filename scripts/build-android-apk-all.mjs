#!/usr/bin/env node
/**
 * Build all four Guardr sideload APKs and zip them together.
 *
 * Outputs:
 *   public/download/Guardr-Client.apk
 *   public/download/Guardr-Guard.apk
 *   public/download/Guardr-Staff.apk
 *   public/download/Guardr-Messenger.apk
 *   artifacts/apks/Guardr-All-APKs.zip    (all four apps; kept out of public/ because
 *                                         Cloudflare Workers assets cap a file at 25 MiB)
 *   public/download/guardr.apk            (combined package, existing installers)
 *
 * Each app uses a distinct applicationId so all four can be installed on one
 * device. Pass -PguardrProductApp=<app> through Gradle.
 */
import { copyFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  GRADLE,
  prepareAndroidWebBuild,
  ROOT,
  run,
} from './build-android-common.mjs';
import {
  ANDROID_COMPANIONS,
  ANDROID_ROLES,
  generateAndroidIcons,
  rolePackage,
  withRoleBuildPatches,
  writeNativeProductAppJs,
} from './android-role-build.mjs';

const PUBLIC_DOWNLOAD = path.join(ROOT, 'public/download');
/** APKs are served by R2; the 34 MB zip lives outside public/ so it is never a Worker asset. */
const ARTIFACTS_DIR = path.join(ROOT, 'artifacts/apks');
const SIDELOAD_APK = path.join(
  ROOT,
  'android/app/build/outputs/apk/sideload/release/app-sideload-release.apk',
);

const { nativeFcmConfigured } = await prepareAndroidWebBuild({
  playStoreBuild: false,
  runParityAudit: true,
  removePublicApk: true,
});

await mkdir(PUBLIC_DOWNLOAD, { recursive: true });
await mkdir(ARTIFACTS_DIR, { recursive: true });

const apkPaths = [];

try {
  for (const role of ANDROID_ROLES) {
    console.log(`\n→ Assembling ${role.id} sideload APK (${rolePackage(role.id)})…`);
    await withRoleBuildPatches(role.id, async () => {
      run(GRADLE, ['assembleSideloadRelease', `-PguardrProductApp=${role.id}`], {
        cwd: path.join(ROOT, 'android'),
      });
    });
    if (!existsSync(SIDELOAD_APK)) {
      console.error(`✗ Missing Gradle output: ${SIDELOAD_APK}`);
      process.exit(1);
    }
    const dest = path.join(PUBLIC_DOWNLOAD, role.sideload);
    await copyFile(SIDELOAD_APK, dest);
    await copyFile(SIDELOAD_APK, path.join(PUBLIC_DOWNLOAD, role.apk));
    apkPaths.push(path.join(PUBLIC_DOWNLOAD, role.apk));
    console.log(`✓ ${role.apk}`);
  }

  for (const companion of ANDROID_COMPANIONS) {
    console.log(`\n→ Assembling ${companion.id} sideload APK (${rolePackage(companion.id)})…`);
    await withRoleBuildPatches(companion.id, async () => {
      run(GRADLE, ['assembleSideloadRelease', `-PguardrProductApp=${companion.id}`], {
        cwd: path.join(ROOT, 'android'),
      });
    });
    if (!existsSync(SIDELOAD_APK)) {
      console.error(`✗ Missing Gradle output: ${SIDELOAD_APK}`);
      process.exit(1);
    }
    await copyFile(SIDELOAD_APK, path.join(PUBLIC_DOWNLOAD, companion.sideload));
    await copyFile(SIDELOAD_APK, path.join(PUBLIC_DOWNLOAD, companion.apk));
    apkPaths.push(path.join(PUBLIC_DOWNLOAD, companion.apk));
    console.log(`✓ ${companion.apk}`);
  }

  console.log('\n→ Assembling combined sideload APK (com.tmbcworks.guardr)…');
  await writeNativeProductAppJs('');
  generateAndroidIcons('');
  run(GRADLE, ['assembleSideloadRelease'], {
    cwd: path.join(ROOT, 'android'),
  });
  await copyFile(SIDELOAD_APK, path.join(PUBLIC_DOWNLOAD, 'guardr.apk'));

  const zipPath = path.join(ARTIFACTS_DIR, 'Guardr-All-APKs.zip');
  console.log('\n→ Zipping all four APKs (Client, Guard, Staff, Messenger)…');
  if (existsSync(zipPath)) await rm(zipPath, { force: true });
  run('zip', ['-j', '-q', zipPath, ...apkPaths]);

  console.log('→ Post-build parity audit…');
  run('node', ['scripts/audit-apk-parity.mjs']);

  console.log('→ Verifying the four APK artifacts…');
  run('node', ['scripts/verify-apk-artifacts.mjs']);

  console.log(`\n✓ Four APKs + zip ready:\n  ${apkPaths.join('\n  ')}\n  ${zipPath}\n`);
  console.log('  Combined (legacy): public/download/guardr.apk');
  if (nativeFcmConfigured) {
    console.log('✓ Native FCM plugin applied. Add Firebase Android apps for .client / .guard / .staff for push on those packages.');
  } else {
    console.warn('⚠ Native FCM disabled in this APK build.');
  }
  console.log('Share zip after `npm run apk:publish`: https://pub-07d688bf950545ddba9025a723c0798e.r2.dev/guardr/Guardr-All-APKs.zip');
} catch (error) {
  console.error(error);
  process.exit(1);
}

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { nativeChromeForProductApp } from './branded-icon.mjs';
import { ROOT, run } from './build-android-common.mjs';

export const ANDROID_ROLES = [
  { id: 'client', apk: 'Guardr-Client.apk', aab: 'Guardr-Client.aab', sideload: 'guardr-client.apk' },
  { id: 'guard', apk: 'Guardr-Guard.apk', aab: 'Guardr-Guard.aab', sideload: 'guardr-guard.apk' },
  { id: 'staff', apk: 'Guardr-Staff.apk', aab: 'Guardr-Staff.aab', sideload: 'guardr-staff.apk' },
];

/** Messenger APK — sign in, then messages and support for that account. */
export const ANDROID_COMPANIONS = [
  { id: 'messenger', apk: 'Guardr-Messenger.apk', aab: 'Guardr-Messenger.aab', sideload: 'guardr-messenger.apk' },
];

const SERVICES_PATH = path.join(ROOT, 'android/app/google-services.json');
const ASSETS_PUBLIC = path.join(ROOT, 'android/app/src/main/assets/public');
const CAPACITOR_CONFIG_PATH = path.join(ROOT, 'android/app/src/main/assets/capacitor.config.json');
const MANIFEST_PATH = path.join(ROOT, 'android/app/src/main/AndroidManifest.xml');

/**
 * Deep links each installable app may claim.
 *
 * A role app must not answer another app's links: Guard should never open for
 * guardr-client:// or a /client URL. The combined legacy package keeps them all.
 */
export const ROLE_DEEP_LINKS = {
  client: {
    scheme: 'guardr-client',
    pathPrefixes: ['/client', '/account', '/app/client'],
  },
  guard: {
    scheme: 'guardr-guard',
    pathPrefixes: ['/guard', '/app/guard'],
  },
  staff: {
    scheme: 'guardr-staff',
    pathPrefixes: ['/staff', '/dispatch', '/app/staff'],
  },
  messenger: {
    scheme: 'guardr-messenger',
    pathPrefixes: ['/messenger'],
  },
};

const HTTPS_HOSTS = ['www.guardr.co', 'guardr.co'];

export function rolePackage(role) {
  return `com.tmbcworks.guardr.${role}`;
}

export async function writeNativeProductAppJs(role) {
  await mkdir(ASSETS_PUBLIC, { recursive: true });
  const dest = path.join(ASSETS_PUBLIC, 'native-product-app.js');
  const value = role || '';
  await writeFile(dest, `window.__GUARDR_NATIVE_PRODUCT_APP__='${value}';\n`);
}

export async function patchGoogleServicesPackage(packageName) {
  if (!existsSync(SERVICES_PATH)) return null;
  const original = await readFile(SERVICES_PATH, 'utf8');
  const json = JSON.parse(original);
  const clients = json.client ?? [];
  const matching = clients.filter(
    (client) => client.client_info?.android_client_info?.package_name === packageName,
  );
  if (matching.length > 0) {
    json.client = matching;
  } else {
    for (const client of clients) {
      if (client.client_info?.android_client_info) {
        client.client_info.android_client_info.package_name = packageName;
      }
    }
  }
  await writeFile(SERVICES_PATH, `${JSON.stringify(json, null, 2)}\n`);
  return original;
}

export async function restoreGoogleServices(original) {
  if (original == null) return;
  await writeFile(SERVICES_PATH, original);
}

function roleDataLines(role) {
  const link = ROLE_DEEP_LINKS[role];
  const schemeLine = `\n                <data android:scheme="${link.scheme}" />`;
  const httpsLines = HTTPS_HOSTS.flatMap((host) =>
    link.pathPrefixes.map(
      (prefix) =>
        `\n                <data android:scheme="https" android:host="${host}" android:pathPrefix="${prefix}" />`,
    ),
  ).join('');
  return { schemeLine, httpsLines };
}

/** Restrict the manifest to one app's deep links for an assemble, then restore. */
export async function patchManifestDeepLinks(role) {
  if (!existsSync(MANIFEST_PATH)) return null;
  if (!ROLE_DEEP_LINKS[role]) return null;
  const original = await readFile(MANIFEST_PATH, 'utf8');
  const { schemeLine, httpsLines } = roleDataLines(role);

  let xml = original.replace(
    /(<intent-filter>\s*<action android:name="android.intent.action.VIEW" \/>\s*<category android:name="android.intent.category.DEFAULT" \/>\s*<category android:name="android.intent.category.BROWSABLE" \/>)([\s\S]*?)(<\/intent-filter>)/,
    (_match, head, _body, tail) => `${head}${schemeLine}\n            ${tail}`,
  );

  xml = xml.replace(
    /(<intent-filter android:autoVerify="true">\s*<action android:name="android.intent.action.VIEW" \/>\s*<category android:name="android.intent.category.DEFAULT" \/>\s*<category android:name="android.intent.category.BROWSABLE" \/>)([\s\S]*?)(<\/intent-filter>)/,
    (_match, head, _body, tail) => `${head}${httpsLines}\n            ${tail}`,
  );

  await writeFile(MANIFEST_PATH, xml);
  return original;
}

export async function restoreManifest(original) {
  if (original == null) return;
  await writeFile(MANIFEST_PATH, original);
}

export async function patchCapacitorChrome(productApp) {
  if (!existsSync(CAPACITOR_CONFIG_PATH)) return null;
  const original = await readFile(CAPACITOR_CONFIG_PATH, 'utf8');
  const json = JSON.parse(original);
  const chrome = nativeChromeForProductApp(productApp);
  json.plugins = json.plugins ?? {};
  json.plugins.SplashScreen = {
    ...(json.plugins.SplashScreen ?? {}),
    backgroundColor: chrome.backgroundColor,
  };
  json.plugins.StatusBar = {
    ...(json.plugins.StatusBar ?? {}),
    style: chrome.statusBarStyle,
    backgroundColor: chrome.backgroundColor,
  };
  await writeFile(CAPACITOR_CONFIG_PATH, `${JSON.stringify(json, null, '\t')}\n`);
  return original;
}

export async function restoreCapacitorChrome(original) {
  if (original == null) return;
  await writeFile(CAPACITOR_CONFIG_PATH, original);
}

export function generateAndroidIcons(productApp) {
  const args = ['scripts/generate-android-icons.mjs'];
  if (productApp) args.push(`--productApp=${productApp}`);
  run('node', args);
}

/** Bake role icons, splash chrome, and Firebase package for one assemble, then restore. */
export async function withRoleBuildPatches(role, fn) {
  await writeNativeProductAppJs(role);
  generateAndroidIcons(role);
  const originalServices = await patchGoogleServicesPackage(rolePackage(role));
  const originalCap = await patchCapacitorChrome(role);
  const originalManifest = await patchManifestDeepLinks(role);
  try {
    await fn();
  } finally {
    await restoreGoogleServices(originalServices);
    await restoreCapacitorChrome(originalCap);
    await restoreManifest(originalManifest);
  }
}

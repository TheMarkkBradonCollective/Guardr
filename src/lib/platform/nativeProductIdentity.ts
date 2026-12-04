import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import {
  bakedNativeProductAppId,
  productAppFromApplicationId,
  type NativeProductAppId,
} from '../productApps';

/**
 * Which Guardr application is this?
 *
 * Role APKs load the Worker origin (`server.url`), so the local
 * `native-product-app.js` baked into the APK's assets never runs. The running
 * package name is the reliable identity: com.tmbcworks.guardr.guard is Guard,
 * .client is Client, .staff is Staff, .messenger is Messenger.
 *
 * Resolved once, before React's first render, so the product shell, deep links,
 * and in-app update URL all agree on the application.
 */
export async function initNativeProductIdentity(): Promise<NativeProductAppId | null> {
  const baked = bakedNativeProductAppId();
  if (baked) return baked;
  if (!Capacitor.isNativePlatform()) return null;

  try {
    const info = await App.getInfo();
    const id = productAppFromApplicationId(info.id);
    if (id && typeof window !== 'undefined') {
      window.__GUARDR_NATIVE_PRODUCT_APP__ = id;
    }
    return id;
  } catch {
    return null;
  }
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { ensureNativePermissions } from './lib/platform/nativePermissions';
import { initNativeSafeArea } from './lib/platform/nativeSafeArea';
import { scheduleNativeSplashHide } from './lib/platform/nativeSplash';
import { registerNativeInstall } from './lib/platform/installRegistry';
import App from './App.tsx';
import { OfflineBanner } from './components/OfflineBanner';
import { AppErrorBoundary } from './components/states/AppErrorBoundary';
import { AppMotionProvider } from './components/ui/motion/AppMotion';
import { AppSnackbarProvider } from './components/ui/AppToast';
import { AppConfirmHost } from './components/ui/AppConfirm';
import { DeviceProvider } from './lib/platform';
import { ProductAppProvider } from './lib/ProductAppProvider';
import { SurfaceProvider } from './surfaces/SurfaceProvider';
import { preloadSurface } from './surfaces/SurfaceAppShell';
import { currentSurfaceOverride, detectCoarsePointer, resolveSurfaceKind } from './surfaces/surfaceKind';
import { getShellKind } from './lib/platform/shellKind';
import { getViewportWidth } from './lib/platform/device';
import { BaseUIProvider } from './components/baseui';
import { applyThemeToDocument, loadTheme } from './lib/platform/theme';
import { registerServiceWorker, initNativePushListeners } from './lib/push';
import { initPwaAutoUpdate } from './lib/pwaAutoUpdate';
import { initNativePushBridge, restoreNativePushIfEnabled } from './lib/nativePush';
import { initSentry } from './lib/sentry';
import { initNativeProductIdentity } from './lib/platform/nativeProductIdentity';
import './index.css';
import './styles/gr-typography.css';
import './styles/guardr-design-tokens.css';
// Three independent surface layers. Each is scoped to body[data-surface="…"], so
// exactly one applies at a time — see docs/SURFACES.md.
import './styles/surface-foundation.css';
import './styles/surface-mobile.css';
import './styles/surface-tablet.css';
import './styles/surface-desktop.css';
import './styles/desktop-command.css';
import './styles/gr-tokens.css';
import './styles/gr-surfaces.css';
import './styles/gr-mobility.css';
import './styles/gr-direct-desktop.css';
import './styles/gr-landing.css';
import './styles/auth-role-choice.css';
import './styles/gr-global.css';
import './styles/gr-workbench.css';
import './styles/auth-mobile-sheet.css';
import './styles/staff-credential-review.css';
import './styles/staff-management-flat.css';
import './styles/gr-mobile-overview.css';
import './styles/platform-optimizations.css';
import './styles/gr-in-app.css';
import './styles/gr-data.css';
import './styles/gr-forms.css';
import './styles/gr-text-case.css';
import './styles/legal-accept.css';
import './styles/surface-look.css';
import './styles/product-apps.css';
import '@fontsource-variable/inter/wght.css';
import './styles/redesign/index.css';
import { pathFromDeepLink } from './lib/productApps';

applyThemeToDocument(loadTheme());

// Start fetching the surface chunk before React mounts so the shell is ready on
// the first render instead of flashing a skeleton.
function preloadAppSurface(): void {
  preloadSurface(
    resolveSurfaceKind({
      viewportWidth: getViewportWidth(),
      shellKind: getShellKind(),
      touch: detectCoarsePointer(),
      override: currentSurfaceOverride(),
    }),
  );
}

void initSentry();

async function initNativeShell(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  scheduleNativeSplashHide();
  initNativeSafeArea();
  initNativePushBridge();
  await ensureNativePermissions();
  await restoreNativePushIfEnabled();
  await registerNativeInstall();
  initNativePushListeners();
  void import('@capacitor/app').then(({ App: CapApp }) => {
    void CapApp.getLaunchUrl().then((result) => {
      const path = result?.url ? pathFromDeepLink(result.url) : null;
      if (path && path !== window.location.pathname + window.location.search) {
        window.history.replaceState({}, '', path);
      }
    });
    void CapApp.addListener('appUrlOpen', ({ url }) => {
      const path = pathFromDeepLink(url);
      if (!path) return;
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
  });
}

const root = createRoot(document.getElementById('root')!);

function renderApp(children: React.ReactNode) {
  root.render(
    <StrictMode>
      <DeviceProvider>
        <ProductAppProvider>
        <SurfaceProvider>
          <BaseUIProvider>
            <AppMotionProvider>
              <AppSnackbarProvider>
                <AppErrorBoundary>{children}</AppErrorBoundary>
                <OfflineBanner />
                <AppConfirmHost />
              </AppSnackbarProvider>
            </AppMotionProvider>
          </BaseUIProvider>
        </SurfaceProvider>
        </ProductAppProvider>
      </DeviceProvider>
    </StrictMode>,
  );
}

/**
 * Identify which Guardr application is running before the first render, so the
 * product shell, deep links, and in-app update URL use the installed package.
 */
async function boot(): Promise<void> {
  await initNativeProductIdentity();
  preloadAppSurface();
  void initNativeShell();

  if (!Capacitor.isNativePlatform()) {
    void registerServiceWorker()
      .then((registration) => {
        initPwaAutoUpdate(registration);
      })
      .catch((error) => {
        console.warn('[sw] service worker registration failed:', error);
        initPwaAutoUpdate();
      });
  }

  // Dev-only harness: `?ui-preview=1` renders all three surface applications with
  // static data so each can be reviewed without a live session.
  const wantsUiPreview =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('ui-preview');

  if (wantsUiPreview) {
    const { default: SurfacePreview } = await import('./dev/SurfacePreview');
    renderApp(<SurfacePreview />);
    return;
  }

  renderApp(<App />);
}

void boot();

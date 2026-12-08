import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { getNativeBridge } from './utils/exporters.ts';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// ---------------------------------------------------------------------------
// Update prompts (adapted from OfficeMate): a full-screen, blocking overlay
// with only an "Update Now" button, shown the moment an update is detected.
// ---------------------------------------------------------------------------

function showUpdateOverlay(opts: {
  id: string;
  title: string;
  sub: string;
  buttonLabel: string;
  busyLabel: string;
  onUpdate: () => void;
}) {
  if (document.getElementById(opts.id)) return;
  const overlay = document.createElement('div');
  overlay.id = opts.id;
  overlay.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:99999',
    'background:#070b14',
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'padding:24px',
    "font-family:'Plus Jakarta Sans', system-ui, sans-serif",
    'color:#E2E8F0',
  ].join(';');

  const card = document.createElement('div');
  card.style.cssText = [
    'width:min(92vw, 400px)',
    'background:#0d1526',
    'border:1px solid rgba(16,185,129,0.45)',
    'border-radius:18px',
    'box-shadow:0 24px 60px rgba(0,0,0,0.7)',
    'padding:28px 24px',
    'text-align:center',
  ].join(';');

  const title = document.createElement('div');
  title.textContent = opts.title;
  title.style.cssText = 'font-weight:800;font-size:22px;color:#FFFFFF';
  const sub = document.createElement('div');
  sub.textContent = opts.sub;
  sub.style.cssText = 'font-size:14px;color:#94A3B8;margin-top:8px;line-height:1.45';
  card.appendChild(title);
  card.appendChild(sub);

  const updateBtn = document.createElement('button');
  updateBtn.textContent = opts.buttonLabel;
  updateBtn.style.cssText = [
    'background:#10B981',
    'color:#04150D',
    'border:none',
    'border-radius:12px',
    'padding:13px 18px',
    'font-weight:800',
    'font-size:16px',
    'cursor:pointer',
    'width:100%',
    'margin-top:20px',
  ].join(';');
  updateBtn.addEventListener('click', () => {
    updateBtn.textContent = opts.busyLabel;
    updateBtn.disabled = true;
    opts.onUpdate();
  });
  card.appendChild(updateBtn);

  overlay.appendChild(card);
  document.body.appendChild(overlay);
}

// PWA service worker (generated at build time by vite.config.ts): register in
// production and watch for a new deployment. The generated sw.js carries a
// per-build stamp, so every deploy is detected as an update; when the new
// worker finishes installing (and this page was already controlled by the
// old one — i.e. not the very first visit), show the blocking prompt and
// reload onto the latest build on "Update Now". Inside the native Android
// app this is skipped: the shell loads the live site and the native version
// check below covers app updates.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        if (getNativeBridge()) return;

        const promptReload = () =>
          showUpdateOverlay({
            id: 'am-update-banner',
            title: 'New version available',
            sub: 'Airmen Mess has been updated. Update now to use the latest version.',
            buttonLabel: 'Update Now',
            busyLabel: 'Updating…',
            onUpdate: () => window.location.reload(),
          });

        if (hadController && registration.waiting) promptReload();

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && hadController) {
              promptReload();
            }
          });
        });

        // Check right away, when the app returns to the foreground, and
        // periodically for long-open sessions.
        void registration.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            void registration.update().catch(() => {});
          }
        });
        window.setInterval(() => {
          void registration.update().catch(() => {});
        }, 60 * 1000);
      })
      .catch(() => {});
  });
}

// Native app (APK) update check: inside the Android app, compare the
// installed version with the latest version published on the website
// (/app-version.json). When a newer app exists, show the same full-screen
// prompt; "Update Now" hands the APK address to the native bridge, which
// downloads it with the system DownloadManager (progress in the
// notification bar) and opens the installer when done. The Play Store
// build reports channel "play" and is skipped — Play delivers its updates.
function checkNativeAppUpdate() {
  const bridge = getNativeBridge();
  if (
    !bridge ||
    typeof bridge.getVersionCode !== 'function' ||
    typeof bridge.downloadUpdate !== 'function'
  ) {
    return;
  }
  try {
    if (bridge.getDistributionChannel?.() === 'play') return;
  } catch {
    // Older shells have no channel method — they are direct installs.
  }
  let installed = 0;
  try {
    installed = bridge.getVersionCode() || 0;
  } catch {
    return;
  }
  if (!installed) return;
  void fetch(`/app-version.json?t=${Date.now()}`, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then(
      (
        info: {
          versionCode?: number;
          versionName?: string;
          apkUrl?: string;
        } | null
      ) => {
        if (
          info &&
          typeof info.versionCode === 'number' &&
          info.versionCode > installed &&
          typeof info.apkUrl === 'string'
        ) {
          const apkUrl = info.apkUrl;
          showUpdateOverlay({
            id: 'am-app-version-overlay',
            title: 'New app version available',
            sub: `Airmen Mess ${info.versionName ?? ''} is ready. Update now — the download will show in your notification bar, then the installer will open.`,
            buttonLabel: 'Update Now',
            busyLabel: 'Downloading…',
            onUpdate: () => {
              try {
                bridge.downloadUpdate?.(apkUrl);
              } catch {
                // The native side toasts the outcome either way.
              }
              window.setTimeout(
                () => document.getElementById('am-app-version-overlay')?.remove(),
                1500
              );
            },
          });
        }
      }
    )
    .catch(() => {});
}

checkNativeAppUpdate();

/**
 * Central file-download routing for Airmen Mess (adapted from OfficeMate).
 *
 * Every export in the app goes through triggerFileDownload():
 *  - Inside the Android app, the WebView cannot save blob: downloads, so the
 *    file is handed to the native bridge (window.AndroidBridge, also accepted
 *    as window.AirmenMessDownloader) which writes it to the device's
 *    Downloads folder with a notification.
 *  - In a normal browser, a plain anchor download is used.
 *  - Either way, a copy is recorded in the local Downloads store
 *    (localStorage `airmenmess_downloads_v1`) so the Downloads page can
 *    re-download / share it later — Android WebView blob downloads can
 *    silently fail, so exported files are never lost.
 */

export interface NativeAppBridge {
  saveBase64File?: (base64: string, filename: string, mimeType: string) => void;
  getVersionCode?: () => number;
  getVersionName?: () => string;
  getDistributionChannel?: () => string;
  downloadUpdate?: (apkUrl: string) => void;
}

/** The native Android shell bridge, if present. */
export function getNativeBridge(): NativeAppBridge | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AndroidBridge?: NativeAppBridge;
    AirmenMessDownloader?: NativeAppBridge;
  };
  const bridge = w.AndroidBridge ?? w.AirmenMessDownloader;
  return bridge && typeof bridge === 'object' ? bridge : null;
}

/** True inside the Windows (Wails/WebView2) desktop shell. */
export function isWailsShell(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown> & {
    chrome?: { webview?: unknown };
  };
  return (
    'runtime' in w ||
    '_wails' in w ||
    'wails' in w ||
    'go' in w ||
    !!w.chrome?.webview
  );
}

/** True when running as an installed PWA (standalone display mode). */
export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    !!window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as unknown as Record<string, unknown>).standalone === true
  );
}

// ---------------------------------------------------------------------------
// Local Downloads store
// ---------------------------------------------------------------------------

export const DOWNLOADS_KEY = 'airmenmess_downloads_v1';

/** Keep at most this many stored exports. */
const MAX_ITEMS = 30;
/**
 * Cap on total stored base64 length (~2.6 MB of binary). localStorage is
 * typically capped around 5 MB per origin and the mess data itself lives
 * there too, so the Downloads store must stay well under the quota.
 */
const MAX_TOTAL_BASE64_CHARS = 3_500_000;

export interface StoredDownload {
  id: string;
  filename: string;
  mime: string;
  size: number;
  createdAt: number;
  /** Base64 payload (no data: prefix). */
  data: string;
  kind: string;
}

function inferKind(filename: string, mime: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'pdf' || mime === 'application/pdf') return 'PDF';
  if (['jpg', 'jpeg', 'png', 'webp'].includes(ext) || mime.startsWith('image/')) return 'Image';
  if (ext === 'doc' || ext === 'docx') return 'Word';
  if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return 'Excel';
  if (ext === 'json') return 'Backup';
  return ext ? ext.toUpperCase() : 'File';
}

export function loadDownloads(): StoredDownload[] {
  try {
    const raw = localStorage.getItem(DOWNLOADS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (d): d is StoredDownload =>
        !!d &&
        typeof d === 'object' &&
        typeof (d as StoredDownload).id === 'string' &&
        typeof (d as StoredDownload).filename === 'string' &&
        typeof (d as StoredDownload).data === 'string'
    );
  } catch {
    return [];
  }
}

function persistDownloads(items: StoredDownload[]): boolean {
  // Prune oldest-first until within caps, then write; on quota errors keep
  // dropping the oldest entry and retry. Never throw into the export path.
  let list = items.slice(0, MAX_ITEMS);
  const totalChars = () => list.reduce((sum, d) => sum + d.data.length, 0);
  while (list.length > 1 && totalChars() > MAX_TOTAL_BASE64_CHARS) {
    list = list.slice(0, -1);
  }
  for (;;) {
    try {
      localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(list));
      return true;
    } catch {
      if (list.length <= 1) {
        // Even a single item does not fit — drop the store rather than
        // leaving a stale/corrupt value behind.
        try {
          localStorage.removeItem(DOWNLOADS_KEY);
        } catch {
          // storage unavailable
        }
        return false;
      }
      list = list.slice(0, -1);
    }
  }
}

export function deleteDownload(id: string): StoredDownload[] {
  const next = loadDownloads().filter((d) => d.id !== id);
  persistDownloads(next);
  return next;
}

export function clearDownloads(): void {
  try {
    localStorage.removeItem(DOWNLOADS_KEY);
  } catch {
    // storage unavailable
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the file'));
    reader.readAsDataURL(blob);
  });
}

export function storedDownloadToBlob(item: StoredDownload): Blob {
  const binary = atob(item.data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: item.mime || 'application/octet-stream' });
}

async function recordDownload(blob: Blob, filename: string, kind?: string): Promise<void> {
  try {
    const data = await blobToBase64(blob);
    if (data.length > MAX_TOTAL_BASE64_CHARS) return; // too big to keep a copy
    const mime = blob.type || 'application/octet-stream';
    const entry: StoredDownload = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      filename,
      mime,
      size: blob.size,
      createdAt: Date.now(),
      data,
      kind: kind ?? inferKind(filename, mime),
    };
    persistDownloads([entry, ...loadDownloads()]);
  } catch {
    // A failed record must never break the export itself.
  }
}

// ---------------------------------------------------------------------------
// Download routing
// ---------------------------------------------------------------------------

function anchorDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export interface TriggerDownloadOptions {
  /** Label shown on the Downloads page; inferred from the filename if omitted. */
  kind?: string;
  /** MIME type when `data` is a string. */
  mime?: string;
  /** Skip recording a copy in the Downloads store (e.g. re-downloads). */
  skipRecord?: boolean;
}

/**
 * Download `data` as `filename`, routing through the native Android bridge
 * when present and recording a copy in the local Downloads store.
 */
export function triggerFileDownload(
  filename: string,
  data: Blob | string,
  opts?: TriggerDownloadOptions
): void {
  const blob =
    data instanceof Blob
      ? data
      : new Blob([data], { type: opts?.mime ?? 'application/octet-stream' });

  if (!opts?.skipRecord) {
    void recordDownload(blob, filename, opts?.kind);
  }

  const bridge = getNativeBridge();
  if (bridge && typeof bridge.saveBase64File === 'function') {
    void blobToBase64(blob)
      .then((base64) =>
        bridge.saveBase64File!(base64, filename, blob.type || 'application/octet-stream')
      )
      .catch(() => anchorDownload(blob, filename));
    return;
  }

  anchorDownload(blob, filename);
}

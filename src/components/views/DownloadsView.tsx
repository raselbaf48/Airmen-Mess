/**
 * Downloads — every file exported from the app (Combined Bill / Parade State
 * PDF & JPG, Nominal Roll Doc/Excel, JSON backup) is kept here as a local
 * copy, so it can be downloaded again or shared even if the original
 * download silently failed (which happens inside Android WebViews).
 * Stored in localStorage under `airmenmess_downloads_v1` (see exporters.ts).
 */

import React, { useState } from 'react';
import { Download, FileDown, Share2, Trash2 } from 'lucide-react';
import {
  clearDownloads,
  deleteDownload,
  loadDownloads,
  storedDownloadToBlob,
  triggerFileDownload,
  type StoredDownload,
} from '../../utils/exporters';
import { ConfirmModal } from '../common/ConfirmModal';

function formatSize(bytes: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatWhen(ts: number): string {
  try {
    return new Date(ts).toLocaleString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const DownloadsView: React.FC = () => {
  const [items, setItems] = useState<StoredDownload[]>(() => loadDownloads());
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<StoredDownload | null>(null);

  const handleDownloadAgain = (item: StoredDownload) => {
    triggerFileDownload(item.filename, storedDownloadToBlob(item), { skipRecord: true });
  };

  const handleShare = async (item: StoredDownload) => {
    const blob = storedDownloadToBlob(item);
    try {
      const file = new File([blob], item.filename, { type: item.mime });
      const nav = navigator as Navigator & {
        canShare?: (data: { files: File[] }) => boolean;
      };
      if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], title: item.filename });
        return;
      }
    } catch {
      // Share cancelled or unavailable — fall back to a plain download.
      return;
    }
    handleDownloadAgain(item);
  };

  const cardCls =
    'p-3 md:p-3.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800';
  const actionBtnCls =
    'flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition cursor-pointer active:scale-95';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 flex-1">
          Downloads
          {items.length > 0 && (
            <span className="ml-2 px-2 py-0.5 text-[10px] rounded-full font-black bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-200">
              {items.length}
            </span>
          )}
        </h2>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className={`${actionBtnCls} bg-white dark:bg-slate-800/80 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-slate-700 dark:text-slate-200 hover:text-rose-600 border-slate-300 dark:border-slate-700/60 hover:border-rose-300`}
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear all
          </button>
        )}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Every file you export from Airmen Mess is kept here on this device, so you can
        download or share it again anytime.
      </p>

      {items.length === 0 ? (
        <div className={`${cardCls} py-10 text-center`}>
          <FileDown className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-sm font-semibold text-slate-500 dark:text-slate-400">
            No downloads yet
          </p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Export a bill, nominal roll or backup and it will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className={`${cardCls} flex items-center gap-3`}>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <FileDown className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {item.filename}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {item.kind} · {formatSize(item.size)} · {formatWhen(item.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDownloadAgain(item)}
                  title="Download again"
                  className={`${actionBtnCls} bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600 shadow-md shadow-emerald-600/20`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleShare(item)}
                  title="Share"
                  className={`${actionBtnCls} bg-white dark:bg-slate-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 border-slate-300 dark:border-slate-700/60`}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(item)}
                  title="Delete"
                  className={`${actionBtnCls} bg-white dark:bg-slate-800/80 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-slate-500 dark:text-slate-300 hover:text-rose-600 border-slate-300 dark:border-slate-700/60 hover:border-rose-300`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={confirmClear}
        title="Clear all downloads?"
        message="All saved export copies on this device will be removed. Your mess data is not affected."
        confirmLabel="Clear all"
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          clearDownloads();
          setItems([]);
          setConfirmClear(false);
        }}
      />
      <ConfirmModal
        isOpen={!!pendingDelete}
        title="Delete this download?"
        message={pendingDelete ? `"${pendingDelete.filename}" will be removed from Downloads.` : ''}
        confirmLabel="Delete"
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) setItems(deleteDownload(pendingDelete.id));
          setPendingDelete(null);
        }}
      />
    </div>
  );
};

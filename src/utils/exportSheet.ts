/**
 * Sheet export shared by Combined Bill and Parade State.
 *
 * Renders a DOM element (the on-screen sheet/preview) to an image with
 * html-to-image — NOT html2canvas, which crashes on Tailwind v4's
 * oklch colors ("Attempting to parse an unsupported color function").
 * The chosen format (PDF / JPG) is downloaded, and the sheet image is
 * also copied to the clipboard so it can be pasted anywhere.
 */

export interface ExportResult {
  downloaded: boolean;
  copied: boolean;
}

function downloadUrl(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
}

export interface ExportPageSetup {
  /** Page width/height in px (orientation already applied). */
  w: number;
  h: number;
}

export async function exportElementAs(
  element: HTMLElement,
  format: 'pdf' | 'jpg',
  baseName: string,
  page?: ExportPageSetup
): Promise<ExportResult> {
  const { toCanvas } = await import('html-to-image');
  const canvas = await toCanvas(element, {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });

  // Copy the sheet image to the clipboard (paste anywhere)
  let copied = false;
  try {
    const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (pngBlob && navigator.clipboard && 'ClipboardItem' in window) {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
      copied = true;
    }
  } catch {
    copied = false;
  }

  let downloaded = false;
  if (format === 'jpg') {
    const jpgBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (jpgBlob) {
      const url = URL.createObjectURL(jpgBlob);
      downloadUrl(url, `${baseName}.jpg`);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      downloaded = true;
    }
  } else {
    const { jsPDF } = await import('jspdf');
    const imgW = canvas.width / 2;
    const imgH = canvas.height / 2;
    const w = page ? page.w : imgW;
    const h = page ? page.h : imgH;
    const pdf = new jsPDF({
      orientation: w >= h ? 'l' : 'p',
      unit: 'px',
      format: [w, h],
      hotfix: 'px_scaling',
    } as any);
    // Fit the sheet image inside the chosen page, preserving aspect
    const scale = Math.min(w / imgW, h / imgH);
    const dw = imgW * scale;
    const dh = imgH * scale;
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', (w - dw) / 2, 0, dw, dh);
    pdf.save(`${baseName}.pdf`);
    downloaded = true;
  }
  return { downloaded, copied };
}

/** Bengali confirmation line shown after an export attempt. */
export function exportResultMessage(format: 'pdf' | 'jpg', result: ExportResult | null): string {
  if (!result || !result.downloaded) return 'Export হয়নি — আবার চেষ্টা করুন।';
  return result.copied
    ? `${format.toUpperCase()} download হয়েছে — আর ছবিটা copy হয়ে আছে, যেকোনো জায়গায় paste (Ctrl+V) করলেই পাবেন।`
    : `${format.toUpperCase()} download হয়েছে। (এই browser-এ clipboard copy হয়নি)`;
}

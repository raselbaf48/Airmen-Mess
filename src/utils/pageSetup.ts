/**
 * Page setup for sheet previews — same model as Office Management's
 * PageSetupBar: paper size + orientation. Drives the on-screen sheet
 * width and the exported PDF page size.
 */

export type PaperSize = 'a4' | 'legal' | 'letter' | 'a3';
export type PageOrientation = 'landscape' | 'portrait';

export interface PageSetupConfig {
  paperSize: PaperSize;
  orientation: PageOrientation;
}

export const PAPER_SIZE_OPTIONS: { value: PaperSize; label: string }[] = [
  { value: 'a4', label: 'A4' },
  { value: 'legal', label: 'Legal' },
  { value: 'letter', label: 'Letter' },
  { value: 'a3', label: 'A3' },
];

/** Portrait dimensions in px at 96dpi. */
export const PAPER_PX: Record<PaperSize, { w: number; h: number }> = {
  a4: { w: 794, h: 1123 },
  legal: { w: 816, h: 1344 },
  letter: { w: 816, h: 1056 },
  a3: { w: 1123, h: 1587 },
};

/** Page width/height in px for the chosen setup (orientation applied). */
export function pageDimsPx(setup: PageSetupConfig): { w: number; h: number } {
  const p = PAPER_PX[setup.paperSize];
  return setup.orientation === 'landscape' ? { w: p.h, h: p.w } : { w: p.w, h: p.h };
}

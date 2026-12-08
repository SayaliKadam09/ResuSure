import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PositionedTextItem {
  str: string;
  hasEOL?: boolean;
  transform?: number[];
}

/**
 * Extracts readable line-by-line plain text from a resume PDF file completely client-side.
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const loadingTask = getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  try {
    const pageTexts: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;

      for (const rawItem of textContent.items) {
        if (!('str' in rawItem)) continue;
        const item = rawItem as PositionedTextItem;
        const y = Array.isArray(item.transform) && item.transform.length >= 6 ? item.transform[5] : null;

        if (lastY !== null && y !== null && Math.abs(y - lastY) > 3.5) {
          if (currentLine.trim()) {
            lines.push(currentLine.trim());
          }
          currentLine = '';
        }

        const chunk = item.str;
        if (chunk) {
          if (currentLine && !currentLine.endsWith(' ') && !chunk.startsWith(' ')) {
            currentLine += ' ';
          }
          currentLine += chunk;
        }

        if (item.hasEOL) {
          if (currentLine.trim()) {
            lines.push(currentLine.trim());
          }
          currentLine = '';
        }

        if (y !== null) {
          lastY = y;
        }
      }

      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }

      if (lines.length > 0) {
        pageTexts.push(lines.join('\n'));
      }
    }

    const extracted = pageTexts.join('\n\n').replace(/[ \t]+\n/g, '\n').trim();
    if (!extracted) {
      throw new Error('No selectable text found in this PDF. Scanned image-only PDFs are not supported.');
    }

    return extracted;
  } finally {
    await loadingTask.destroy();
  }
}

import { analyzeResumeText } from './atsScorer';

export interface ParsedResume {
  text: string;
  pageCount: number;
  fileType: 'pdf' | 'docx';
  hasColumnRisk: boolean;
}

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export class ResumeParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ResumeParseError';
  }
}

export function validateResumeFile(file: File): 'pdf' | 'docx' {
  const name = file.name.toLowerCase();
  const isPdf = name.endsWith('.pdf') || file.type === 'application/pdf';
  const isDocx =
    name.endsWith('.docx') ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  if (!isPdf && !isDocx) {
    throw new ResumeParseError(
      'Unsupported file format. Please upload a .PDF or .DOCX file.'
    );
  }

  if (file.size === 0) {
    throw new ResumeParseError('The selected file appears to be empty.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    throw new ResumeParseError(
      `File size (${sizeMb} MB) exceeds the 5 MB limit. Please compress or export a lighter PDF/DOCX.`
    );
  }

  return isPdf ? 'pdf' : 'docx';
}

export async function parseResumeFile(
  file: File,
  onProgress?: (pct: number, stage: string) => void
): Promise<ParsedResume> {
  const fileType = validateResumeFile(file);
  onProgress?.(15, 'Validating file...');

  const arrayBuffer = await file.arrayBuffer();

  if (fileType === 'pdf') {
    onProgress?.(35, 'Loading PDF parser...');
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

    let pdf;
    try {
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      pdf = await loadingTask.promise;
    } catch {
      throw new ResumeParseError(
        'Could not open this PDF. It may be corrupted or password-protected. Please upload an unlocked PDF or DOCX.'
      );
    }

    const pageCount = pdf.numPages;
    const pageTexts: string[] = [];
    let multiColumnHits = 0;

    for (let i = 1; i <= pageCount; i++) {
      onProgress?.(35 + Math.round((i / pageCount) * 45), `Extracting page ${i} of ${pageCount}...`);
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();

      const items = content.items.filter(
        (item): item is { str: string; transform: number[] } => 'str' in item
      );

      // Simple heuristic: check if many lines have wide horizontal gaps at similar Y coordinates
      const yBuckets = new Map<number, number[]>();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;

      for (const item of items) {
        const x = item.transform?.[4] ?? 0;
        const y = Math.round((item.transform?.[5] ?? 0) / 4) * 4;
        if (!yBuckets.has(y)) yBuckets.set(y, []);
        yBuckets.get(y)!.push(x);

        if (lastY !== null && Math.abs(y - lastY) > 6) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine += (currentLine && item.str ? ' ' : '') + item.str;
        }
        lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());

      for (const xs of yBuckets.values()) {
        if (xs.length >= 2) {
          const minX = Math.min(...xs);
          const maxX = Math.max(...xs);
          if (maxX - minX > 260) multiColumnHits++;
        }
      }

      pageTexts.push(lines.join('\n'));
    }

    const fullText = pageTexts.join('\n\n').trim();
    const meaningfulChars = fullText.replace(/\s+/g, '').length;

    // Detect image-based / scanned PDF
    if (meaningfulChars < 60 * Math.min(pageCount, 2)) {
      throw new ResumeParseError(
        'This PDF appears to be image-based or scanned—very little selectable text was found. ATS software cannot read text inside images reliably. Please export a text-based PDF (from Word/Google Docs) or upload a .DOCX file.'
      );
    }

    onProgress?.(90, 'Analyzing ATS readiness...');
    return {
      text: fullText,
      pageCount,
      fileType: 'pdf',
      hasColumnRisk: multiColumnHits > 14,
    };
  }

  // DOCX parsing via mammoth
  onProgress?.(40, 'Extracting DOCX content...');
  const mammoth = await import('mammoth');
  try {
    const result = await mammoth.extractRawText({ arrayBuffer });
    const fullText = (result.value || '').trim();
    if (fullText.replace(/\s+/g, '').length < 50) {
      throw new ResumeParseError(
        'Could not extract sufficient readable text from this DOCX file. Ensure your resume content is not placed inside images.'
      );
    }
    onProgress?.(90, 'Analyzing ATS readiness...');
    return {
      text: fullText,
      pageCount: Math.max(1, Math.round(fullText.split(/\s+/).length / 450)),
      fileType: 'docx',
      hasColumnRisk: false,
    };
  } catch (err) {
    if (err instanceof ResumeParseError) throw err;
    throw new ResumeParseError(
      'Unable to parse this DOCX file. Please verify it is a valid .docx document.'
    );
  }
}

export { analyzeResumeText };

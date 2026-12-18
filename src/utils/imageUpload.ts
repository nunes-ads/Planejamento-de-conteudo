import type { MediaAttachment } from '../types/planner';

const MAX_DIMENSION = 1200;
const JPEG_QUALITY = 0.82;
const SMALL_FILE_THRESHOLD_BYTES = 180 * 1024; // Keep small images untouched

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function generateMediaId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `img-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Falha ao ler ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Não foi possível carregar a imagem.'));
    img.src = src;
  });
}

function estimateDataUrlBytes(dataUrl: string): number {
  const base64Length = dataUrl.length - (dataUrl.indexOf(',') + 1);
  return Math.floor((base64Length * 3) / 4);
}

/**
 * Reads an uploaded image file and optimizes large photos via canvas so they
 * remain sharp while fitting comfortably within browser localStorage.
 */
export async function processImageFile(file: File): Promise<MediaAttachment> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}" não é um arquivo de imagem válido.`);
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // Preserve SVGs, animated GIFs, or already-lightweight images as-is
  if (
    file.type === 'image/svg+xml' ||
    file.type === 'image/gif' ||
    file.size <= SMALL_FILE_THRESHOLD_BYTES
  ) {
    return {
      id: generateMediaId(),
      name: file.name,
      dataUrl: rawDataUrl,
      mimeType: file.type,
      sizeLabel: formatBytes(file.size),
    };
  }

  try {
    const img = await loadImageElement(rawDataUrl);
    const { width, height } = img;
    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        id: generateMediaId(),
        name: file.name,
        dataUrl: rawDataUrl,
        mimeType: file.type,
        sizeLabel: formatBytes(file.size),
      };
    }

    // Fill white background when converting transparent PNGs to JPEG
    const outputMime = 'image/jpeg';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const compressedDataUrl = canvas.toDataURL(outputMime, JPEG_QUALITY);
    const compressedBytes = estimateDataUrlBytes(compressedDataUrl);

    if (compressedBytes < file.size) {
      return {
        id: generateMediaId(),
        name: file.name,
        dataUrl: compressedDataUrl,
        mimeType: outputMime,
        sizeLabel: formatBytes(compressedBytes),
      };
    }
  } catch {
    // Fall back to original dataUrl if canvas processing fails
  }

  return {
    id: generateMediaId(),
    name: file.name,
    dataUrl: rawDataUrl,
    mimeType: file.type,
    sizeLabel: formatBytes(file.size),
  };
}

export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Optimizes an image client-side and uploads it to Vercel Blob (/api/upload)
 * when running with the Vercel backend. Falls back to the optimized data URL
 * in local Vite-only mode.
 */
export async function uploadImageAttachment(
  file: File,
  useCloudUpload: boolean,
): Promise<MediaAttachment> {
  const localAttachment = await processImageFile(file);

  if (!useCloudUpload) {
    return localAttachment;
  }

  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(localAttachment),
  });

  if (!response.ok) {
    let message = 'Falha ao enviar imagem para a nuvem.';
    try {
      const errData = (await response.json()) as { error?: string };
      if (errData.error) message = errData.error;
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(message);
  }

  const payload = (await response.json()) as { attachment: MediaAttachment };
  return payload.attachment;
}

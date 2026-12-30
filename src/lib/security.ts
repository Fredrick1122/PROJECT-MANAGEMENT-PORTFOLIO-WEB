export const ADMIN_EMAILS = [
  'gabriellamptey116@gmail.com',
  'dogbatseyfredrick@gmail.com',
] as const;

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/pjpeg': 'jpg',
  'image/jfif': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const ALLOWED_PDF_MIME: Record<string, string> = {
  'application/pdf': 'pdf',
};

/**
 * Allows only https://, mailto:, tel:, and clean relative / paths.
 * Blocks javascript:, data:, vbscript:, and insecure http:// external links.
 */
export function sanitizeHref(raw: string | null | undefined, fallback = '#'): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('blob:')) return trimmed;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return fallback;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'https:' || protocol === 'mailto:' || protocol === 'tel:') {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeImageSrc(raw: string | null | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('blob:')) return trimmed;
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? '' : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol.toLowerCase() === 'https:' ? trimmed : '';
  } catch {
    return '';
  }
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.trim().length <= 200;
}

export function validatePasswordComplexity(password: string): string[] {
  const issues: string[] = [];
  if (password.length < 12) issues.push('At least 12 characters');
  if (!/[A-Z]/.test(password)) issues.push('One uppercase letter');
  if (!/[a-z]/.test(password)) issues.push('One lowercase letter');
  if (!/[0-9]/.test(password)) issues.push('One number');
  if (!/[^A-Za-z0-9]/.test(password)) issues.push('One symbol (e.g. !@#$%^&*)');
  return issues;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function generateSafeStoragePath(folder: string, ext: 'jpg' | 'png' | 'webp' | 'pdf'): string {
  const cleanFolder = folder.replace(/[^a-z0-9\-_]/gi, '').toLowerCase() || 'uploads';
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `${cleanFolder}/${id}.${ext}`;
}

async function readMagicBytes(file: File, length = 12): Promise<Uint8Array> {
  const slice = file.slice(0, length);
  const buffer = await slice.arrayBuffer();
  return new Uint8Array(buffer);
}

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function isPng(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  );
}

function isWebp(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50 // P
  );
}

function isPdf(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  );
}

export async function validateUploadFile(
  file: File,
  kind: 'image' | 'pdf'
): Promise<{ ok: true; ext: 'jpg' | 'png' | 'webp' | 'pdf'; contentType: string } | { ok: false; error: string }> {
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.svg') || lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
    return { ok: false, error: 'SVG and HTML files are not allowed.' };
  }

  if (kind === 'image') {
    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: 'Images must be 5 MB or smaller.' };
    }
    const bytes = await readMagicBytes(file, 12);
    let ext = ALLOWED_IMAGE_MIME[file.type] as 'jpg' | 'png' | 'webp' | undefined;
    if (!ext) {
      if (isJpeg(bytes)) ext = 'jpg';
      else if (isPng(bytes)) ext = 'png';
      else if (isWebp(bytes)) ext = 'webp';
    }
    if (!ext) {
      return { ok: false, error: 'Only JPG, PNG, WebP, and JFIF images are allowed.' };
    }
    const matchesSignature =
      (ext === 'jpg' && isJpeg(bytes)) ||
      (ext === 'png' && isPng(bytes)) ||
      (ext === 'webp' && isWebp(bytes));
    if (!matchesSignature) {
      return { ok: false, error: 'File contents do not match a valid JPG, PNG, or WebP image.' };
    }
    const contentType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    return { ok: true, ext, contentType };
  }

  const ext = ALLOWED_PDF_MIME[file.type] as 'pdf' | undefined;
  if (!ext || !lowerName.endsWith('.pdf')) {
    return { ok: false, error: 'Only PDF files are allowed.' };
  }
  if (file.size === 0 || file.size > MAX_PDF_BYTES) {
    return { ok: false, error: 'PDF files must be 15 MB or smaller.' };
  }
  const bytes = await readMagicBytes(file, 8);
  if (!isPdf(bytes)) {
    return { ok: false, error: 'File contents do not match a valid PDF document.' };
  }
  return { ok: true, ext: 'pdf', contentType: 'application/pdf' };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

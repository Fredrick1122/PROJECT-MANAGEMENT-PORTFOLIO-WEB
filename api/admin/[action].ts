import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 8;
const MAX_PASSWORD_LENGTH = 256;
const MAX_BODY_BYTES = 16 * 1024;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const EPHEMERAL_HMAC_KEY = crypto.randomBytes(32);
const failedAttempts = new Map<string, RateLimitEntry>();
const revokedTokenHashes = new Set<string>();

type VercelRequest = IncomingMessage & {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
};

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function getEnvAdminPassword(): string | null {
  const val = process.env.ADMIN_PASSWORD;
  if (typeof val === 'string' && val.length > 0) {
    return val;
  }
  return null;
}

function getSigningKey(adminPassword: string): Buffer {
  const explicit = process.env.ADMIN_SESSION_SECRET;
  if (typeof explicit === 'string' && explicit.length >= 16) {
    return crypto.createHash('sha256').update(explicit, 'utf8').digest();
  }
  // Derive deterministically from ADMIN_PASSWORD so stateless tokens verify across Vercel instances
  return crypto.createHmac('sha256', 'portfolio-admin-session-v1').update(adminPassword, 'utf8').digest();
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const macA = crypto.createHmac('sha256', EPHEMERAL_HMAC_KEY).update(a, 'utf8').digest();
  const macB = crypto.createHmac('sha256', EPHEMERAL_HMAC_KEY).update(b, 'utf8').digest();
  return crypto.timingSafeEqual(macA, macB);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function issueSignedToken(adminPassword: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(16).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ exp: expiresAt, n: nonce }), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey(adminPassword))
    .update(payload, 'utf8')
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySignedToken(token: string, adminPassword: string): boolean {
  if (!token || token.length > 512) return false;
  if (revokedTokenHashes.has(hashToken(token))) return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx !== token.lastIndexOf('.')) return false;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSigningKey(adminPassword))
    .update(payload, 'utf8')
    .digest('base64url');

  if (!timingSafeCompareStrings(sig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: unknown;
    };
    if (typeof decoded.exp !== 'number' || decoded.exp <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function extractBearerToken(req: IncomingMessage): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token || token.length > 512) return null;
  return token;
}

function getClientKey(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = failedAttempts.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    if (entry) failedAttempts.delete(clientKey);
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedAttempt(clientKey: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    failedAttempts.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body) as unknown;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let total = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        req.destroy();
        resolve({});
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = raw ? (JSON.parse(raw) as unknown) : {};
        resolve(
          parsed && typeof parsed === 'object' && !Array.isArray(parsed)
            ? (parsed as Record<string, unknown>)
            : {}
        );
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function getAction(req: VercelRequest): string {
  const qAction = req.query?.action;
  if (typeof qAction === 'string' && qAction) return qAction;
  if (Array.isArray(qAction) && qAction[0]) return qAction[0];
  const urlPath = (req.url || '').split('?')[0];
  const match = urlPath.match(/\/api\/admin\/([a-z-]+)\/?$/i);
  return match?.[1] || '';
}

export default async function handler(req: VercelRequest, res: ServerResponse): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  const action = getAction(req);
  const envPassword = getEnvAdminPassword();

  if (action === 'status' && method === 'GET') {
    if (envPassword !== null) {
      sendJson(res, 200, { configured: true, source: 'env', requiresEnvSetup: false });
      return;
    }
    sendJson(res, 200, { configured: false, source: 'none', requiresEnvSetup: true });
    return;
  }

  if (action === 'setup' && method === 'POST') {
    sendJson(res, envPassword !== null ? 409 : 503, {
      error:
        envPassword !== null
          ? 'Admin password is already managed by server configuration.'
          : 'Add ADMIN_PASSWORD in your Vercel Project Settings (Environment Variables) and redeploy to enable admin login.',
      requiresEnvSetup: envPassword === null,
    });
    return;
  }

  if (action === 'login' && method === 'POST') {
    if (envPassword === null) {
      sendJson(res, 503, {
        error:
          'Add ADMIN_PASSWORD in your Vercel Project Settings (Environment Variables) and redeploy to enable admin login.',
        requiresEnvSetup: true,
      });
      return;
    }

    const clientKey = getClientKey(req);
    const rate = checkRateLimit(clientKey);
    if (!rate.allowed) {
      const minutes = Math.ceil(rate.retryAfterSec / 60);
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      sendJson(res, 429, {
        error: `Too many incorrect attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
      });
      return;
    }

    const body = await readJsonBody(req);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || password.length > MAX_PASSWORD_LENGTH) {
      sendJson(res, 400, { error: 'Please enter the admin password.' });
      return;
    }

    if (!timingSafeCompareStrings(password, envPassword)) {
      recordFailedAttempt(clientKey);
      sendJson(res, 401, { error: 'Incorrect password.' });
      return;
    }

    failedAttempts.delete(clientKey);
    const session = issueSignedToken(envPassword);
    sendJson(res, 200, {
      token: session.token,
      expiresAt: session.expiresAt,
      source: 'env',
    });
    return;
  }

  if (action === 'verify' && method === 'GET') {
    if (envPassword === null) {
      sendJson(res, 401, { error: 'Admin password is not configured.' });
      return;
    }
    const token = extractBearerToken(req);
    if (!token || !verifySignedToken(token, envPassword)) {
      sendJson(res, 401, { error: 'Session expired. Please unlock again.' });
      return;
    }
    sendJson(res, 200, { ok: true, source: 'env' });
    return;
  }

  if (action === 'change-password' && method === 'POST') {
    sendJson(res, 409, {
      error:
        'Password is managed via the ADMIN_PASSWORD environment variable in Vercel Settings.',
    });
    return;
  }

  if (action === 'logout' && method === 'POST') {
    const token = extractBearerToken(req);
    if (token) {
      revokedTokenHashes.add(hashToken(token));
    }
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 404, { error: 'Not found.' });
}

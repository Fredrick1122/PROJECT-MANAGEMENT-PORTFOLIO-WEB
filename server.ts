import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Server-only credential store (stores salted scrypt hash only, never plaintext)
const DATA_DIR = path.resolve(__dirname, '.data');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 8;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 256;

const EPHEMERAL_HMAC_KEY = crypto.randomBytes(32);

interface StoredCredential {
  algorithm: 'scrypt';
  salt: string;
  hash: string;
  updatedAt: string;
}

interface SessionRecord {
  expiresAt: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const activeSessions = new Map<string, SessionRecord>();
const failedAttempts = new Map<string, RateLimitEntry>();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function hashPasswordScrypt(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64, { N: 16384, r: 8, p: 1 });
  return { salt: actualSalt, hash: derived.toString('hex') };
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const macA = crypto.createHmac('sha256', EPHEMERAL_HMAC_KEY).update(a, 'utf8').digest();
  const macB = crypto.createHmac('sha256', EPHEMERAL_HMAC_KEY).update(b, 'utf8').digest();
  return crypto.timingSafeEqual(macA, macB);
}

function getEnvAdminPassword(): string | null {
  const val = process.env.ADMIN_PASSWORD;
  if (typeof val === 'string' && val.length > 0) {
    return val;
  }
  return null;
}

function readStoredCredential(): StoredCredential | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredCredential>;
    if (
      parsed.algorithm === 'scrypt' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      /^[0-9a-f]{32}$/i.test(parsed.salt) &&
      /^[0-9a-f]{128}$/i.test(parsed.hash)
    ) {
      return {
        algorithm: 'scrypt',
        salt: parsed.salt,
        hash: parsed.hash,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function writeCredentialExclusive(cred: StoredCredential): boolean {
  ensureDataDir();
  try {
    fs.writeFileSync(AUTH_FILE, JSON.stringify(cred), {
      encoding: 'utf8',
      flag: 'wx',
      mode: 0o600,
    });
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'EEXIST') {
      return false;
    }
    throw err;
  }
}

function writeCredentialAtomic(cred: StoredCredential): void {
  ensureDataDir();
  const tempFile = path.resolve(DATA_DIR, `admin-auth.${crypto.randomBytes(6).toString('hex')}.tmp`);
  if (!tempFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid credential path.');
  }
  fs.writeFileSync(tempFile, JSON.stringify(cred), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempFile, AUTH_FILE);
}

function getAuthSource(): 'env' | 'setup' | 'none' {
  if (getEnvAdminPassword()) return 'env';
  if (readStoredCredential()) return 'setup';
  return 'none';
}

function verifyPassword(candidate: string): { ok: boolean; source: 'env' | 'setup' | 'none' } {
  const envPassword = getEnvAdminPassword();
  if (envPassword !== null) {
    return { ok: timingSafeCompareStrings(candidate, envPassword), source: 'env' };
  }

  const stored = readStoredCredential();
  if (!stored) {
    return { ok: false, source: 'none' };
  }

  const derived = crypto.scryptSync(candidate, stored.salt, 64, { N: 16384, r: 8, p: 1 });
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) {
    return { ok: false, source: 'setup' };
  }
  return { ok: crypto.timingSafeEqual(derived, expected), source: 'setup' };
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [key, session] of activeSessions.entries()) {
    if (session.expiresAt <= now) {
      activeSessions.delete(key);
    }
  }
}

function issueSessionToken(): { token: string; expiresAt: number } {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  activeSessions.set(hashToken(token), { expiresAt });
  return { token, expiresAt };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token || token.length > 256) return null;
  return token;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  pruneExpiredSessions();
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const session = activeSessions.get(hashToken(token));
  if (!session || session.expiresAt <= Date.now()) {
    res.status(401).json({ error: 'Session expired. Please unlock again.' });
    return;
  }
  // Sliding expiration window on active use
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  next();
}

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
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

function clearFailedAttempts(clientKey: string): void {
  failedAttempts.delete(clientKey);
}

function isValidPasswordInput(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length >= MIN_PASSWORD_LENGTH &&
    value.length <= MAX_PASSWORD_LENGTH
  );
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (req.path.startsWith('/api/admin') || req.path.startsWith('/admin')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  // Check whether an admin password is already configured
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const source = getAuthSource();
    res.json({ configured: source !== 'none', source });
  });

  // First-run one-time admin password setup (disabled when ADMIN_PASSWORD env var is set or already claimed)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (getEnvAdminPassword() !== null) {
      res.status(409).json({
        error: 'Admin password is already managed by server configuration.',
      });
      return;
    }

    const body = req.body as { password?: unknown; confirmPassword?: unknown } | undefined;
    const password = body?.password;
    const confirmPassword = body?.confirmPassword;

    if (!isValidPasswordInput(password)) {
      res.status(400).json({
        error: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
      });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const { salt, hash } = hashPasswordScrypt(password);
    const created = writeCredentialExclusive({
      algorithm: 'scrypt',
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    });

    if (!created) {
      res.status(409).json({
        error: 'Admin password has already been set up. Please enter it to unlock.',
      });
      return;
    }

    const session = issueSessionToken();
    res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt,
      source: 'setup',
    });
  });

  // Password-only admin login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    const rate = checkRateLimit(clientKey);
    if (!rate.allowed) {
      const minutes = Math.ceil(rate.retryAfterSec / 60);
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `Too many incorrect attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
      });
      return;
    }

    const body = req.body as { password?: unknown } | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password || password.length > MAX_PASSWORD_LENGTH) {
      res.status(400).json({ error: 'Please enter the admin password.' });
      return;
    }

    const result = verifyPassword(password);
    if (result.source === 'none') {
      res.status(409).json({ error: 'Admin password has not been set up yet.' });
      return;
    }

    if (!result.ok) {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }

    clearFailedAttempts(clientKey);
    const session = issueSessionToken();
    res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      source: result.source,
    });
  });

  // Verify existing Bearer session token
  app.get('/api/admin/verify', requireAdminAuth, (_req: Request, res: Response) => {
    const source = getAuthSource();
    res.json({ ok: true, source });
  });

  // Change password (only when managed via first-run setup; env ADMIN_PASSWORD always takes precedence)
  app.post('/api/admin/change-password', requireAdminAuth, (req: Request, res: Response) => {
    if (getEnvAdminPassword() !== null) {
      res.status(409).json({
        error: 'Password is set via the ADMIN_PASSWORD environment variable and must be updated in Settings.',
      });
      return;
    }

    const clientKey = getClientKey(req);
    const rate = checkRateLimit(clientKey);
    if (!rate.allowed) {
      const minutes = Math.ceil(rate.retryAfterSec / 60);
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `Too many incorrect attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
      });
      return;
    }

    const body = req.body as
      | { currentPassword?: unknown; newPassword?: unknown; confirmPassword?: unknown }
      | undefined;

    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = body?.newPassword;
    const confirmPassword = body?.confirmPassword;

    if (!currentPassword || currentPassword.length > MAX_PASSWORD_LENGTH) {
      res.status(400).json({ error: 'Please enter your current password.' });
      return;
    }
    if (!isValidPasswordInput(newPassword)) {
      res.status(400).json({
        error: `New password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      res.status(400).json({ error: 'New passwords do not match.' });
      return;
    }

    const check = verifyPassword(currentPassword);
    if (!check.ok) {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    clearFailedAttempts(clientKey);
    const { salt, hash } = hashPasswordScrypt(newPassword);
    writeCredentialAtomic({
      algorithm: 'scrypt',
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    });

    // Revoke all previous sessions and issue a fresh token
    activeSessions.clear();
    const session = issueSessionToken();
    res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      source: 'setup',
    });
  });

  // Lock / log out admin session immediately
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      activeSessions.delete(hashToken(token));
    }
    res.json({ ok: true });
  });

  // Unknown API routes return JSON 404 instead of SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found.' });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      if (indexHtml.startsWith(distDir + path.sep) && fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

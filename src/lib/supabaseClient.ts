import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
const CONFIGURED_SITE_URL =
  (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() || '';

function isValidSupabaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured =
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY) &&
  isValidSupabaseUrl(SUPABASE_URL) &&
  !SUPABASE_URL.includes('YOUR_PROJECT_REF');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null;

/**
 * Only allow password reset redirects to the configured live site URL
 * or local development origins.
 */
export function getPasswordResetRedirectUrl(): string {
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const isLocal =
    currentOrigin.startsWith('http://localhost:') ||
    currentOrigin.startsWith('http://127.0.0.1:');

  if (isLocal) {
    return `${currentOrigin}/admin/reset-password`;
  }

  if (CONFIGURED_SITE_URL) {
    try {
      const normalized = new URL(CONFIGURED_SITE_URL).origin;
      if (normalized.startsWith('https://')) {
        return `${normalized}/admin/reset-password`;
      }
    } catch {
      // fall through
    }
  }

  if (currentOrigin.startsWith('https://')) {
    return `${currentOrigin}/admin/reset-password`;
  }

  return 'http://localhost:3000/admin/reset-password';
}

export const PUBLIC_BUCKET = 'portfolio-public';
export const DRAFTS_BUCKET = 'portfolio-drafts';

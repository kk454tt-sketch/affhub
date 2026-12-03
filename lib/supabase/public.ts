import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types';
import { getSupabasePublicConfig } from './env';

/**
 * Pure anon Supabase client for public pages (/, /p/[slug]).
 * Uses only the anon key with no session cookies so RLS public policies apply strictly.
 */
export function createPublicAnonClient() {
  const { url, anonKey } = getSupabasePublicConfig();

  return createClient<Database>(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

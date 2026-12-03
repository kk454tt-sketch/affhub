import { redirect } from 'next/navigation';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from './types';
import { createServerSupabaseClient } from './supabase/server';

export interface AdminContext {
  supabase: SupabaseClient<Database>;
  user: User;
}

export async function getVerifiedAdmin(): Promise<AdminContext | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: adminRow, error: adminError } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return null;
  }

  return { supabase, user };
}

export async function requireAdminOrRedirect(): Promise<AdminContext> {
  const context = await getVerifiedAdmin();
  if (!context) {
    redirect('/admin/login');
  }
  return context;
}

export async function requireAdmin(): Promise<AdminContext> {
  const context = await getVerifiedAdmin();
  if (!context) {
    throw new Error('Unauthorized');
  }
  return context;
}

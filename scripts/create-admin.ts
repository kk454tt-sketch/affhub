import path from 'node:path';
import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../lib/types';

config({ path: path.resolve(process.cwd(), '.env.local') });
config({ path: path.resolve(process.cwd(), '.env') });

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function findUserIdByEmail(
  supabase: ReturnType<typeof createClient<Database>>,
  email: string
): Promise<string | null> {
  const normalizedTarget = email.toLowerCase();
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) {
      throw new Error(`Failed to list users: ${error.message}`);
    }

    const match = data.users.find(
      (u) => u.email?.toLowerCase() === normalizedTarget
    );
    if (match) {
      return match.id;
    }

    if (data.users.length < perPage) {
      return null;
    }
    page += 1;
  }
}

async function main() {
  const supabaseUrl = getRequiredEnv('NEXT_PUBLIC_SUPABASE_URL');
  const serviceRoleKey = getRequiredEnv('SUPABASE_SERVICE_ROLE_KEY');
  const adminEmail = getRequiredEnv('ADMIN_EMAIL');
  const adminPassword = getRequiredEnv('ADMIN_PASSWORD');

  const supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  let userId: string | null = null;

  const { data: created, error: createError } =
    await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
    });

  if (created.user) {
    userId = created.user.id;
  } else if (createError) {
    userId = await findUserIdByEmail(supabase, adminEmail);
    if (!userId) {
      throw new Error(`Could not create admin user: ${createError.message}`);
    }

    const { error: confirmError } = await supabase.auth.admin.updateUserById(
      userId,
      { email_confirm: true }
    );
    if (confirmError) {
      throw new Error(
        `Existing user found but failed to confirm email: ${confirmError.message}`
      );
    }
  }

  if (!userId) {
    throw new Error('Could not resolve admin user ID.');
  }

  const { error: upsertError } = await supabase
    .from('admins')
    .upsert({ user_id: userId }, { onConflict: 'user_id' });

  if (upsertError) {
    throw new Error(
      `Failed to insert user into public.admins: ${upsertError.message}`
    );
  }

  console.log(`Admin ready for ${adminEmail} (${userId})`);
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : 'Unexpected error';
  console.error(message);
  process.exit(1);
});

'use server';

import { cookies } from 'next/headers';
import { COUNTRY_COOKIE_NAME, isCountry, type Country } from '@/lib/countries';

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function setCountry(
  code: string
): Promise<{ ok: boolean; country?: Country }> {
  if (!isCountry(code)) {
    return { ok: false };
  }

  const cookieStore = await cookies();
  cookieStore.set(COUNTRY_COOKIE_NAME, code, {
    maxAge: ONE_YEAR_SECONDS,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  return { ok: true, country: code };
}

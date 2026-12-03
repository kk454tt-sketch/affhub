import { cookies, headers } from 'next/headers';
import {
  COUNTRY_COOKIE_NAME,
  isCountry,
  mapToSupportedCountry,
  type Country,
} from './countries';

export type { Country } from './countries';

export async function getCountry(queryCountry?: string): Promise<Country> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(COUNTRY_COOKIE_NAME)?.value;
  if (cookieValue === 'GB') {
    return 'UK';
  }
  if (isCountry(cookieValue)) {
    return cookieValue;
  }

  if (process.env.NODE_ENV !== 'production' && queryCountry) {
    return mapToSupportedCountry(queryCountry);
  }

  const headerStore = await headers();
  const headerCountry = headerStore.get('x-vercel-ip-country');
  return mapToSupportedCountry(headerCountry);
}

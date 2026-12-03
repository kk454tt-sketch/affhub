import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockCookiesGet = vi.fn();
const mockHeadersGet = vi.fn();

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({
    get: mockCookiesGet,
  })),
  headers: vi.fn(async () => ({
    get: mockHeadersGet,
  })),
}));

import { getCountry } from '../country';

describe('getCountry', () => {
  beforeEach(() => {
    mockCookiesGet.mockReset();
    mockHeadersGet.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('prefers valid affhub_country cookie over header and query param', async () => {
    mockCookiesGet.mockReturnValue({ value: 'BR' });
    mockHeadersGet.mockReturnValue('IN');

    await expect(getCountry('MX')).resolves.toBe('BR');
  });

  it('ignores invalid cookie value and falls back to x-vercel-ip-country header', async () => {
    mockCookiesGet.mockReturnValue({ value: 'FR' });
    mockHeadersGet.mockReturnValue('IN');

    await expect(getCountry()).resolves.toBe('IN');
  });

  it('maps supported x-vercel-ip-country values and defaults unknown or missing to US', async () => {
    mockCookiesGet.mockReturnValue(undefined);

    mockHeadersGet.mockReturnValue('MX');
    await expect(getCountry()).resolves.toBe('MX');

    mockHeadersGet.mockReturnValue('ID');
    await expect(getCountry()).resolves.toBe('ID');

    mockHeadersGet.mockReturnValue('DE');
    await expect(getCountry()).resolves.toBe('US');

    mockHeadersGet.mockReturnValue(null);
    await expect(getCountry()).resolves.toBe('US');
  });

  it('allows ?country=XX override in non-production when no cookie is set', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    mockCookiesGet.mockReturnValue(undefined);
    mockHeadersGet.mockReturnValue('US');

    await expect(getCountry('IN')).resolves.toBe('IN');
    await expect(getCountry('FR')).resolves.toBe('US');
  });

  it('ignores ?country=XX override in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    mockCookiesGet.mockReturnValue(undefined);
    mockHeadersGet.mockReturnValue('BR');

    await expect(getCountry('IN')).resolves.toBe('BR');
  });
});

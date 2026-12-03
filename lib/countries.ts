export const COUNTRIES = ['US', 'IN', 'BR', 'MX', 'ID'] as const;

export type Country = (typeof COUNTRIES)[number];

export const COUNTRY_COOKIE_NAME = 'affhub_country';

export interface CountryInfo {
  code: Country;
  name: string;
  flag: string;
  optionLabel: string;
  shortLabel: string;
  fullLabel: string;
}

export const COUNTRY_INFO: Record<Country, CountryInfo> = {
  US: {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    optionLabel: '🇺🇸 US – United States',
    shortLabel: '🇺🇸 US',
    fullLabel: '🇺🇸 United States',
  },
  IN: {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    optionLabel: '🇮🇳 IN – India',
    shortLabel: '🇮🇳 IN',
    fullLabel: '🇮🇳 India',
  },
  BR: {
    code: 'BR',
    name: 'Brazil',
    flag: '🇧🇷',
    optionLabel: '🇧🇷 BR – Brazil',
    shortLabel: '🇧🇷 BR',
    fullLabel: '🇧🇷 Brazil',
  },
  MX: {
    code: 'MX',
    name: 'Mexico',
    flag: '🇲🇽',
    optionLabel: '🇲🇽 MX – Mexico',
    shortLabel: '🇲🇽 MX',
    fullLabel: '🇲🇽 Mexico',
  },
  ID: {
    code: 'ID',
    name: 'Indonesia',
    flag: '🇮🇩',
    optionLabel: '🇮🇩 ID – Indonesia',
    shortLabel: '🇮🇩 ID',
    fullLabel: '🇮🇩 Indonesia',
  },
};

export const COUNTRY_LIST: readonly CountryInfo[] = COUNTRIES.map(
  (code) => COUNTRY_INFO[code]
);

export function isCountry(value: unknown): value is Country {
  return (
    typeof value === 'string' &&
    (COUNTRIES as readonly string[]).includes(value)
  );
}

export function mapToSupportedCountry(value: string | null | undefined): Country {
  if (!value) return 'US';
  const upper = value.trim().toUpperCase();
  return isCountry(upper) ? upper : 'US';
}

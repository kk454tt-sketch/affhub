export const COUNTRIES = [
  'US',
  'IN',
  'BR',
  'MX',
  'DE',
  'UK',
  'FR',
  'CA',
  'IT',
  'TR',
  'ES',
  'JP',
  'AU',
  'NL',
  'SA',
  'AE',
  'SG',
] as const;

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
  DE: {
    code: 'DE',
    name: 'Germany',
    flag: '🇩🇪',
    optionLabel: '🇩🇪 DE – Germany',
    shortLabel: '🇩🇪 DE',
    fullLabel: '🇩🇪 Germany',
  },
  UK: {
    code: 'UK',
    name: 'United Kingdom',
    flag: '🇬🇧',
    optionLabel: '🇬🇧 UK – United Kingdom',
    shortLabel: '🇬🇧 UK',
    fullLabel: '🇬🇧 United Kingdom',
  },
  FR: {
    code: 'FR',
    name: 'France',
    flag: '🇫🇷',
    optionLabel: '🇫🇷 FR – France',
    shortLabel: '🇫🇷 FR',
    fullLabel: '🇫🇷 France',
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    optionLabel: '🇨🇦 CA – Canada',
    shortLabel: '🇨🇦 CA',
    fullLabel: '🇨🇦 Canada',
  },
  IT: {
    code: 'IT',
    name: 'Italy',
    flag: '🇮🇹',
    optionLabel: '🇮🇹 IT – Italy',
    shortLabel: '🇮🇹 IT',
    fullLabel: '🇮🇹 Italy',
  },
  TR: {
    code: 'TR',
    name: 'Turkey',
    flag: '🇹🇷',
    optionLabel: '🇹🇷 TR – Turkey',
    shortLabel: '🇹🇷 TR',
    fullLabel: '🇹🇷 Turkey',
  },
  ES: {
    code: 'ES',
    name: 'Spain',
    flag: '🇪🇸',
    optionLabel: '🇪🇸 ES – Spain',
    shortLabel: '🇪🇸 ES',
    fullLabel: '🇪🇸 Spain',
  },
  JP: {
    code: 'JP',
    name: 'Japan',
    flag: '🇯🇵',
    optionLabel: '🇯🇵 JP – Japan',
    shortLabel: '🇯🇵 JP',
    fullLabel: '🇯🇵 Japan',
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    flag: '🇦🇺',
    optionLabel: '🇦🇺 AU – Australia',
    shortLabel: '🇦🇺 AU',
    fullLabel: '🇦🇺 Australia',
  },
  NL: {
    code: 'NL',
    name: 'Netherlands',
    flag: '🇳🇱',
    optionLabel: '🇳🇱 NL – Netherlands',
    shortLabel: '🇳🇱 NL',
    fullLabel: '🇳🇱 Netherlands',
  },
  SA: {
    code: 'SA',
    name: 'Saudi Arabia',
    flag: '🇸🇦',
    optionLabel: '🇸🇦 SA – Saudi Arabia',
    shortLabel: '🇸🇦 SA',
    fullLabel: '🇸🇦 Saudi Arabia',
  },
  AE: {
    code: 'AE',
    name: 'UAE',
    flag: '🇦🇪',
    optionLabel: '🇦🇪 AE – UAE',
    shortLabel: '🇦🇪 AE',
    fullLabel: '🇦🇪 UAE',
  },
  SG: {
    code: 'SG',
    name: 'Singapore',
    flag: '🇸🇬',
    optionLabel: '🇸🇬 SG – Singapore',
    shortLabel: '🇸🇬 SG',
    fullLabel: '🇸🇬 Singapore',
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

export function mapToSupportedCountry(
  value: string | null | undefined
): Country {
  if (!value) return 'US';
  const upper = value.trim().toUpperCase();
  if (upper === 'GB') return 'UK';
  return isCountry(upper) ? upper : 'US';
}

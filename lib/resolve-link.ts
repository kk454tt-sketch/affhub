import { isCountry, type Country } from './countries';

export interface ProductLinkInput {
  country_code: string;
  url: string;
  in_stock: boolean;
}

export type ResolveLinkResult =
  | {
      status: 'ok';
      url: string;
      openedCountry: Country;
      isFallback: boolean;
    }
  | {
      status: 'out_of_stock';
      country: Country;
    }
  | {
      status: 'unavailable';
    };

export function resolveLink(
  links: ReadonlyArray<ProductLinkInput>,
  countryInput: Country | string
): ResolveLinkResult {
  const country: Country = isCountry(countryInput) ? countryInput : 'US';

  const linksByCountry = new Map<string, ProductLinkInput>();
  for (const link of links) {
    linksByCountry.set(link.country_code, link);
  }

  const countryLink = linksByCountry.get(country);
  if (countryLink) {
    if (countryLink.in_stock) {
      return {
        status: 'ok',
        url: countryLink.url,
        openedCountry: country,
        isFallback: false,
      };
    }

    return {
      status: 'out_of_stock',
      country,
    };
  }

  if (country !== 'US') {
    const usLink = linksByCountry.get('US');
    if (usLink) {
      if (usLink.in_stock) {
        return {
          status: 'ok',
          url: usLink.url,
          openedCountry: 'US',
          isFallback: true,
        };
      }

      return {
        status: 'out_of_stock',
        country: 'US',
      };
    }
  }

  return { status: 'unavailable' };
}

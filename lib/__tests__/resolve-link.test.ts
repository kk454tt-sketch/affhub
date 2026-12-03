import { describe, expect, it } from 'vitest';
import { resolveLink, type ProductLinkInput } from '../resolve-link';

const US_URL = 'https://www.amazon.com/dp/B000000001';
const IN_URL = 'https://www.amazon.in/dp/B000000002';
const BR_URL = 'https://www.amazon.com.br/dp/B000000003';
const UK_URL = 'https://www.amazon.co.uk/dp/B000000004';

describe('resolveLink', () => {
  it('returns IN link when IN link exists and is in stock', () => {
    const links: ProductLinkInput[] = [
      { country_code: 'US', url: US_URL, in_stock: true },
      { country_code: 'IN', url: IN_URL, in_stock: true },
    ];

    expect(resolveLink(links, 'IN')).toEqual({
      status: 'ok',
      url: IN_URL,
      openedCountry: 'IN',
      isFallback: false,
    });
  });

  it('returns out_of_stock for IN when IN link is out of stock and does not fall back to US', () => {
    const links: ProductLinkInput[] = [
      { country_code: 'US', url: US_URL, in_stock: true },
      { country_code: 'IN', url: IN_URL, in_stock: false },
    ];

    expect(resolveLink(links, 'IN')).toEqual({
      status: 'out_of_stock',
      country: 'IN',
    });
  });

  it('falls back to US when IN has no link and US is in stock', () => {
    const links: ProductLinkInput[] = [
      { country_code: 'US', url: US_URL, in_stock: true },
    ];

    expect(resolveLink(links, 'IN')).toEqual({
      status: 'ok',
      url: US_URL,
      openedCountry: 'US',
      isFallback: true,
    });
  });

  it('falls back to US when SG has no link and US is in stock', () => {
    const links: ProductLinkInput[] = [
      { country_code: 'US', url: US_URL, in_stock: true },
    ];

    expect(resolveLink(links, 'SG')).toEqual({
      status: 'ok',
      url: US_URL,
      openedCountry: 'US',
      isFallback: true,
    });
  });

  it('returns out_of_stock for US when falling back to an out-of-stock US link', () => {
    const links: ProductLinkInput[] = [
      { country_code: 'US', url: US_URL, in_stock: false },
    ];

    expect(resolveLink(links, 'IN')).toEqual({
      status: 'out_of_stock',
      country: 'US',
    });
  });

  it('returns BR and UK links when present and in stock', () => {
    const links: ProductLinkInput[] = [
      { country_code: 'US', url: US_URL, in_stock: true },
      { country_code: 'BR', url: BR_URL, in_stock: true },
      { country_code: 'UK', url: UK_URL, in_stock: true },
    ];

    expect(resolveLink(links, 'BR')).toEqual({
      status: 'ok',
      url: BR_URL,
      openedCountry: 'BR',
      isFallback: false,
    });

    expect(resolveLink(links, 'UK')).toEqual({
      status: 'ok',
      url: UK_URL,
      openedCountry: 'UK',
      isFallback: false,
    });
  });

  it('returns US link when US is selected and only US link exists', () => {
    const links: ProductLinkInput[] = [
      { country_code: 'US', url: US_URL, in_stock: true },
    ];

    expect(resolveLink(links, 'US')).toEqual({
      status: 'ok',
      url: US_URL,
      openedCountry: 'US',
      isFallback: false,
    });
  });

  it('returns unavailable when no links exist at all', () => {
    expect(resolveLink([], 'US')).toEqual({ status: 'unavailable' });
    expect(resolveLink([], 'IN')).toEqual({ status: 'unavailable' });
  });

  it('treats unknown country input as US', () => {
    const links: ProductLinkInput[] = [
      { country_code: 'US', url: US_URL, in_stock: true },
      { country_code: 'IN', url: IN_URL, in_stock: true },
    ];

    expect(resolveLink(links, 'ID')).toEqual({
      status: 'ok',
      url: US_URL,
      openedCountry: 'US',
      isFallback: false,
    });
    expect(resolveLink(links, '')).toEqual({
      status: 'ok',
      url: US_URL,
      openedCountry: 'US',
      isFallback: false,
    });
    expect(resolveLink([], 'XX')).toEqual({ status: 'unavailable' });
  });
});

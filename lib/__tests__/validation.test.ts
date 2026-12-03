import { describe, expect, it } from 'vitest';
import {
  isAllowedAmazonUrl,
  productFormSchema,
  validateImageFile,
} from '../validation';
import { slugifyName } from '../slug';

describe('isAllowedAmazonUrl', () => {
  it('accepts supported https Amazon store and short domains', () => {
    expect(isAllowedAmazonUrl('https://www.amazon.com/dp/B012345678')).toBe(true);
    expect(isAllowedAmazonUrl('https://amazon.com/dp/B012345678')).toBe(true);
    expect(isAllowedAmazonUrl('https://smile.amazon.com/dp/B012345678')).toBe(true);
    expect(isAllowedAmazonUrl('https://www.amazon.in/dp/B012345678')).toBe(true);
    expect(isAllowedAmazonUrl('https://www.amazon.com.br/dp/B012345678')).toBe(true);
    expect(isAllowedAmazonUrl('https://www.amazon.com.mx/dp/B012345678')).toBe(true);
    expect(isAllowedAmazonUrl('https://amzn.to/3abc123')).toBe(true);
    expect(isAllowedAmazonUrl('https://amzn.in/d/3abc123')).toBe(true);
    expect(isAllowedAmazonUrl('https://a.co/d/3abc123')).toBe(true);
  });

  it('rejects non-https, non-Amazon, spoofed, and unsupported domains', () => {
    expect(isAllowedAmazonUrl('http://www.amazon.com/dp/B012345678')).toBe(false);
    expect(isAllowedAmazonUrl('javascript:alert(1)')).toBe(false);
    expect(isAllowedAmazonUrl('https://evilamazon.com/dp/B012345678')).toBe(false);
    expect(isAllowedAmazonUrl('https://amazon.com.evil.com/dp/B012345678')).toBe(false);
    expect(isAllowedAmazonUrl('https://user:pass@amazon.com/dp/B012345678')).toBe(false);
    expect(isAllowedAmazonUrl('https://www.amazon.co.uk/dp/B012345678')).toBe(false);
    expect(isAllowedAmazonUrl('https://sub.amzn.to/abc')).toBe(false);
    expect(isAllowedAmazonUrl('https://google.com')).toBe(false);
    expect(isAllowedAmazonUrl('')).toBe(false);
  });
});

describe('productFormSchema', () => {
  it('validates a product with US link and empty optional country links', () => {
    const parsed = productFormSchema.safeParse({
      name: 'Compact Mechanical Keyboard',
      description: 'Wireless 75% mechanical keyboard.',
      image_path: null,
      links: {
        US: { url: 'https://www.amazon.com/dp/B012345678', in_stock: true },
        IN: { url: '', in_stock: true },
        BR: { url: '', in_stock: true },
        MX: { url: '', in_stock: true },
        ID: { url: '', in_stock: true },
      },
    });

    expect(parsed.success).toBe(true);
  });

  it('requires a valid US URL and rejects bad optional country URLs', () => {
    const parsed = productFormSchema.safeParse({
      name: 'Keyboard',
      description: '',
      image_path: null,
      links: {
        US: { url: '', in_stock: true },
        IN: { url: 'https://notamazon.example/item', in_stock: true },
        BR: { url: '', in_stock: true },
        MX: { url: '', in_stock: true },
        ID: { url: '', in_stock: true },
      },
    });

    expect(parsed.success).toBe(false);
  });
});

describe('validateImageFile', () => {
  it('accepts jpeg, png, webp up to 5 MB and rejects others', () => {
    expect(validateImageFile({ type: 'image/jpeg', size: 1024 })).toEqual({
      ok: true,
      ext: 'jpg',
    });
    expect(validateImageFile({ type: 'image/png', size: 1024 })).toEqual({
      ok: true,
      ext: 'png',
    });
    expect(validateImageFile({ type: 'image/webp', size: 5 * 1024 * 1024 })).toEqual({
      ok: true,
      ext: 'webp',
    });
    expect(validateImageFile({ type: 'image/gif', size: 1024 }).ok).toBe(false);
    expect(
      validateImageFile({ type: 'image/jpeg', size: 5 * 1024 * 1024 + 1 }).ok
    ).toBe(false);
  });
});

describe('slugifyName', () => {
  it('generates lowercase hyphenated slugs', () => {
    expect(slugifyName('Sony WH-1000XM5 Headphones!')).toBe(
      'sony-wh-1000xm5-headphones'
    );
    expect(slugifyName('Café Grinder Pro')).toBe('cafe-grinder-pro');
    expect(slugifyName('---')).toBe('product');
  });
});

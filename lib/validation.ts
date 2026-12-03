import { z } from 'zod';
import { isCountry, type Country } from './countries';

export const ALLOWED_AMAZON_DOMAINS = [
  'amazon.com',
  'amazon.in',
  'amazon.com.br',
  'amazon.com.mx',
  'amazon.de',
  'amazon.co.uk',
  'amazon.fr',
  'amazon.ca',
  'amazon.it',
  'amazon.com.tr',
  'amazon.es',
  'amazon.co.jp',
  'amazon.com.au',
  'amazon.nl',
  'amazon.sa',
  'amazon.ae',
  'amazon.sg',
  'link.amazon',
  'amzn.to',
  'amzn.in',
  'amzn.eu',
  'amzn.asia',
  'a.co',
] as const;

const SHORT_AMAZON_DOMAINS = new Set<string>([
  'link.amazon',
  'amzn.to',
  'amzn.in',
  'amzn.eu',
  'amzn.asia',
  'a.co',
]);

export const MAX_PRODUCT_NAME_LENGTH = 120;
export const MAX_PRODUCT_DESCRIPTION_LENGTH = 1000;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export function cleanUrlInput(rawUrl: string): string {
  return rawUrl.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
}

export function isAllowedAmazonUrl(rawUrl: string): boolean {
  const cleaned = cleanUrlInput(rawUrl);
  if (!cleaned) return false;

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password) return false;

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname) return false;

  return ALLOWED_AMAZON_DOMAINS.some((domain) => {
    if (SHORT_AMAZON_DOMAINS.has(domain)) {
      return hostname === domain || hostname === `www.${domain}`;
    }
    return hostname === domain || hostname.endsWith(`.${domain}`);
  });
}

const AMAZON_URL_ERROR =
  'Must be an https:// Amazon or Amazon program URL (e.g. amazon.com, amazon.in, amazon.co.uk, link.amazon, amzn.to, a.co)';

export const requiredAmazonUrlSchema = z
  .string()
  .transform(cleanUrlInput)
  .pipe(
    z
      .string()
      .min(1, 'United States Amazon URL is required')
      .refine(isAllowedAmazonUrl, { message: AMAZON_URL_ERROR })
  );

export const optionalAmazonUrlSchema = z
  .string()
  .transform(cleanUrlInput)
  .refine((val) => val === '' || isAllowedAmazonUrl(val), {
    message: AMAZON_URL_ERROR,
  });

const linkEntryRequiredSchema = z.object({
  url: requiredAmazonUrlSchema,
  in_stock: z.boolean(),
});

const linkEntryOptionalSchema = z.object({
  url: optionalAmazonUrlSchema,
  in_stock: z.boolean(),
});

export const productFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string()
    .trim()
    .min(1, 'Product name is required')
    .max(
      MAX_PRODUCT_NAME_LENGTH,
      `Product name must be ${MAX_PRODUCT_NAME_LENGTH} characters or less`
    ),
  description: z
    .string()
    .trim()
    .max(
      MAX_PRODUCT_DESCRIPTION_LENGTH,
      `Description must be ${MAX_PRODUCT_DESCRIPTION_LENGTH} characters or less`
    ),
  image_path: z.string().trim().min(1).nullable(),
  links: z.object({
    US: linkEntryRequiredSchema,
    IN: linkEntryOptionalSchema,
    BR: linkEntryOptionalSchema,
    MX: linkEntryOptionalSchema,
    DE: linkEntryOptionalSchema,
    UK: linkEntryOptionalSchema,
    FR: linkEntryOptionalSchema,
    CA: linkEntryOptionalSchema,
    IT: linkEntryOptionalSchema,
    TR: linkEntryOptionalSchema,
    ES: linkEntryOptionalSchema,
    JP: linkEntryOptionalSchema,
    AU: linkEntryOptionalSchema,
    NL: linkEntryOptionalSchema,
    SA: linkEntryOptionalSchema,
    AE: linkEntryOptionalSchema,
    SG: linkEntryOptionalSchema,
  }),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export interface ProductFormErrors {
  form?: string;
  image_path?: string;
  name?: string;
  description?: string;
  links?: Partial<Record<Country, string>>;
}

export function extractProductFormErrors(error: z.ZodError): ProductFormErrors {
  const errors: ProductFormErrors = {};
  const linkErrors: Partial<Record<Country, string>> = {};

  for (const issue of error.issues) {
    const [first, second] = issue.path;
    if (first === 'name' && !errors.name) {
      errors.name = issue.message;
    } else if (first === 'description' && !errors.description) {
      errors.description = issue.message;
    } else if (first === 'image_path' && !errors.image_path) {
      errors.image_path = issue.message;
    } else if (first === 'links' && isCountry(second) && !linkErrors[second]) {
      linkErrors[second] = issue.message;
    } else if (!errors.form) {
      errors.form = issue.message;
    }
  }

  if (Object.keys(linkErrors).length > 0) {
    errors.links = linkErrors;
  }

  return errors;
}

export function getImageExtensionForMime(
  mimeType: string
): 'jpg' | 'png' | 'webp' | null {
  switch (mimeType) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return null;
  }
}

export function validateImageFile(file: {
  type: string;
  size: number;
}): { ok: true; ext: 'jpg' | 'png' | 'webp' } | { ok: false; error: string } {
  const ext = getImageExtensionForMime(file.type);
  if (!ext) {
    return {
      ok: false,
      error: 'Only JPEG, PNG, or WebP images are allowed.',
    };
  }
  if (file.size <= 0) {
    return {
      ok: false,
      error: 'Image file appears to be empty.',
    };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      ok: false,
      error: 'Image must be 5 MB or smaller.',
    };
  }
  return { ok: true, ext };
}

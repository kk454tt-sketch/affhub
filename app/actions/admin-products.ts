'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { COUNTRIES } from '@/lib/countries';
import { appendSlugSuffix, slugifyName } from '@/lib/slug';
import { PRODUCT_IMAGES_BUCKET } from '@/lib/storage';
import {
  extractProductFormErrors,
  productFormSchema,
  type ProductFormErrors,
  type ProductFormInput,
} from '@/lib/validation';

const uuidSchema = z.string().uuid();

export interface TogglePublishedResult {
  ok: boolean;
  error?: string;
}

export async function toggleProductPublishedAction(
  productId: string,
  nextPublished: boolean
): Promise<TogglePublishedResult> {
  if (!uuidSchema.safeParse(productId).success) {
    return { ok: false, error: 'Invalid product ID.' };
  }

  let adminContext;
  try {
    adminContext = await requireAdmin();
  } catch {
    return { ok: false, error: 'Unauthorized. Please log in again.' };
  }

  const { supabase } = adminContext;

  if (nextPublished) {
    const { data: usLink, error: linkError } = await supabase
      .from('product_links')
      .select('id')
      .eq('product_id', productId)
      .eq('country_code', 'US')
      .maybeSingle();

    if (linkError) {
      return { ok: false, error: 'Could not verify US link.' };
    }

    if (!usLink) {
      return {
        ok: false,
        error: 'A United States link is required to publish a product.',
      };
    }
  }

  const { data: updated, error } = await supabase
    .from('products')
    .update({ is_published: nextPublished })
    .eq('id', productId)
    .select('slug')
    .maybeSingle();

  if (error || !updated) {
    return { ok: false, error: 'Could not update published status.' };
  }

  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath(`/p/${updated.slug}`);

  return { ok: true };
}

export interface DeleteProductResult {
  ok: boolean;
  error?: string;
}

export async function deleteProductAction(
  productId: string
): Promise<DeleteProductResult> {
  if (!uuidSchema.safeParse(productId).success) {
    return { ok: false, error: 'Invalid product ID.' };
  }

  let adminContext;
  try {
    adminContext = await requireAdmin();
  } catch {
    return { ok: false, error: 'Unauthorized. Please log in again.' };
  }

  const { supabase } = adminContext;

  const { data: existing, error: fetchError } = await supabase
    .from('products')
    .select('slug, image_path')
    .eq('id', productId)
    .maybeSingle();

  if (fetchError) {
    return { ok: false, error: 'Could not look up product.' };
  }

  if (!existing) {
    return { ok: false, error: 'Product not found.' };
  }

  const { error: deleteError } = await supabase
    .from('products')
    .delete()
    .eq('id', productId);

  if (deleteError) {
    return { ok: false, error: 'Could not delete product.' };
  }

  if (existing.image_path) {
    try {
      await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .remove([existing.image_path]);
    } catch {
      // Best-effort cleanup of product image
    }
  }

  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath(`/p/${existing.slug}`);

  return { ok: true };
}

export interface SaveProductResult {
  ok: boolean;
  id?: string;
  errors?: ProductFormErrors;
}

async function generateUniqueSlug(
  supabase: Awaited<ReturnType<typeof requireAdmin>>['supabase'],
  name: string
): Promise<string> {
  const baseSlug = slugifyName(name);
  const { data: existingBase } = await supabase
    .from('products')
    .select('id')
    .eq('slug', baseSlug)
    .maybeSingle();

  if (!existingBase) {
    return baseSlug;
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 6);
    const candidate = appendSlugSuffix(baseSlug, suffix);
    const { data: existingCandidate } = await supabase
      .from('products')
      .select('id')
      .eq('slug', candidate)
      .maybeSingle();

    if (!existingCandidate) {
      return candidate;
    }
  }

  return appendSlugSuffix(baseSlug, crypto.randomUUID().slice(0, 8));
}

export async function saveProductAction(
  input: ProductFormInput
): Promise<SaveProductResult> {
  let adminContext;
  try {
    adminContext = await requireAdmin();
  } catch {
    return {
      ok: false,
      errors: { form: 'Unauthorized. Please log in again.' },
    };
  }

  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: extractProductFormErrors(parsed.error),
    };
  }

  const { supabase } = adminContext;
  const { id, name, description, image_path, links } = parsed.data;
  const cleanDescription = description.length > 0 ? description : null;

  let targetId = id;
  let targetSlug: string;
  let previousImagePath: string | null = null;

  if (targetId) {
    const { data: existing, error: fetchError } = await supabase
      .from('products')
      .select('id, slug, image_path')
      .eq('id', targetId)
      .maybeSingle();

    if (fetchError) {
      return {
        ok: false,
        errors: { form: 'Could not load existing product.' },
      };
    }

    if (!existing) {
      return {
        ok: false,
        errors: { form: 'Product not found.' },
      };
    }

    targetSlug = existing.slug;
    previousImagePath = existing.image_path;
  } else {
    targetId = crypto.randomUUID();
    targetSlug = await generateUniqueSlug(supabase, name);
  }

  // 1. Upsert the product (slug never changes after creation)
  const { error: upsertProductError } = await supabase.from('products').upsert(
    {
      id: targetId,
      slug: targetSlug,
      name,
      description: cleanDescription,
      image_path,
    },
    { onConflict: 'id' }
  );

  if (upsertProductError) {
    return {
      ok: false,
      errors: { form: 'Could not save product. Please try again.' },
    };
  }

  // 2. Delete product_links rows whose country is now empty
  const emptyCountries = COUNTRIES.filter(
    (code) => links[code].url.trim() === ''
  );

  if (emptyCountries.length > 0) {
    const { error: deleteLinksError } = await supabase
      .from('product_links')
      .delete()
      .eq('product_id', targetId)
      .in('country_code', emptyCountries);

    if (deleteLinksError) {
      return {
        ok: false,
        errors: { form: 'Could not update country links. Please try again.' },
      };
    }
  }

  // 3. Upsert the filled rows
  const filledLinks = COUNTRIES.filter((code) => links[code].url.trim() !== '').map(
    (code) => ({
      product_id: targetId,
      country_code: code,
      url: links[code].url.trim(),
      in_stock: links[code].in_stock,
    })
  );

  if (filledLinks.length > 0) {
    const { error: upsertLinksError } = await supabase
      .from('product_links')
      .upsert(filledLinks, { onConflict: 'product_id,country_code' });

    if (upsertLinksError) {
      return {
        ok: false,
        errors: { form: 'Could not save country links. Please try again.' },
      };
    }
  }

  // Best-effort cleanup of replaced saved image
  if (previousImagePath && previousImagePath !== image_path) {
    try {
      await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .remove([previousImagePath]);
    } catch {
      // Best-effort cleanup
    }
  }

  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath(`/p/${targetSlug}`);

  return { ok: true, id: targetId };
}

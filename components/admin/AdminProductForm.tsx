'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { COUNTRY_LIST, type Country } from '@/lib/countries';
import { getProductImageUrl, PRODUCT_IMAGES_BUCKET } from '@/lib/storage';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import type { ProductWithLinks } from '@/lib/types';
import {
  extractProductFormErrors,
  MAX_PRODUCT_DESCRIPTION_LENGTH,
  MAX_PRODUCT_NAME_LENGTH,
  productFormSchema,
  validateImageFile,
  type ProductFormErrors,
} from '@/lib/validation';
import { saveProductAction } from '@/app/actions/admin-products';
import { UploadIcon } from '@/components/Icons';

interface AdminProductFormProps {
  mode: 'create' | 'edit';
  initialProduct?: ProductWithLinks;
}

type CountryLinkState = Record<Country, { url: string; in_stock: boolean }>;

function buildInitialLinks(initialProduct?: ProductWithLinks): CountryLinkState {
  const byCountry = new Map(
    (initialProduct?.product_links ?? []).map((link) => [
      link.country_code,
      link,
    ])
  );

  return {
    US: {
      url: byCountry.get('US')?.url ?? '',
      in_stock: byCountry.get('US')?.in_stock ?? true,
    },
    IN: {
      url: byCountry.get('IN')?.url ?? '',
      in_stock: byCountry.get('IN')?.in_stock ?? true,
    },
    BR: {
      url: byCountry.get('BR')?.url ?? '',
      in_stock: byCountry.get('BR')?.in_stock ?? true,
    },
    MX: {
      url: byCountry.get('MX')?.url ?? '',
      in_stock: byCountry.get('MX')?.in_stock ?? true,
    },
    ID: {
      url: byCountry.get('ID')?.url ?? '',
      in_stock: byCountry.get('ID')?.in_stock ?? true,
    },
  };
}

export function AdminProductForm({
  mode,
  initialProduct,
}: AdminProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [storageFolderId] = useState(
    () => initialProduct?.id ?? crypto.randomUUID()
  );
  const initialImagePath = initialProduct?.image_path ?? null;

  const [imagePath, setImagePath] = useState<string | null>(initialImagePath);
  const [isUploading, setIsUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const [name, setName] = useState(initialProduct?.name ?? '');
  const [description, setDescription] = useState(
    initialProduct?.description ?? ''
  );
  const [links, setLinks] = useState<CountryLinkState>(() =>
    buildInitialLinks(initialProduct)
  );
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const previewUrl = getProductImageUrl(imagePath);

  async function handleImageSelected(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setImageError(null);
    const validation = validateImageFile({ type: file.type, size: file.size });
    if (!validation.ok) {
      setImageError(validation.error);
      return;
    }

    setIsUploading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const nextPath = `${storageFolderId}/${crypto.randomUUID()}.${validation.ext}`;

      const { error: uploadError } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .upload(nextPath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        setImageError('Could not upload image. Please try again.');
        return;
      }

      if (imagePath && imagePath !== initialImagePath) {
        try {
          await supabase.storage
            .from(PRODUCT_IMAGES_BUCKET)
            .remove([imagePath]);
        } catch {
          // Best-effort cleanup of replaced unsaved image
        }
      }

      setImagePath(nextPath);
    } catch {
      setImageError('Could not upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }

  function updateLinkUrl(code: Country, url: string) {
    setLinks((prev) => ({
      ...prev,
      [code]: { ...prev[code], url },
    }));
    if (errors.links?.[code]) {
      setErrors((prev) => ({
        ...prev,
        links: { ...prev.links, [code]: undefined },
      }));
    }
  }

  function toggleLinkInStock(code: Country) {
    setLinks((prev) => ({
      ...prev,
      [code]: { ...prev[code], in_stock: !prev[code].in_stock },
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isUploading || saveSuccess) return;

    const payload = {
      ...(initialProduct?.id ? { id: initialProduct.id } : {}),
      name,
      description,
      image_path: imagePath,
      links,
    };

    const parsed = productFormSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(extractProductFormErrors(parsed.error));
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await saveProductAction(parsed.data);
      if (!result.ok) {
        setErrors(result.errors ?? { form: 'Could not save product.' });
        setIsSubmitting(false);
        return;
      }

      setSaveSuccess(true);
      router.push('/admin');
      router.refresh();
    } catch {
      setErrors({ form: 'Could not save product. Please try again.' });
      setIsSubmitting(false);
    }
  }

  const title = mode === 'create' ? 'Add product' : 'Edit product';
  const submitLabel =
    mode === 'create' ? 'Save product' : 'Save changes';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="max-w-[1120px] mx-auto px-sm md:px-md py-lg flex flex-col gap-md"
    >
      <div className="flex flex-col gap-xs">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center min-h-[44px] font-body text-body-md text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
          >
            ← Products
          </Link>
        </div>
        <h1 className="font-headline text-headline-md text-on-surface">
          {title}
        </h1>
      </div>

      {errors.form ? (
        <div
          role="alert"
          className="bg-surface-card border border-danger rounded-lg px-md py-sm font-body text-body-sm text-danger"
        >
          {errors.form}
        </div>
      ) : null}

      {saveSuccess ? (
        <div
          role="status"
          className="bg-pill-surface border border-outline rounded-lg px-md py-sm font-body text-body-sm text-on-pill-surface"
        >
          Saved. Returning to products list...
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-md items-start">
        <section
          aria-label="Product"
          className="lg:col-span-5 bg-surface-card text-on-surface-card border border-outline rounded-lg p-md flex flex-col gap-md shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
        >
          <h2 className="font-label text-label-lg text-on-surface">Product</h2>

          <div className="flex flex-col gap-xs">
            <input
              ref={fileInputRef}
              id="product-image-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelected}
              disabled={isUploading || isSubmitting}
              className="sr-only"
            />

            {previewUrl ? (
              <div className="relative w-full aspect-square bg-surface-placeholder border border-outline rounded-lg overflow-hidden">
                <Image
                  src={previewUrl}
                  alt={name || 'Product image preview'}
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover"
                />
                <button
                  type="button"
                  disabled={isUploading || isSubmitting}
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-sm right-sm inline-flex items-center justify-center min-h-[44px] px-sm bg-surface-card hover:bg-surface-placeholder disabled:opacity-60 text-on-surface border border-outline rounded font-label text-label-sm transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
                >
                  <span>{isUploading ? 'Uploading...' : 'Replace'}</span>
                </button>
              </div>
            ) : (
              <label
                htmlFor="product-image-upload"
                className="w-full aspect-square border border-dashed border-outline rounded-lg bg-surface hover:bg-surface-placeholder flex flex-col items-center justify-center gap-xs p-md text-center cursor-pointer transition-colors duration-state-change ease-state-change"
              >
                <UploadIcon className="w-6 h-6 text-on-surface-muted" />
                <span className="font-body text-body-medium text-on-surface">
                  {isUploading ? 'Uploading...' : 'Upload image'}
                </span>
                <span className="font-body text-body-sm text-on-surface-muted">
                  One image, used for all countries
                </span>
              </label>
            )}

            {imageError || errors.image_path ? (
              <p role="alert" className="font-body text-body-sm text-danger">
                {imageError ?? errors.image_path}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-xs">
            <label
              htmlFor="product-name"
              className="font-label text-label-sm text-on-surface"
            >
              Name
            </label>
            <input
              id="product-name"
              name="name"
              type="text"
              required
              maxLength={MAX_PRODUCT_NAME_LENGTH}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              className="w-full h-xl min-h-[44px] px-sm bg-surface-card text-on-surface border border-outline rounded font-body text-body-md focus:border-on-surface focus:ring-0"
            />
            {errors.name ? (
              <p role="alert" className="font-body text-body-sm text-danger">
                {errors.name}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-xs">
            <label
              htmlFor="product-description"
              className="font-label text-label-sm text-on-surface"
            >
              Description
            </label>
            <textarea
              id="product-description"
              name="description"
              rows={4}
              maxLength={MAX_PRODUCT_DESCRIPTION_LENGTH}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              className="w-full p-sm bg-surface-card text-on-surface border border-outline rounded font-body text-body-md focus:border-on-surface focus:ring-0 resize-none"
            />
            {errors.description ? (
              <p role="alert" className="font-body text-body-sm text-danger">
                {errors.description}
              </p>
            ) : null}
          </div>
        </section>

        <section
          aria-label="Links by country"
          className="lg:col-span-7 bg-surface-card text-on-surface-card border border-outline rounded-lg p-md flex flex-col gap-md shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
        >
          <div className="flex flex-col gap-xs">
            <h2 className="font-label text-label-lg text-on-surface">
              Links by country
            </h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Only the link changes by country. The image stays the same.
            </p>
          </div>

          <div className="divide-y divide-outline">
            {COUNTRY_LIST.map((info) => {
              const entry = links[info.code];
              const linkError = errors.links?.[info.code];
              const inputId = `url-${info.code.toLowerCase()}`;

              return (
                <div key={info.code} className="py-sm first:pt-0 last:pb-0">
                  <div className="min-h-[56px] flex flex-wrap sm:flex-nowrap items-center gap-sm">
                    <div className="w-[140px] shrink-0 flex flex-col">
                      <span className="font-body text-body-medium text-on-surface">
                        {info.flag} {info.name}
                      </span>
                      {info.code === 'US' ? (
                        <span className="font-body text-body-sm text-on-surface-muted">
                          Required
                        </span>
                      ) : null}
                    </div>

                    <label htmlFor={inputId} className="sr-only">
                      {info.name} URL
                    </label>
                    <input
                      id={inputId}
                      type="url"
                      placeholder="https://"
                      value={entry.url}
                      onChange={(e) => updateLinkUrl(info.code, e.target.value)}
                      className="flex-1 min-w-[180px] h-xl min-h-[44px] px-sm bg-surface-card text-on-surface placeholder:text-on-surface-muted border border-outline rounded font-body text-body-md focus:border-on-surface focus:ring-0"
                    />

                    <div className="shrink-0 flex items-center gap-xs">
                      <span className="font-body text-body-sm text-on-surface-muted">
                        In stock
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={entry.in_stock}
                        aria-label={`${info.name} in stock`}
                        onClick={() => toggleLinkInStock(info.code)}
                        className="inline-flex items-center min-h-[44px] min-w-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
                      >
                        <span
                          className={`relative inline-flex items-center w-[44px] h-6 rounded-full transition-colors duration-state-change ease-state-change ${
                            entry.in_stock ? 'bg-primary' : 'bg-disabled'
                          }`}
                        >
                          <span
                            className={`inline-block w-4 h-4 rounded-full bg-surface-card transition-transform duration-state-change ease-state-change ${
                              entry.in_stock ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </span>
                      </button>
                    </div>
                  </div>

                  {linkError ? (
                    <p
                      role="alert"
                      className="mt-xs font-body text-body-sm text-danger"
                    >
                      {linkError}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>

          <p className="font-body text-body-sm text-on-surface-muted">
            Empty link = uses the US link.
          </p>
        </section>
      </div>

      <div className="flex items-center justify-end gap-sm pt-xs">
        <Link
          href="/admin"
          className="inline-flex items-center justify-center h-xl min-h-[44px] px-md bg-surface-card hover:bg-surface-placeholder text-on-surface border border-outline rounded font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
        >
          <span>Cancel</span>
        </Link>
        <button
          type="submit"
          disabled={isSubmitting || isUploading || saveSuccess}
          className="inline-flex items-center justify-center h-xl min-h-[44px] px-md bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary rounded font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
        >
          <span>
            {isSubmitting ? 'Saving...' : saveSuccess ? 'Saved' : submitLabel}
          </span>
        </button>
      </div>
    </form>
  );
}

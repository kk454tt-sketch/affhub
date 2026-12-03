import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { COUNTRY_INFO, type Country } from '@/lib/countries';
import { getCountry } from '@/lib/country';
import { resolveLink, type ResolveLinkResult } from '@/lib/resolve-link';
import { getProductImageUrl } from '@/lib/storage';
import { createPublicAnonClient } from '@/lib/supabase/public';
import { PublicTopBar } from '@/components/PublicTopBar';
import { PublicFooter } from '@/components/PublicFooter';
import { CountryDropdown } from '@/components/CountryDropdown';
import { ImageIcon, OpenInNewIcon } from '@/components/Icons';
import type { ProductWithLinks } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ country?: string }>;
}

async function fetchPublishedProduct(slug: string): Promise<{
  product: ProductWithLinks | null;
  error: boolean;
}> {
  try {
    const supabase = createPublicAnonClient();
    const { data, error } = await supabase
      .from('products')
      .select(
        'id, slug, name, description, image_path, is_published, created_at, updated_at, product_links(id, product_id, country_code, url, in_stock)'
      )
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    if (error) {
      return { product: null, error: true };
    }

    return { product: data as ProductWithLinks | null, error: false };
  } catch {
    return { product: null, error: true };
  }
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await fetchPublishedProduct(slug);

  if (!product) {
    return {
      title: 'Not found',
    };
  }

  const description = product.description
    ? product.description.slice(0, 150)
    : undefined;
  const imageUrl = getProductImageUrl(product.image_path);

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      ...(description ? { description } : {}),
      ...(imageUrl ? { images: [{ url: imageUrl }] } : {}),
    },
  };
}

interface BuyActionView {
  href: string | null;
  flag: string | null;
  label: string;
  subline: string | null;
}

function getBuyActionView(
  resolved: ResolveLinkResult,
  selectedCountry: Country
): BuyActionView {
  if (resolved.status === 'ok') {
    if (!resolved.isFallback) {
      return {
        href: resolved.url,
        flag: COUNTRY_INFO[resolved.openedCountry].flag,
        label: `Buy on Amazon ${resolved.openedCountry}`,
        subline: `Opens Amazon ${resolved.openedCountry} in a new tab`,
      };
    }

    if (selectedCountry === 'ID') {
      return {
        href: resolved.url,
        flag: '🇺🇸',
        label: 'Buy on Amazon US',
        subline: 'Amazon has no Indonesia store, so this opens Amazon US.',
      };
    }

    return {
      href: resolved.url,
      flag: '🇺🇸',
      label: 'Buy on Amazon US',
      subline: `Not available in ${COUNTRY_INFO[selectedCountry].name} yet, so this opens Amazon US.`,
    };
  }

  if (resolved.status === 'out_of_stock') {
    const countryName = COUNTRY_INFO[resolved.country].name;
    return {
      href: null,
      flag: null,
      label: `Out of stock in ${countryName}`,
      subline: `This product is currently unavailable on Amazon ${countryName}.`,
    };
  }

  return {
    href: null,
    flag: null,
    label: 'Unavailable',
    subline: null,
  };
}

function BuyActionBlock({
  view,
  sublineBalance,
}: {
  view: BuyActionView;
  sublineBalance?: boolean;
}) {
  return (
    <div className="flex flex-col gap-xs">
      {view.href ? (
        <a
          href={view.href}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className="inline-flex items-center justify-center gap-xs w-full h-detail min-h-[44px] px-md bg-primary hover:bg-primary-hover text-on-primary rounded font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
        >
          {view.flag ? <span aria-hidden="true">{view.flag}</span> : null}
          <span>{view.label}</span>
          <OpenInNewIcon className="w-[18px] h-[18px]" />
        </a>
      ) : (
        <button
          type="button"
          disabled
          className="inline-flex items-center justify-center gap-xs w-full h-detail min-h-[44px] px-md bg-disabled text-on-disabled rounded font-label text-label-lg cursor-not-allowed"
        >
          <span>{view.label}</span>
        </button>
      )}
      {view.subline ? (
        <p
          className={`font-body text-body-sm text-on-surface-muted text-center ${
            sublineBalance ? 'text-balance' : ''
          }`}
        >
          {view.subline}
        </p>
      ) : null}
    </div>
  );
}

export default async function ProductPage({
  params,
  searchParams,
}: ProductPageProps) {
  const [{ slug }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const [country, { product, error }] = await Promise.all([
    getCountry(resolvedSearchParams.country),
    fetchPublishedProduct(slug),
  ]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicTopBar country={country} />
        <main className="flex-1">
          <div className="max-w-[1120px] mx-auto px-sm md:px-md pt-md pb-2xl flex flex-col gap-md">
            <div>
              <Link
                href="/"
                className="inline-flex items-center min-h-[44px] font-body text-body-md text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change"
              >
                ← Back
              </Link>
            </div>
            <div className="bg-surface-card border border-outline rounded-lg p-xl text-center">
              <p className="font-body text-body-md text-on-surface-muted">
                Unable to load this product right now. Please try again shortly.
              </p>
            </div>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  const resolved = resolveLink(product.product_links ?? [], country);
  const buyActionView = getBuyActionView(resolved, country);
  const imageUrl = getProductImageUrl(product.image_path);

  return (
    <div className="min-h-screen flex flex-col pb-[112px] md:pb-0">
      <PublicTopBar country={country} />

      <main className="flex-1">
        <div className="max-w-[1120px] mx-auto px-sm md:px-md pt-sm md:pt-md pb-lg md:pb-2xl flex flex-col gap-md">
          <div>
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] font-body text-body-md text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
            >
              ← Back
            </Link>
          </div>

          <section
            className="grid grid-cols-1 md:grid-cols-2 gap-md md:gap-detail items-start"
            aria-label="Product details"
          >
            <div className="relative w-full aspect-square bg-surface-placeholder border border-outline rounded-lg overflow-hidden flex items-center justify-center">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <ImageIcon className="w-8 h-8 text-on-surface-muted" />
              )}
            </div>

            <div className="flex flex-col gap-md md:gap-lg">
              <div className="flex flex-col gap-sm">
                <h1 className="font-headline text-headline-lg-mobile md:font-title md:text-detail-title text-on-surface">
                  {product.name}
                </h1>
                {product.description ? (
                  <p className="font-body text-body-md text-on-surface-muted whitespace-pre-line">
                    {product.description}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-sm">
                <CountryDropdown country={country} variant="detail" />

                <div className="hidden md:block">
                  <BuyActionBlock view={buyActionView} />
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <PublicFooter />

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-surface-card border-t border-outline p-sm">
        <BuyActionBlock view={buyActionView} sublineBalance />
      </div>
    </div>
  );
}

import Image from 'next/image';
import Link from 'next/link';
import { getCountry } from '@/lib/country';
import { createPublicAnonClient } from '@/lib/supabase/public';
import { getProductImageUrl } from '@/lib/storage';
import { PublicTopBar } from '@/components/PublicTopBar';
import { PublicFooter } from '@/components/PublicFooter';
import { ImageIcon } from '@/components/Icons';
import type { ProductRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams: Promise<{ country?: string }>;
}

type HomeProduct = Pick<
  ProductRow,
  'id' | 'slug' | 'name' | 'image_path' | 'created_at'
>;

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const country = await getCountry(resolvedSearchParams.country);

  let products: HomeProduct[] = [];
  let loadError = false;

  try {
    const supabase = createPublicAnonClient();
    const { data, error } = await supabase
      .from('products')
      .select('id, slug, name, image_path, created_at')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error) {
      loadError = true;
    } else if (data) {
      products = data;
    }
  } catch {
    loadError = true;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PublicTopBar country={country} />

      <main className="flex-1">
        <section className="max-w-[1120px] mx-auto px-sm md:px-md pt-xl md:pt-hero-top pb-xl md:pb-2xl text-center flex flex-col items-center gap-sm">
          <span className="inline-flex items-center px-sm py-xs rounded-full bg-pill-surface text-on-pill-surface font-label text-label-sm">
            AffHub × Amazon
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
            Find it. Buy it on Amazon.
          </h1>
          <p className="font-body text-body-md text-on-surface-muted max-w-prose text-pretty">
            Pick your country and we open the right Amazon store.
          </p>
        </section>

        <section
          className="max-w-[1120px] mx-auto px-sm md:px-md pb-2xl"
          aria-label="Products"
        >
          {loadError ? (
            <div className="bg-surface-card border border-outline rounded-lg p-xl text-center">
              <p className="font-body text-body-md text-on-surface-muted">
                Unable to load products right now. Please try again shortly.
              </p>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-surface-card border border-outline rounded-lg p-xl text-center">
              <p className="font-body text-body-md text-on-surface-muted">
                No products yet
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md items-stretch">
              {products.map((product) => {
                const imageUrl = getProductImageUrl(product.image_path);

                return (
                  <article
                    key={product.id}
                    className="h-full flex flex-col bg-surface-card text-on-surface-card border border-outline rounded-lg overflow-hidden"
                  >
                    <Link
                      href={`/p/${product.slug}`}
                      className="relative w-full aspect-square bg-surface-placeholder flex items-center justify-center overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
                    >
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-on-surface-muted" />
                      )}
                    </Link>

                    <div className="p-sm flex flex-col gap-sm flex-1 justify-between">
                      <h2 className="font-body text-body-medium text-on-surface-card">
                        <Link
                          href={`/p/${product.slug}`}
                          className="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
                        >
                          {product.name}
                        </Link>
                      </h2>
                      <Link
                        href={`/p/${product.slug}`}
                        className="inline-flex items-center justify-center w-full h-[44px] min-h-[44px] bg-surface-card hover:bg-surface-placeholder text-on-surface border border-on-surface rounded font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
                      >
                        View
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

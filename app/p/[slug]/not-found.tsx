import Link from 'next/link';
import { getCountry } from '@/lib/country';
import { PublicTopBar } from '@/components/PublicTopBar';
import { PublicFooter } from '@/components/PublicFooter';

export default async function ProductNotFound() {
  const country = await getCountry();

  return (
    <div className="min-h-screen flex flex-col">
      <PublicTopBar country={country} />
      <main className="flex-1 flex items-center justify-center px-sm md:px-md py-2xl">
        <div className="w-full max-w-[440px] bg-surface-card border border-outline rounded-lg p-lg text-center flex flex-col gap-sm">
          <h1 className="font-headline text-headline-md text-on-surface">
            Product not found
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            This product may have been removed or is not published.
          </p>
          <div className="pt-xs">
            <Link
              href="/"
              className="inline-flex items-center justify-center h-xl min-h-[44px] px-md bg-surface-card hover:bg-surface-placeholder text-on-surface border border-on-surface rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
            >
              Back to products
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

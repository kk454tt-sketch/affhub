'use client';

import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center px-sm md:px-md py-2xl bg-surface">
      <div className="w-full max-w-[440px] bg-surface-card border border-outline rounded-lg p-lg text-center flex flex-col gap-sm">
        <h1 className="font-headline text-headline-md text-on-surface">
          Something went wrong
        </h1>
        <p className="font-body text-body-md text-on-surface-muted">
          Please try again or return to the homepage.
        </p>
        <div className="pt-xs flex items-center justify-center gap-sm">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center h-xl min-h-[44px] px-md bg-primary hover:bg-primary-hover text-on-primary rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center h-xl min-h-[44px] px-md bg-surface-card hover:bg-surface-placeholder text-on-surface border border-outline rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}

import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-sm md:px-md py-2xl bg-surface">
      <div className="w-full max-w-[440px] bg-surface-card border border-outline rounded-lg p-lg text-center flex flex-col gap-sm">
        <h1 className="font-headline text-headline-md text-on-surface">
          Page not found
        </h1>
        <p className="font-body text-body-md text-on-surface-muted">
          The page you are looking for does not exist.
        </p>
        <div className="pt-xs">
          <Link
            href="/"
            className="inline-flex items-center justify-center h-xl min-h-[44px] px-md bg-surface-card hover:bg-surface-placeholder text-on-surface border border-on-surface rounded font-label text-label-lg transition-colors duration-state-change ease-state-change"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}

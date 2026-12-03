import Link from 'next/link';
import { requireAdminOrRedirect } from '@/lib/admin-auth';
import { logoutAction } from '@/app/actions/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireAdminOrRedirect();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full h-2xl bg-surface-card border-b border-outline">
        <div className="max-w-[1120px] mx-auto px-sm md:px-md h-full flex items-center justify-between">
          <div className="flex items-baseline gap-xs">
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] font-wordmark text-wordmark text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
            >
              AffHub
            </Link>
            <span className="font-body text-body-md text-on-surface-muted">
              Admin
            </span>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex items-center justify-center min-h-[44px] px-sm font-body text-body-medium text-on-surface-muted hover:text-on-surface rounded transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface"
            >
              Logout
            </button>
          </form>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}

import { redirect } from 'next/navigation';
import { getVerifiedAdmin } from '@/lib/admin-auth';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const admin = await getVerifiedAdmin();
  if (admin) {
    redirect('/admin');
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-md">
      <section
        aria-label="Admin login"
        className="w-full max-w-[400px] bg-surface-card text-on-surface-card border border-outline rounded-lg p-lg flex flex-col gap-md shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <header className="flex flex-col gap-xs">
          <h1 className="font-wordmark text-wordmark text-on-surface">
            AffHub
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">Admin</p>
        </header>

        <AdminLoginForm />
      </section>
    </main>
  );
}

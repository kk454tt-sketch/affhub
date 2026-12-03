import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { requireAdminOrRedirect } from '@/lib/admin-auth';
import { AdminProductForm } from '@/components/admin/AdminProductForm';
import type { ProductWithLinks } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface AdminEditProductPageProps {
  params: Promise<{ id: string }>;
}

const uuidSchema = z.string().uuid();

export default async function AdminEditProductPage({
  params,
}: AdminEditProductPageProps) {
  const { id } = await params;

  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  const { supabase } = await requireAdminOrRedirect();

  const { data, error } = await supabase
    .from('products')
    .select(
      'id, slug, name, description, image_path, is_published, created_at, updated_at, product_links(id, product_id, country_code, url, in_stock)'
    )
    .eq('id', id)
    .maybeSingle();

  if (error) {
    return (
      <div className="max-w-[1120px] mx-auto px-sm md:px-md py-lg flex flex-col gap-md">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center min-h-[44px] font-body text-body-md text-on-surface-muted hover:text-on-surface"
          >
            ← Products
          </Link>
        </div>
        <div
          role="alert"
          className="bg-surface-card border border-danger rounded-lg p-md font-body text-body-md text-danger"
        >
          Could not load product. Please try again.
        </div>
      </div>
    );
  }

  if (!data) {
    notFound();
  }

  return (
    <AdminProductForm mode="edit" initialProduct={data as ProductWithLinks} />
  );
}

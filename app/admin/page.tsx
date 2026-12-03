import { requireAdminOrRedirect } from '@/lib/admin-auth';
import { AdminProductsTable } from '@/components/admin/AdminProductsTable';
import type { ProductWithLinks } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const { supabase } = await requireAdminOrRedirect();

  const { data, error } = await supabase
    .from('products')
    .select(
      'id, slug, name, description, image_path, is_published, created_at, updated_at, product_links(id, product_id, country_code, url, in_stock)'
    )
    .order('created_at', { ascending: false });

  const products: ProductWithLinks[] = error || !data
    ? []
    : (data as ProductWithLinks[]);

  return <AdminProductsTable initialProducts={products} loadError={Boolean(error)} />;
}

import { requireAdminOrRedirect } from '@/lib/admin-auth';
import { AdminProductForm } from '@/components/admin/AdminProductForm';

export const dynamic = 'force-dynamic';

export default async function AdminNewProductPage() {
  await requireAdminOrRedirect();

  return <AdminProductForm mode="create" />;
}

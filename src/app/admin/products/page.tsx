import { getMasterCatalog } from '@/lib/data/repository';
import { AdminProductsClient } from '@/components/admin/AdminProductsClient';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const catalog = await getMasterCatalog();
  return (
    <AdminProductsClient
      initialProducts={catalog.products}
      initialIngredients={catalog.ingredients}
    />
  );
}

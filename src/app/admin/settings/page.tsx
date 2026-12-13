import { getMasterCatalog } from '@/lib/data/repository';
import { AdminSettingsClient } from '@/components/admin/AdminSettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const catalog = await getMasterCatalog();
  return (
    <AdminSettingsClient
      initialSkinTypes={catalog.skinTypes}
      initialWeights={catalog.activeWeights}
    />
  );
}

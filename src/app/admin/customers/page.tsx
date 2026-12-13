import { getSessionUser } from '@/lib/auth/session';
import { getCustomerListForAdmin, getMasterCatalog } from '@/lib/data/repository';
import { AdminCustomersClient } from '@/components/admin/AdminCustomersClient';

export const dynamic = 'force-dynamic';

export default async function AdminCustomersPage() {
  const admin = await getSessionUser();
  if (!admin || admin.role !== 'admin') return null;

  const [customers, catalog] = await Promise.all([
    getCustomerListForAdmin(admin),
    getMasterCatalog(),
  ]);

  return <AdminCustomersClient customers={customers} skinTypes={catalog.skinTypes} />;
}

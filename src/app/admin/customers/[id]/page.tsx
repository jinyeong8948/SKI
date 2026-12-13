import { notFound } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { getCustomerDetailForAdmin, getMasterCatalog } from '@/lib/data/repository';
import { AdminCustomerDetailClient } from '@/components/admin/AdminCustomerDetailClient';

export const dynamic = 'force-dynamic';

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== 'admin') return null;

  const { id } = await params;
  const [detail, catalog] = await Promise.all([
    getCustomerDetailForAdmin(admin, id),
    getMasterCatalog(),
  ]);

  if (!detail) {
    notFound();
  }

  return <AdminCustomerDetailClient detail={detail} skinTypes={catalog.skinTypes} />;
}

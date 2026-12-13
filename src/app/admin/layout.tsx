import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { AdminShell } from '@/components/shared/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role !== 'admin') {
    redirect('/');
  }

  return <AdminShell adminUser={user}>{children}</AdminShell>;
}

import { getSessionUser } from '@/lib/auth/session';
import { CustomerShell } from '@/components/shared/CustomerShell';

export const dynamic = 'force-dynamic';

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  return <CustomerShell user={user}>{children}</CustomerShell>;
}

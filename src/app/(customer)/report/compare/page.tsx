import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { getMasterCatalog, getUserAssessments } from '@/lib/data/repository';
import { CompareClient } from '@/components/report/CompareClient';

export const dynamic = 'force-dynamic';

export default async function CompareReportPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const [assessments, catalog] = await Promise.all([
    getUserAssessments(user),
    getMasterCatalog(),
  ]);

  return <CompareClient assessments={assessments} skinTypes={catalog.skinTypes} />;
}

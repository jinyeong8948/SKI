import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { getUserHormonalProfile } from '@/lib/data/repository';
import { AssessmentWizard } from '@/components/assessment/AssessmentWizard';

export const dynamic = 'force-dynamic';

export default async function AssessmentPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const existingHormonal = await getUserHormonalProfile(user);

  return <AssessmentWizard user={user} existingHormonal={existingHormonal} />;
}

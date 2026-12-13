import { redirect } from 'next/navigation';
import { evaluateReassessmentTriggers } from '@/domain/reassessment';
import { getSessionUser } from '@/lib/auth/session';
import {
  getImprovementLogs,
  getUserAssessments,
  getUserHormonalProfile,
} from '@/lib/data/repository';
import { TrackerClient } from '@/components/tracker/TrackerClient';

export const dynamic = 'force-dynamic';

export default async function TrackerPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const [logs, assessments, hormonalProfile] = await Promise.all([
    getImprovementLogs(user),
    getUserAssessments(user),
    getUserHormonalProfile(user),
  ]);

  const latestAssessment = assessments[0] ?? null;
  const reassessment = evaluateReassessmentTriggers(latestAssessment, hormonalProfile);

  return (
    <TrackerClient
      initialLogs={logs}
      latestAssessment={latestAssessment}
      hormonalProfile={hormonalProfile}
      reassessment={reassessment}
    />
  );
}

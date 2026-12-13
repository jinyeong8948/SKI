import { notFound, redirect } from 'next/navigation';
import { buildEightTabReport } from '@/domain/guide-merger';
import { isPregnancyOrLactating } from '@/domain/scoring/hormonal';
import { getSessionUser } from '@/lib/auth/session';
import {
  getAssessmentById,
  getMasterCatalog,
  getUserHormonalProfile,
  getUserProductIssues,
} from '@/lib/data/repository';
import { ReportClient } from '@/components/report/ReportClient';

export const dynamic = 'force-dynamic';

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const { id } = await params;
  const assessment = await getAssessmentById(user, id);
  if (!assessment) {
    notFound();
  }

  const [catalog, hormonalProfile, productIssues] = await Promise.all([
    getMasterCatalog(),
    getUserHormonalProfile(user, assessment.user_id),
    getUserProductIssues(user, assessment.user_id),
  ]);

  const report = buildEightTabReport({
    assessment,
    skinTypes: catalog.skinTypes,
    products: catalog.products,
    ingredientsMaster: catalog.ingredients,
    userAllergies: user.allergies_json,
    productIssues,
  });

  const showVerbalDisclosure =
    assessment.user_id === user.id &&
    isPregnancyOrLactating(hormonalProfile?.pregnancy_status) &&
    !hormonalProfile?.share_with_admin;

  return (
    <ReportClient
      assessment={assessment}
      report={report}
      skinTypes={catalog.skinTypes}
      showVerbalDisclosure={showVerbalDisclosure}
    />
  );
}

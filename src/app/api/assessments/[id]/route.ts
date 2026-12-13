import { NextResponse, type NextRequest } from 'next/server';
import { buildEightTabReport } from '@/domain/guide-merger';
import { getSessionUser } from '@/lib/auth/session';
import {
  getAssessmentById,
  getMasterCatalog,
  getUserHormonalProfile,
  getUserProductIssues,
} from '@/lib/data/repository';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  const { id } = await context.params;
  const rawAssessment = await getAssessmentById(user, id);
  if (!rawAssessment) {
    return NextResponse.json({ error: '진단 결과를 찾을 수 없습니다.' }, { status: 404 });
  }

  let assessment = rawAssessment;
  if (user.role === 'admin' && rawAssessment.user_id !== user.id) {
    const sharedProfile = await getUserHormonalProfile(user, rawAssessment.user_id);
    if (!sharedProfile?.share_with_admin) {
      assessment = {
        ...rawAssessment,
        hormonal_snapshot_json: null,
        answers_json: {
          ...rawAssessment.answers_json,
          hormonalConsent: false,
          shareWithAdmin: false,
          pregnancyStatus: 'declined',
          menopauseStatus: 'declined',
          cyclePhase: 'none',
          lastPeriodStartDate: null,
          avgCycleDays: null,
        },
      };
    }
  }

  const [catalog, productIssues] = await Promise.all([
    getMasterCatalog(),
    getUserProductIssues(user, assessment.user_id),
  ]);

  const report = buildEightTabReport({
    assessment,
    skinTypes: catalog.skinTypes,
    products: catalog.products,
    ingredientsMaster: catalog.ingredients,
    userAllergies: user.id === assessment.user_id ? user.allergies_json : [],
    productIssues,
  });

  return NextResponse.json({ assessment, report });
}

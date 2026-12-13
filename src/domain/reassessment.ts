import { getSeasonFromDate } from './scoring/hormonal';
import type {
  AssessmentRecord,
  ReassessmentTriggerResult,
  UserHormonalProfile,
} from './types';

const SEASON_LABELS = {
  spring: '봄',
  summer: '여름',
  autumn: '가을',
  winter: '겨울',
} as const;

export function evaluateReassessmentTriggers(
  latestAssessment: Pick<
    AssessmentRecord,
    'season' | 'created_at' | 'hormonal_snapshot_json'
  > | null,
  currentHormonalProfile: Pick<
    UserHormonalProfile,
    'pregnancy_status' | 'menopause_status'
  > | null,
  now: Date = new Date()
): ReassessmentTriggerResult {
  if (!latestAssessment) {
    return { shouldPrompt: false, reasons: [] };
  }

  const reasons: ReassessmentTriggerResult['reasons'] = [];

  // 1. 계절 교체 시점
  const currentSeason = getSeasonFromDate(now);
  if (latestAssessment.season !== currentSeason) {
    reasons.push({
      code: 'season_changed',
      label: '계절 전환 재진단',
      detail: `지난 진단(${SEASON_LABELS[latestAssessment.season]}) 이후 현재 ${SEASON_LABELS[currentSeason]}으로 계절이 바뀌어 온습도·피지 균형 재평가가 필요합니다.`,
    });
  }

  // 2. 진단 완료 6주(42일) 경과
  const createdMs = new Date(latestAssessment.created_at).getTime();
  if (!Number.isNaN(createdMs)) {
    const elapsedDays = Math.floor((now.getTime() - createdMs) / (1000 * 60 * 60 * 24));
    if (elapsedDays >= 42) {
      reasons.push({
        code: 'six_weeks_elapsed',
        label: '6주 경과 주기 재진단',
        detail: `최근 진단 후 ${elapsedDays}일이 경과하여 피부 턴오버 주기 변화와 홈케어 효과를 1:1 비교할 시점입니다.`,
      });
    }
  }

  // 3. 프로필에서 임신·출산·수유·갱년기 상태 변경 즉시
  if (currentHormonalProfile) {
    const prevPreg = latestAssessment.hormonal_snapshot_json?.pregnancyStatus ?? 'none';
    const prevMeno = latestAssessment.hormonal_snapshot_json?.menopauseStatus ?? 'none';

    const pregChanged =
      prevPreg !== currentHormonalProfile.pregnancy_status &&
      currentHormonalProfile.pregnancy_status !== 'declined';
    const menoChanged =
      prevMeno !== currentHormonalProfile.menopause_status &&
      currentHormonalProfile.menopause_status !== 'declined';

    if (pregChanged || menoChanged) {
      reasons.push({
        code: 'hormonal_lifecycle_changed',
        label: '호르몬·생애주기 변경',
        detail:
          '임신·출산·수유 또는 갱년기 상태가 변경되어 금기 성분 필터 및 피부 타입 가이드를 즉시 재진단하는 것을 권장합니다.',
      });
    }
  }

  return {
    shouldPrompt: reasons.length > 0,
    reasons,
  };
}

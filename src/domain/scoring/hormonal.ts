import type {
  AssessmentAnswers,
  CyclePhase,
  MenopauseStatus,
  PregnancyStatus,
  Season,
  UserHormonalProfile,
} from '../types';

export function isPregnancyOrLactating(status: PregnancyStatus | null | undefined): boolean {
  return (
    status === 'preparing' ||
    status === 'trimester_1' ||
    status === 'trimester_2' ||
    status === 'trimester_3' ||
    status === 'postpartum_lactating'
  );
}

export function isActivelyPregnant(status: PregnancyStatus | null | undefined): boolean {
  return status === 'trimester_1' || status === 'trimester_2' || status === 'trimester_3';
}

export function isMenopauseActive(status: MenopauseStatus | null | undefined): boolean {
  return status === 'early' || status === 'in_progress';
}

export function shouldHideCycleInput(
  pregnancyStatus: PregnancyStatus,
  menopauseStatus: MenopauseStatus
): boolean {
  return isActivelyPregnant(pregnancyStatus) || menopauseStatus === 'post_stable';
}

export function estimateCyclePhase(
  lastPeriodStartDate: string | null | undefined,
  avgCycleDays: number | null | undefined = 28,
  referenceDate: Date = new Date()
): CyclePhase {
  if (!lastPeriodStartDate) return 'none';
  const start = new Date(`${lastPeriodStartDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return 'none';

  const cycleLen = avgCycleDays && avgCycleDays >= 18 && avgCycleDays <= 60 ? avgCycleDays : 28;
  const refUtc = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );
  const startUtc = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const diffDays = Math.floor((refUtc - startUtc) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'none';

  const dayInCycle = (diffDays % cycleLen) + 1;
  const ovulationDay = Math.max(10, cycleLen - 14);

  if (dayInCycle <= 5) return 'menstrual';
  if (dayInCycle < ovulationDay - 2) return 'follicular';
  if (dayInCycle <= ovulationDay + 2) return 'ovulation';
  return 'luteal';
}

export interface AdminSafetyBadge {
  key: string;
  label: string;
  severity: 'critical' | 'warning' | 'info';
  reminder: string;
}

export function getAdminSafetyBadges(
  profile: Pick<
    UserHormonalProfile,
    'share_with_admin' | 'pregnancy_status' | 'menopause_status' | 'cycle_phase'
  > | null
): AdminSafetyBadge[] {
  if (!profile || !profile.share_with_admin) {
    return [];
  }

  const badges: AdminSafetyBadge[] = [];

  if (isActivelyPregnant(profile.pregnancy_status)) {
    badges.push({
      key: 'pregnant',
      label: '[임신 중]',
      severity: 'critical',
      reminder:
        '고자극 산성 필링(AHA/BHA), 레티노이드·고농축 아로마 오일, 합곡·삼음교 혈자리 및 복부 강압 시술을 절대 금지하세요.',
    });
  } else if (profile.pregnancy_status === 'preparing') {
    badges.push({
      key: 'preparing',
      label: '[임신 준비]',
      severity: 'critical',
      reminder:
        '임신 준비 고객입니다. 레티노이드·고농도 BHA·자궁 자극 에센셜 오일 시술을 배제하세요.',
    });
  } else if (profile.pregnancy_status === 'postpartum_lactating') {
    badges.push({
      key: 'lactating',
      label: '[수유 중]',
      severity: 'critical',
      reminder:
        '수유 중 안전 필터가 적용됩니다. 경피 흡수 우려 고기능성 성분과 강한 산성 필링을 제외하세요.',
    });
  }

  if (isMenopauseActive(profile.menopause_status)) {
    badges.push({
      key: 'menopause',
      label: '[갱년기 상열]',
      severity: 'warning',
      reminder:
        '안면 상열·홍조 변동이 큽니다. 온열 스팀 강도를 낮추고 쿨링 진정·장벽 보습 중심으로 관리하세요.',
    });
  }

  if (profile.cycle_phase === 'luteal' || profile.cycle_phase === 'menstrual') {
    badges.push({
      key: 'cycle',
      label: profile.cycle_phase === 'luteal' ? '[현재 황체기]' : '[현재 생리 중]',
      severity: 'info',
      reminder:
        profile.cycle_phase === 'luteal'
          ? '황체기 피지·부종·예민도 상승 구간입니다. 자극도를 한 단계 낮춰 진행하세요.'
          : '생리 중 장벽 방어력 및 순환 저하 구간입니다. 보온·진정 중심으로 강도를 낮춰주세요.',
    });
  }

  return badges;
}

export function detectAcuteMedicalSigns(answers: AssessmentAnswers): boolean {
  if (answers.acuteMedicalWarning) return true;
  const severeSymptoms = answers.productIssues?.some((issue) =>
    issue.symptoms.some(
      (s) =>
        s.includes('화농') ||
        s.includes('진물') ||
        s.includes('수포') ||
        s.includes('급성') ||
        s.includes('심한 붓기')
    )
  );
  return Boolean(severeSymptoms);
}

export function getSeasonFromDate(date: Date = new Date()): Season {
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

export const PREGNANCY_LABELS: Record<PregnancyStatus, string> = {
  none: '해당 없음',
  preparing: '임신 준비 중',
  trimester_1: '임신 초기 (1~12주)',
  trimester_2: '임신 중기 (13~27주)',
  trimester_3: '임신 후기 (28주~)',
  postpartum_lactating: '출산 직후·수유 중',
  declined: '선택 안 함',
};

export const MENOPAUSE_LABELS: Record<MenopauseStatus, string> = {
  none: '해당 없음',
  early: '갱년기 초기 (주변기·열감 시작)',
  in_progress: '갱년기 진행 중 (폐경 전후)',
  post_stable: '폐경 후 안정기',
  declined: '선택 안 함',
};

export const CYCLE_LABELS: Record<CyclePhase, string> = {
  menstrual: '생리 중',
  follicular: '여포기 (생리 직후~안정기)',
  ovulation: '배란기',
  luteal: '황체기 (생리 1~2주 전)',
  irregular: '주기 불규칙',
  none: '해당 없음·선택 안 함',
};

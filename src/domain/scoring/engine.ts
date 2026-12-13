import { DEFAULT_SCORING_WEIGHTS, SKIN_TYPE_CODES } from '../constants/seed-data';
import type {
  AssessmentAnswers,
  ScoreMap,
  ScoringWeightsConfig,
  SkinTypeCode,
} from '../types';
import { estimateCyclePhase, isPregnancyOrLactating } from './hormonal';

function createZeroMap(): ScoreMap {
  return { T1: 0, T2: 0, T3: 0, T4: 0, T5: 0, T6: 0, T7: 0, T8: 0 };
}

function addPoints(target: ScoreMap, additions: Partial<ScoreMap>) {
  for (const key of Object.keys(additions) as SkinTypeCode[]) {
    target[key] += additions[key] ?? 0;
  }
}

export interface ScoringBreakdown {
  constitutionLayer: ScoreMap;
  symptomLayer: ScoreMap;
  lifestyleEnvHormoneLayer: ScoreMap;
  finalScores: ScoreMap;
  selectedTypes: SkinTypeCode[];
  effectiveCyclePhase: AssessmentAnswers['cyclePhase'];
}

export function computeConstitutionLayer(answers: AssessmentAnswers): ScoreMap {
  const raw = createZeroMap();
  const hasSasang = answers.sasang !== 'unknown';
  const hasEight = answers.eightConstitution !== 'unknown';

  if (hasSasang) {
    switch (answers.sasang) {
      case 'soyang':
        addPoints(raw, { T1: 42, T2: 18, T5: 12, T8: 10 });
        break;
      case 'taeeum':
        addPoints(raw, { T2: 36, T4: 28, T6: 14, T8: 8 });
        break;
      case 'soeum':
        addPoints(raw, { T3: 38, T4: 34, T6: 16 });
        break;
      case 'taeyang':
        addPoints(raw, { T5: 40, T1: 24, T8: 14 });
        break;
    }
  }

  if (hasEight) {
    switch (answers.eightConstitution) {
      case 'toyang':
      case 'toeum':
        addPoints(raw, { T1: 42, T2: 20, T5: 10 });
        break;
      case 'mokyang':
        addPoints(raw, { T2: 38, T4: 22, T6: 10 });
        break;
      case 'mokeum':
        addPoints(raw, { T4: 36, T6: 24, T3: 14 });
        break;
      case 'suyang':
      case 'suum':
        addPoints(raw, { T3: 40, T4: 32, T6: 14 });
        break;
      case 'geumyang':
      case 'geumeum':
        addPoints(raw, { T5: 42, T1: 22, T8: 14 });
        break;
    }
  }

  if (!hasSasang && !hasEight && answers.miniQuiz) {
    const q = answers.miniQuiz;
    // 1. 한열 축
    if (q.temperaturePreference === 'heat_sensitive') addPoints(raw, { T1: 24, T2: 18 });
    if (q.temperaturePreference === 'cold_sensitive') addPoints(raw, { T3: 24, T4: 22 });
    if (q.temperaturePreference === 'balanced') addPoints(raw, { T7: 25 });

    // 2. 발한/기력 축
    if (q.sweatResponse === 'refreshing') addPoints(raw, { T2: 16, T7: 10 });
    if (q.sweatResponse === 'exhausting') addPoints(raw, { T3: 18, T5: 16, T4: 12 });
    if (q.sweatResponse === 'rare_sweat') addPoints(raw, { T3: 16, T6: 14, T4: 12 });

    // 3. 소화/팽만 축
    if (q.digestionBloating === 'often_bloated') addPoints(raw, { T4: 18, T2: 12, T6: 12 });
    if (q.digestionBloating === 'sensitive_cold') addPoints(raw, { T3: 20, T4: 14 });
    if (q.digestionBloating === 'good_appetite') addPoints(raw, { T1: 10, T2: 14, T7: 15 });

    // 4. 음식 수용성 축
    if (q.foodTolerance === 'meat_good') addPoints(raw, { T2: 16, T4: 12 });
    if (q.foodTolerance === 'seafood_veg_good') addPoints(raw, { T5: 18, T1: 12 });
    if (q.foodTolerance === 'warm_light_good') addPoints(raw, { T3: 18, T4: 12 });

    // 5. 말초 순환/열감 축
    if (q.circulationHandsFeet === 'cold_extremities') addPoints(raw, { T3: 22, T4: 18 });
    if (q.circulationHandsFeet === 'facial_heat') addPoints(raw, { T1: 26, T5: 12 });
    if (q.circulationHandsFeet === 'swelling_heavy') addPoints(raw, { T4: 26, T6: 12 });

    // 6. 컨디션 리듬 축
    if (q.energyPattern === 'morning_sluggish') addPoints(raw, { T4: 16, T6: 12, T8: 10 });
    if (q.energyPattern === 'afternoon_flush') addPoints(raw, { T1: 18, T8: 14 });
    if (q.energyPattern === 'steady') addPoints(raw, { T7: 25 });

    // 7. 피부 반응 속도 축
    if (q.skinReactionSpeed === 'rapid_flush') addPoints(raw, { T5: 24, T1: 14, T8: 14 });
    if (q.skinReactionSpeed === 'slow_recovery') addPoints(raw, { T6: 24, T3: 12, T4: 10 });
    if (q.skinReactionSpeed === 'stable') addPoints(raw, { T7: 25 });
  } else if (!hasSasang && !hasEight) {
    // 체질 미응답 시 중립 기저치
    addPoints(raw, { T1: 25, T2: 25, T3: 25, T4: 25, T5: 25, T6: 25, T7: 35, T8: 25 });
  }

  // Normalize constitution layer to 0..100
  const maxRef = hasSasang && hasEight ? 84 : 75;
  const normalized = createZeroMap();
  for (const code of SKIN_TYPE_CODES) {
    normalized[code] = Math.min(100, Math.round((raw[code] / maxRef) * 100));
  }
  return normalized;
}

export function computeSymptomLayer(answers: AssessmentAnswers): ScoreMap {
  const raw = createZeroMap();

  // 1. 자가 인식 피부 타입
  switch (answers.selfPerceivedType) {
    case 'dry':
      addPoints(raw, { T3: 32, T6: 22, T1: 10 });
      break;
    case 'oily':
      addPoints(raw, { T2: 36, T8: 10 });
      break;
    case 'combination':
      addPoints(raw, { T8: 34, T2: 18, T1: 16 });
      break;
    case 'dehydrated_oily':
      addPoints(raw, { T1: 36, T2: 20, T8: 16 });
      break;
    case 'sensitive':
      addPoints(raw, { T5: 38, T1: 16 });
      break;
    case 'unknown':
      addPoints(raw, { T7: 12, T8: 10 });
      break;
  }

  // 2. 현재 피부 고민 (복수 선택)
  const concerns = new Set(answers.concerns);
  if (concerns.has('inner_dryness')) addPoints(raw, { T1: 30, T3: 28, T6: 12 });
  if (concerns.has('redness_heat')) addPoints(raw, { T1: 36, T5: 24 });
  if (concerns.has('oiliness_pores')) addPoints(raw, { T2: 36, T8: 16 });
  if (concerns.has('frequent_breakouts')) addPoints(raw, { T2: 34, T1: 10, T5: 10 });
  if (concerns.has('flakiness_cakey')) addPoints(raw, { T6: 38, T3: 22 });
  if (concerns.has('dullness_puffiness')) addPoints(raw, { T4: 38, T6: 22 });
  if (concerns.has('elasticity_wrinkles')) addPoints(raw, { T3: 24, T4: 24, T6: 22 });
  if (concerns.has('stinging_itching')) addPoints(raw, { T5: 42, T1: 12 });

  // 상반 증상 동시 선택 시 T8(복합변동형) 상승
  const hasOilySignal = concerns.has('oiliness_pores') || concerns.has('frequent_breakouts');
  const hasDrySignal = concerns.has('inner_dryness') || concerns.has('flakiness_cakey');
  if (hasOilySignal && hasDrySignal) {
    addPoints(raw, { T8: 36 });
  }

  // 알러지 이력 반영
  const hasCosmeticOrOtherAllergy = answers.allergies.some(
    (a) => a !== 'none'
  );
  if (hasCosmeticOrOtherAllergy) {
    addPoints(raw, { T5: 18 });
  }

  // 3. 제품/트러블 이력 (unknownProducts === true 인 경우 스킵하고 남은 문항 기준으로 정규화하여 페널티 없음)
  let denominator = 88;
  if (!answers.unknownProducts && answers.productIssues && answers.productIssues.length > 0) {
    denominator = 100;
    for (const issue of answers.productIssues) {
      if (issue.symptoms.includes('따가움') || issue.symptoms.includes('가려움')) {
        addPoints(raw, { T5: 22 });
      }
      if (issue.symptoms.includes('붉어짐')) {
        addPoints(raw, { T1: 16, T5: 16 });
      }
      if (issue.symptoms.includes('면포/좁쌀')) {
        addPoints(raw, { T2: 18, T8: 10 });
      }
      if (issue.symptoms.includes('건조 악화')) {
        addPoints(raw, { T3: 16, T6: 12 });
      }
    }
  }

  const normalized = createZeroMap();
  for (const code of SKIN_TYPE_CODES) {
    normalized[code] = Math.min(100, Math.round((raw[code] / denominator) * 100));
  }
  return normalized;
}

export function computeLifestyleEnvHormoneLayer(answers: AssessmentAnswers): {
  layer: ScoreMap;
  effectiveCyclePhase: AssessmentAnswers['cyclePhase'];
} {
  const raw = createZeroMap();

  // 1. 계절 보정
  switch (answers.season) {
    case 'summer':
      addPoints(raw, { T1: 14, T2: 16, T8: 6 });
      break;
    case 'winter':
      addPoints(raw, { T3: 16, T5: 12, T6: 12 });
      break;
    case 'spring':
      addPoints(raw, { T5: 14, T8: 12 });
      break;
    case 'autumn':
      addPoints(raw, { T3: 10, T6: 12, T8: 8 });
      break;
  }

  // 2. 연령 보정
  if (answers.ageGroup === '40s' || answers.ageGroup === '50s' || answers.ageGroup === '60s_plus') {
    addPoints(raw, { T6: 14, T4: 12, T3: 12 });
  }

  // 3. 기본 루틴 보정 (음용량/수면/식습관/세안/각질)
  if (answers.waterIntake === 'under_500' || answers.waterIntake === '500_1000') {
    addPoints(raw, { T1: 14, T3: 14, T6: 10 });
  } else if (answers.waterIntake === '1500_2000' || answers.waterIntake === 'over_2000') {
    addPoints(raw, { T7: 18 });
  }

  if (answers.sleepHours < 6 || answers.bedtime === 'late_night') {
    addPoints(raw, { T1: 12, T4: 12, T6: 10, T8: 14 });
  } else if (answers.sleepHours >= 7 && answers.bedtime === 'before_midnight') {
    addPoints(raw, { T7: 18 });
  }

  const diets = new Set(answers.dietPatterns);
  if (diets.has('spicy_stimulating')) addPoints(raw, { T1: 16, T2: 14, T5: 8 });
  if (diets.has('sugar_refined')) addPoints(raw, { T2: 16, T6: 8, T8: 10 });
  if (diets.has('caffeine_high')) addPoints(raw, { T1: 14, T3: 10, T8: 8 });
  if (diets.has('late_snack_alcohol')) addPoints(raw, { T2: 14, T4: 16, T1: 10 });
  if (diets.has('balanced')) addPoints(raw, { T7: 20 });

  if (answers.washTemp === 'hot') addPoints(raw, { T1: 16, T3: 12, T5: 14 });
  if (answers.washTemp === 'cold') addPoints(raw, { T3: 10, T4: 12, T6: 8 });
  if (answers.washTemp === 'lukewarm') addPoints(raw, { T7: 12 });

  if (answers.exfoliationMethod === 'physical_scrub' && answers.exfoliationFreq === 'weekly_2_plus') {
    addPoints(raw, { T5: 22, T1: 10 });
  } else if (answers.exfoliationMethod === 'none' || answers.exfoliationFreq === 'never') {
    addPoints(raw, { T6: 12 });
  }

  // 4. [신규] 주거·실내 환경 매트릭스 ('none' = 0)
  const indoor = new Set(answers.indoorEnvironments);
  if (!indoor.has('none')) {
    if (indoor.has('high_rise')) addPoints(raw, { T1: 12, T3: 12, T8: 10 });
    if (indoor.has('dry_no_humidifier')) addPoints(raw, { T1: 16, T3: 18, T5: 12 });
    if (indoor.has('hvac_exposure')) addPoints(raw, { T1: 14, T5: 14, T8: 16 });
    if (indoor.has('poor_ventilation')) addPoints(raw, { T2: 10, T5: 12, T8: 10 });
    if (indoor.has('comfortable_humidity')) addPoints(raw, { T7: 20 });
  }

  // 5. [신규] 배변 주기 매트릭스 ('none' = 0)
  switch (answers.bowelPattern) {
    case 'constipation_under_2_week':
      addPoints(raw, { T2: 20, T1: 14, T6: 14 });
      break;
    case 'every_2_3_days_hard':
      addPoints(raw, { T2: 10, T1: 8, T6: 10 });
      break;
    case 'loose_frequent':
      addPoints(raw, { T3: 18, T4: 18 });
      break;
    case 'irregular':
      addPoints(raw, { T8: 18, T4: 8 });
      break;
    case 'regular_daily':
      addPoints(raw, { T7: 20 });
      break;
    case 'none':
      break;
  }

  // 6. [신규] 하루 좌식 시간 매트릭스 ('none' = 0)
  switch (answers.sittingHours) {
    case 'over_8':
      addPoints(raw, { T4: 22, T3: 14, T6: 14, T1: 10 });
      break;
    case '6_to_8':
      addPoints(raw, { T4: 12, T6: 8 });
      break;
    case 'under_4':
      addPoints(raw, { T7: 16 });
      break;
    case '4_to_6':
    case 'none':
      break;
  }

  // 7. [신규] 호르몬·생애주기 보정 매트릭스 (남성 / 미동의 / 미응답 = 0)
  let effectiveCyclePhase: AssessmentAnswers['cyclePhase'] = 'none';
  const hormonalAllowed = answers.gender !== 'male' && answers.hormonalConsent;

  if (hormonalAllowed) {
    const estimated =
      answers.cyclePhase !== 'none'
        ? answers.cyclePhase
        : estimateCyclePhase(answers.lastPeriodStartDate, answers.avgCycleDays ?? 28);
    effectiveCyclePhase = estimated;

    // 생리/배란 주기
    if (answers.pregnancyStatus !== 'trimester_1' &&
        answers.pregnancyStatus !== 'trimester_2' &&
        answers.pregnancyStatus !== 'trimester_3' &&
        answers.menopauseStatus !== 'post_stable') {
      switch (estimated) {
        case 'luteal':
          addPoints(raw, { T2: 20, T4: 18, T5: 16, T8: 14 });
          break;
        case 'menstrual':
          addPoints(raw, { T3: 18, T4: 18, T5: 16 });
          break;
        case 'ovulation':
          addPoints(raw, { T1: 10, T2: 10 });
          break;
        case 'follicular':
          addPoints(raw, { T7: 18 });
          break;
        case 'irregular':
          addPoints(raw, { T8: 26, T5: 10 });
          break;
        case 'none':
          break;
      }
    }

    // 임신·준비·수유
    if (isPregnancyOrLactating(answers.pregnancyStatus)) {
      addPoints(raw, { T5: 22, T8: 22 });
      if (
        answers.pregnancyStatus === 'trimester_2' ||
        answers.pregnancyStatus === 'trimester_3' ||
        answers.pregnancyStatus === 'postpartum_lactating'
      ) {
        addPoints(raw, { T4: 16 });
      }
    }

    // 갱년기 상태
    if (answers.menopauseStatus === 'early' || answers.menopauseStatus === 'in_progress') {
      addPoints(raw, { T1: 24, T3: 18, T6: 18, T8: 12 });
    } else if (answers.menopauseStatus === 'post_stable') {
      addPoints(raw, { T3: 22, T6: 20 });
    }
  }

  const maxRef = 95;
  const layer = createZeroMap();
  for (const code of SKIN_TYPE_CODES) {
    layer[code] = Math.min(100, Math.round((raw[code] / maxRef) * 100));
  }
  return { layer, effectiveCyclePhase };
}

export function calculateSkinTypeScores(
  answers: AssessmentAnswers,
  weights: ScoringWeightsConfig = DEFAULT_SCORING_WEIGHTS
): ScoringBreakdown {
  const constitutionLayer = computeConstitutionLayer(answers);
  const symptomLayer = computeSymptomLayer(answers);
  const { layer: lifestyleEnvHormoneLayer, effectiveCyclePhase } =
    computeLifestyleEnvHormoneLayer(answers);

  const wConst = weights.constitutionWeight;
  const wSymp = weights.symptomWeight;
  const wLife = weights.lifestyleEnvHormoneWeight;
  const weightSum = wConst + wSymp + wLife || 1;

  const finalScores = createZeroMap();
  for (const code of SKIN_TYPE_CODES) {
    if (code === 'T7') continue; // T7 computed as inverse balance below
    const weighted =
      (constitutionLayer[code] * wConst +
        symptomLayer[code] * wSymp +
        lifestyleEnvHormoneLayer[code] * wLife) /
      weightSum;
    finalScores[code] = Math.max(0, Math.min(100, Math.round(weighted)));
  }

  // T7 (수분균형형): T1~T6 불균형 점수가 낮고 균형 생활·환경·호르몬 점수가 높을수록 상승
  const imbalanceCodes: SkinTypeCode[] = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'];
  const maxImbalance = Math.max(...imbalanceCodes.map((c) => finalScores[c]));
  const avgImbalance =
    imbalanceCodes.reduce((acc, c) => acc + finalScores[c], 0) / imbalanceCodes.length;
  const positiveBonus =
    (constitutionLayer.T7 * wConst +
      symptomLayer.T7 * wSymp +
      lifestyleEnvHormoneLayer.T7 * wLife) /
    weightSum;

  const inverseScore = Math.max(
    0,
    100 - maxImbalance * 0.72 - avgImbalance * 0.35 + positiveBonus * 0.55
  );
  finalScores.T7 = Math.max(0, Math.min(100, Math.round(inverseScore)));

  // 1~3개 복합 피부 타입 선정 규칙 (PRD v2 Section 5.4)
  const ranked = [...SKIN_TYPE_CODES].sort((a, b) => finalScores[b] - finalScores[a]);
  const rank1 = ranked[0];
  const rank1Score = finalScores[rank1];
  const selectedTypes: SkinTypeCode[] = [rank1];

  for (const code of ranked.slice(1)) {
    if (selectedTypes.length >= weights.maxSelectedTypes) break;
    const score = finalScores[code];
    if (
      score >= weights.multiTypeThreshold &&
      rank1Score - score <= weights.multiTypeGap
    ) {
      selectedTypes.push(code);
    }
  }

  return {
    constitutionLayer,
    symptomLayer,
    lifestyleEnvHormoneLayer,
    finalScores,
    selectedTypes,
    effectiveCyclePhase,
  };
}

import { describe, expect, it } from 'vitest';
import { calculateSkinTypeScores } from '@/domain/scoring/engine';
import { estimateCyclePhase, shouldHideCycleInput } from '@/domain/scoring/hormonal';
import { DEFAULT_SCORING_WEIGHTS } from '@/domain/constants/seed-data';
import type { AssessmentAnswers, SkinTypeCode } from '@/domain/types';

function makeBaseAnswers(overrides: Partial<AssessmentAnswers> = {}): AssessmentAnswers {
  return {
    ageGroup: '30s',
    gender: 'female',
    season: 'autumn',
    selfPerceivedType: 'unknown',
    indoorEnvironments: ['none'],
    hormonalConsent: false,
    shareWithAdmin: false,
    pregnancyStatus: 'none',
    menopauseStatus: 'none',
    cyclePhase: 'none',
    lastPeriodStartDate: null,
    avgCycleDays: 28,
    sasang: 'unknown',
    eightConstitution: 'unknown',
    concerns: ['inner_dryness'],
    allergies: ['none'],
    allergyDetailIngredients: [],
    unknownProducts: true,
    cleanserType: 'gel',
    skincareSteps: [],
    preferredTextures: [],
    productIssues: [],
    acuteMedicalWarning: false,
    waterIntake: '1000_1500',
    sleepHours: 7,
    bedtime: 'before_midnight',
    dietPatterns: ['balanced'],
    washTemp: 'lukewarm',
    exfoliationMethod: 'none',
    exfoliationFreq: 'monthly_1_2',
    bowelPattern: 'none',
    sittingHours: 'none',
    ...overrides,
  };
}

describe('Skin Type Scoring Engine (PRD v2)', () => {
  const personaCases: Array<{ target: SkinTypeCode; label: string; answers: AssessmentAnswers }> = [
    {
      target: 'T1',
      label: 'T1 화속건형 (소양인 + 열감 속건조)',
      answers: makeBaseAnswers({
        sasang: 'soyang',
        eightConstitution: 'toyang',
        season: 'summer',
        selfPerceivedType: 'dehydrated_oily',
        concerns: ['inner_dryness', 'redness_heat'],
        indoorEnvironments: ['high_rise', 'dry_no_humidifier'],
        waterIntake: 'under_500',
        dietPatterns: ['spicy_stimulating', 'caffeine_high'],
        washTemp: 'hot',
        hormonalConsent: true,
        menopauseStatus: 'early',
      }),
    },
    {
      target: 'T2',
      label: 'T2 온유막형 (태음인 + 열성 피지과다)',
      answers: makeBaseAnswers({
        sasang: 'taeeum',
        eightConstitution: 'mokyang',
        season: 'summer',
        selfPerceivedType: 'oily',
        concerns: ['oiliness_pores', 'frequent_breakouts'],
        dietPatterns: ['sugar_refined', 'late_snack_alcohol'],
        bowelPattern: 'constipation_under_2_week',
      }),
    },
    {
      target: 'T3',
      label: 'T3 냉메마름형 (소음인 + 냉성 극건조)',
      answers: makeBaseAnswers({
        sasang: 'soeum',
        eightConstitution: 'suum',
        season: 'winter',
        selfPerceivedType: 'dry',
        concerns: ['inner_dryness', 'elasticity_wrinkles'],
        indoorEnvironments: ['dry_no_humidifier'],
        waterIntake: '500_1000',
        bowelPattern: 'loose_frequent',
      }),
    },
    {
      target: 'T4',
      label: 'T4 냉부종형 (목음/소음 + 칙칙함/붓기 + 8시간 좌식)',
      answers: makeBaseAnswers({
        sasang: 'taeeum',
        eightConstitution: 'mokeum',
        ageGroup: '40s',
        selfPerceivedType: 'unknown',
        concerns: ['dullness_puffiness', 'elasticity_wrinkles'],
        sittingHours: 'over_8',
        bowelPattern: 'loose_frequent',
        dietPatterns: ['late_snack_alcohol'],
        washTemp: 'cold',
      }),
    },
    {
      target: 'T5',
      label: 'T5 풍민감형 (태양인/금양 + 따가움/알러지)',
      answers: makeBaseAnswers({
        sasang: 'taeyang',
        eightConstitution: 'geumyang',
        season: 'spring',
        selfPerceivedType: 'sensitive',
        concerns: ['stinging_itching', 'redness_heat'],
        allergies: ['cosmetic_ingredient'],
        unknownProducts: false,
        productIssues: [
          { category: '토너', symptoms: ['따가움', '붉어짐'], suspectedIngredients: ['인공향료'] },
        ],
        exfoliationMethod: 'physical_scrub',
        exfoliationFreq: 'weekly_2_plus',
        washTemp: 'hot',
      }),
    },
    {
      target: 'T6',
      label: 'T6 조각질형 (턴오버 정체 + 각질 들뜸)',
      answers: makeBaseAnswers({
        sasang: 'unknown',
        eightConstitution: 'unknown',
        miniQuiz: {
          temperaturePreference: 'cold_sensitive',
          sweatResponse: 'rare_sweat',
          digestionBloating: 'often_bloated',
          foodTolerance: 'warm_light_good',
          circulationHandsFeet: 'swelling_heavy',
          energyPattern: 'morning_sluggish',
          skinReactionSpeed: 'slow_recovery',
        },
        ageGroup: '50s',
        season: 'winter',
        selfPerceivedType: 'dry',
        concerns: ['flakiness_cakey'],
        exfoliationMethod: 'none',
        exfoliationFreq: 'never',
        menopauseStatus: 'post_stable',
        hormonalConsent: true,
      }),
    },
    {
      target: 'T7',
      label: 'T7 수분균형형 (이슬균형 - 균형 생활 & 저증상)',
      answers: makeBaseAnswers({
        sasang: 'unknown',
        eightConstitution: 'unknown',
        miniQuiz: {
          temperaturePreference: 'balanced',
          sweatResponse: 'refreshing',
          digestionBloating: 'good_appetite',
          foodTolerance: 'warm_light_good',
          circulationHandsFeet: 'cold_extremities',
          energyPattern: 'steady',
          skinReactionSpeed: 'stable',
        },
        selfPerceivedType: 'unknown',
        concerns: ['elasticity_wrinkles'],
        indoorEnvironments: ['comfortable_humidity'],
        waterIntake: 'over_2000',
        sleepHours: 8,
        bedtime: 'before_midnight',
        dietPatterns: ['balanced'],
        washTemp: 'lukewarm',
        bowelPattern: 'regular_daily',
        sittingHours: 'under_4',
        hormonalConsent: true,
        cyclePhase: 'follicular',
      }),
    },
    {
      target: 'T8',
      label: 'T8 복합변동형 (상반 증상 + 환경격차 + 불규칙 주기)',
      answers: makeBaseAnswers({
        sasang: 'unknown',
        eightConstitution: 'unknown',
        selfPerceivedType: 'combination',
        concerns: ['oiliness_pores', 'inner_dryness', 'flakiness_cakey'],
        indoorEnvironments: ['high_rise', 'hvac_exposure', 'poor_ventilation'],
        sleepHours: 5,
        bedtime: 'late_night',
        bowelPattern: 'irregular',
        hormonalConsent: true,
        cyclePhase: 'irregular',
        pregnancyStatus: 'preparing',
      }),
    },
  ];

  it.each(personaCases)('ranks $label as primary #1 type', ({ target, answers }) => {
    const result = calculateSkinTypeScores(answers, DEFAULT_SCORING_WEIGHTS);
    expect(result.selectedTypes[0]).toBe(target);
    expect(result.finalScores[target]).toBeGreaterThanOrEqual(55);
  });

  it('sets hormonal adjustment to exactly 0 for male or unconsented users', () => {
    const baseMale = makeBaseAnswers({
      gender: 'male',
      hormonalConsent: true,
      pregnancyStatus: 'trimester_2',
      menopauseStatus: 'in_progress',
      cyclePhase: 'luteal',
    });
    const cleanMale = makeBaseAnswers({
      gender: 'male',
      hormonalConsent: false,
      pregnancyStatus: 'none',
      menopauseStatus: 'none',
      cyclePhase: 'none',
    });

    const r1 = calculateSkinTypeScores(baseMale);
    const r2 = calculateSkinTypeScores(cleanMale);
    expect(r1.finalScores).toEqual(r2.finalScores);

    const femaleNoConsent = makeBaseAnswers({
      gender: 'female',
      hormonalConsent: false,
      pregnancyStatus: 'trimester_2',
      cyclePhase: 'luteal',
    });
    const femaleNone = makeBaseAnswers({
      gender: 'female',
      hormonalConsent: true,
      pregnancyStatus: 'none',
      menopauseStatus: 'none',
      cyclePhase: 'none',
    });
    expect(calculateSkinTypeScores(femaleNoConsent).finalScores).toEqual(
      calculateSkinTypeScores(femaleNone).finalScores
    );
  });

  it('treats "선택 안 함(none)" on indoor, bowel, and sitting hours as 0 adjustment', () => {
    const a = makeBaseAnswers({
      indoorEnvironments: ['none'],
      bowelPattern: 'none',
      sittingHours: 'none',
    });
    const b = makeBaseAnswers({
      indoorEnvironments: [],
      bowelPattern: 'none',
      sittingHours: 'none',
    });
    expect(calculateSkinTypeScores(a).finalScores).toEqual(
      calculateSkinTypeScores(b).finalScores
    );
  });

  it('does not penalize scores when unknownProducts skip is enabled', () => {
    const skipped = makeBaseAnswers({
      sasang: 'soyang',
      selfPerceivedType: 'dehydrated_oily',
      concerns: ['inner_dryness', 'redness_heat'],
      unknownProducts: true,
      productIssues: [],
    });
    const notSkippedEmpty = makeBaseAnswers({
      sasang: 'soyang',
      selfPerceivedType: 'dehydrated_oily',
      concerns: ['inner_dryness', 'redness_heat'],
      unknownProducts: false,
      productIssues: [],
    });
    expect(calculateSkinTypeScores(skipped).finalScores.T1).toBe(
      calculateSkinTypeScores(notSkippedEmpty).finalScores.T1
    );
  });

  it('enforces multi-type selection thresholds (>= 60 and <= 20 gap from rank 1, max 3)', () => {
    const res = calculateSkinTypeScores(
      makeBaseAnswers({
        sasang: 'soyang',
        eightConstitution: 'toyang',
        selfPerceivedType: 'dehydrated_oily',
        concerns: ['inner_dryness', 'redness_heat', 'stinging_itching'],
        allergies: ['cosmetic_ingredient'],
      }),
      {
        ...DEFAULT_SCORING_WEIGHTS,
        multiTypeThreshold: 60,
        multiTypeGap: 20,
        maxSelectedTypes: 3,
      }
    );

    expect(res.selectedTypes.length).toBeGreaterThanOrEqual(1);
    expect(res.selectedTypes.length).toBeLessThanOrEqual(3);
    const rank1Score = res.finalScores[res.selectedTypes[0]];
    for (const code of res.selectedTypes.slice(1)) {
      expect(res.finalScores[code]).toBeGreaterThanOrEqual(60);
      expect(rank1Score - res.finalScores[code]).toBeLessThanOrEqual(20);
    }
  });

  it('estimates cycle phase from last period start date and hides cycle input during pregnancy/post-menopause', () => {
    expect(estimateCyclePhase('2026-12-01', 28, new Date('2026-12-03T00:00:00Z'))).toBe('menstrual');
    expect(estimateCyclePhase('2026-12-01', 28, new Date('2026-12-09T00:00:00Z'))).toBe('follicular');
    expect(estimateCyclePhase('2026-12-01', 28, new Date('2026-12-14T00:00:00Z'))).toBe('ovulation');
    expect(estimateCyclePhase('2026-12-01', 28, new Date('2026-12-23T00:00:00Z'))).toBe('luteal');

    expect(shouldHideCycleInput('trimester_1', 'none')).toBe(true);
    expect(shouldHideCycleInput('trimester_3', 'none')).toBe(true);
    expect(shouldHideCycleInput('none', 'post_stable')).toBe(true);
    expect(shouldHideCycleInput('preparing', 'none')).toBe(false);
  });
});

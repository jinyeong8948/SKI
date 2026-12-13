import { describe, expect, it } from 'vitest';
import {
  SEED_INGREDIENTS,
  SEED_PRODUCTS,
  SEED_SKIN_TYPES,
} from '@/domain/constants/seed-data';
import { buildEightTabReport } from '@/domain/guide-merger';
import { buildUserBlacklist, matchProducts } from '@/domain/matching/engine';
import type { AssessmentAnswers, AssessmentRecord } from '@/domain/types';

function makeAssessment(
  overrides: Partial<AssessmentAnswers> = {},
  resultTypes: AssessmentRecord['result_skin_types_json'] = ['T5', 'T6']
): AssessmentRecord {
  const answers: AssessmentAnswers = {
    ageGroup: '30s',
    gender: 'female',
    season: 'spring',
    selfPerceivedType: 'sensitive',
    indoorEnvironments: ['high_rise', 'dry_no_humidifier'],
    hormonalConsent: true,
    shareWithAdmin: true,
    pregnancyStatus: 'none',
    menopauseStatus: 'none',
    cyclePhase: 'none',
    sasang: 'unknown',
    eightConstitution: 'unknown',
    concerns: ['stinging_itching', 'flakiness_cakey'],
    allergies: ['none'],
    unknownProducts: true,
    waterIntake: '1000_1500',
    sleepHours: 6.5,
    bedtime: 'late_night',
    dietPatterns: ['balanced'],
    washTemp: 'hot',
    exfoliationMethod: 'none',
    exfoliationFreq: 'never',
    bowelPattern: 'constipation_under_2_week',
    sittingHours: 'over_8',
    ...overrides,
  };

  return {
    id: 'test-assessment-1',
    user_id: 'user-1',
    weight_version: 'v2.0.0',
    season: answers.season,
    self_perceived_type: answers.selfPerceivedType,
    answers_json: answers,
    hormonal_snapshot_json: answers.hormonalConsent
      ? {
          consentGranted: true,
          pregnancyStatus: answers.pregnancyStatus,
          menopauseStatus: answers.menopauseStatus,
          cyclePhase: answers.cyclePhase,
        }
      : null,
    computed_scores_json: {
      T1: 45,
      T2: 30,
      T3: 48,
      T4: 40,
      T5: 78,
      T6: 68,
      T7: 35,
      T8: 55,
    },
    result_skin_types_json: resultTypes,
    created_at: new Date().toISOString(),
  };
}

describe('Dual Hard Blacklist & Safety-First Guide Merger (PRD v2)', () => {
  it.each(['preparing', 'trimester_1', 'trimester_2', 'trimester_3', 'postpartum_lactating'] as const)(
    'excludes 100% of contraindicated ingredients and allergies for pregnancyStatus=%s',
    (pregnancyStatus) => {
      const blacklist = buildUserBlacklist({
        allergies: ['cosmetic_ingredient', '인공향료'],
        productIssues: [{ suspected_ingredients_json: ['멘톨'] }],
        pregnancyStatus,
        ingredientsMaster: SEED_INGREDIENTS,
      });

      const { matched, excludedCount } = matchProducts({
        selectedTypeCodes: ['T6', 'T3', 'T4'],
        skinTypes: SEED_SKIN_TYPES,
        products: SEED_PRODUCTS,
        ingredientsMaster: SEED_INGREDIENTS,
        blacklist,
      });

      expect(excludedCount).toBeGreaterThanOrEqual(6);
      const contraindicatedNames = new Set(
        SEED_INGREDIENTS.filter((i) => i.pregnancy_safety_tier === 'contraindicated').map(
          (i) => i.name_ko
        )
      );

      for (const item of matched) {
        for (const ing of item.product.ingredients_json) {
          expect(contraindicatedNames.has(ing)).toBe(false);
          expect(ing).not.toContain('인공향료');
          expect(ing).not.toContain('멘톨');
        }
      }
    }
  );

  it('replaces massage and exfoliation with pregnancy-safe guides and omits acupressure risk points', () => {
    const assessment = makeAssessment({ pregnancyStatus: 'trimester_2' }, ['T4', 'T6']);
    const report = buildEightTabReport({
      assessment,
      skinTypes: SEED_SKIN_TYPES,
      products: SEED_PRODUCTS,
      ingredientsMaster: SEED_INGREDIENTS,
      userAllergies: [],
      productIssues: [],
    });

    expect(report.isPregnancySafeMode).toBe(true);
    expect(report.tabs.massage.safetyReplaced).toBe(true);
    expect(report.tabs.exfoliation.safetyReplaced).toBe(true);
    expect(report.tabs.massage.summary).toContain('임신·수유 안전 마사지');
    expect(report.tabs.exfoliation.summary).toContain('임신·수유 안전 각질 케어');
    expect(report.tabs.massage.steps.join(' ')).toContain('합곡');
  });

  it('prioritizes T5 barrier protection over T6 exfoliation when both T5 and T6 are selected', () => {
    const assessment = makeAssessment({ pregnancyStatus: 'none' }, ['T6', 'T5']);
    const report = buildEightTabReport({
      assessment,
      skinTypes: SEED_SKIN_TYPES,
      products: SEED_PRODUCTS,
      ingredientsMaster: SEED_INGREDIENTS,
      userAllergies: [],
      productIssues: [],
    });

    expect(report.isT5BarrierPriorityMode).toBe(true);
    expect(report.tabs.exfoliation.safetyReplaced).toBe(true);
    expect(report.tabs.exfoliation.summary).toContain('일시 중단');
  });

  it('generates complete 8-tab report including stopProducts and avoidHabits even when unknownProducts is true', () => {
    const assessment = makeAssessment({ unknownProducts: true }, ['T1', 'T5']);
    const report = buildEightTabReport({
      assessment,
      skinTypes: SEED_SKIN_TYPES,
      products: SEED_PRODUCTS,
      ingredientsMaster: SEED_INGREDIENTS,
      userAllergies: [],
      productIssues: [],
    });

    expect(report.tabs.stopProducts.unknownProductsHint).toBe(true);
    expect(report.tabs.stopProducts.items.length).toBeGreaterThanOrEqual(2);
    expect(report.tabs.avoidHabits.items.length).toBeGreaterThanOrEqual(3);
    expect(report.tabs.water.dailyTargetMl).toBeGreaterThanOrEqual(1500);
    expect(report.tabs.ingredientsProducts.matchedProducts.length).toBeGreaterThan(0);
  });
});

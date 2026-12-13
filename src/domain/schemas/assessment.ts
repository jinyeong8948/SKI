import { z } from 'zod';

export const ageGroupSchema = z.enum(['20s', '30s', '40s', '50s', '60s_plus']);
export const genderSchema = z.enum(['female', 'male', 'other']);
export const seasonSchema = z.enum(['spring', 'summer', 'autumn', 'winter']);
export const selfPerceivedSchema = z.enum([
  'dry',
  'oily',
  'combination',
  'dehydrated_oily',
  'sensitive',
  'unknown',
]);

export const indoorEnvSchema = z.enum([
  'high_rise',
  'dry_no_humidifier',
  'hvac_exposure',
  'poor_ventilation',
  'comfortable_humidity',
  'none',
]);

export const pregnancyStatusSchema = z.enum([
  'none',
  'preparing',
  'trimester_1',
  'trimester_2',
  'trimester_3',
  'postpartum_lactating',
  'declined',
]);

export const menopauseStatusSchema = z.enum([
  'none',
  'early',
  'in_progress',
  'post_stable',
  'declined',
]);

export const cyclePhaseSchema = z.enum([
  'menstrual',
  'follicular',
  'ovulation',
  'luteal',
  'irregular',
  'none',
]);

export const sasangSchema = z.enum(['taeyang', 'taeeum', 'soyang', 'soeum', 'unknown']);
export const eightConstitutionSchema = z.enum([
  'geumyang',
  'geumeum',
  'toyang',
  'toeum',
  'mokyang',
  'mokeum',
  'suyang',
  'suum',
  'unknown',
]);

export const miniQuizSchema = z.object({
  temperaturePreference: z.enum(['cold_sensitive', 'heat_sensitive', 'balanced']),
  sweatResponse: z.enum(['refreshing', 'exhausting', 'rare_sweat']),
  digestionBloating: z.enum(['often_bloated', 'good_appetite', 'sensitive_cold']),
  foodTolerance: z.enum(['meat_good', 'seafood_veg_good', 'warm_light_good']),
  circulationHandsFeet: z.enum(['cold_extremities', 'facial_heat', 'swelling_heavy']),
  energyPattern: z.enum(['morning_sluggish', 'afternoon_flush', 'steady']),
  skinReactionSpeed: z.enum(['rapid_flush', 'slow_recovery', 'stable']),
});

export const skinConcernSchema = z.enum([
  'inner_dryness',
  'redness_heat',
  'oiliness_pores',
  'frequent_breakouts',
  'flakiness_cakey',
  'dullness_puffiness',
  'elasticity_wrinkles',
  'stinging_itching',
]);

export const allergyOptionSchema = z.enum([
  'none',
  'cosmetic_ingredient',
  'pollen_dust',
  'metal',
  'food',
  'other',
]);

export const productIssueInputSchema = z.object({
  category: z.string().min(1),
  symptoms: z.array(z.string()).default([]),
  productName: z.string().optional(),
  suspectedIngredients: z.array(z.string()).default([]),
});

export const assessmentAnswersSchema = z.object({
  ageGroup: ageGroupSchema,
  gender: genderSchema,
  season: seasonSchema,
  selfPerceivedType: selfPerceivedSchema,
  indoorEnvironments: z.array(indoorEnvSchema).default(['none']),
  hormonalConsent: z.boolean().default(false),
  shareWithAdmin: z.boolean().default(false),
  pregnancyStatus: pregnancyStatusSchema.default('none'),
  menopauseStatus: menopauseStatusSchema.default('none'),
  cyclePhase: cyclePhaseSchema.default('none'),
  lastPeriodStartDate: z.string().nullable().optional(),
  avgCycleDays: z.number().int().min(18).max(60).nullable().optional(),

  sasang: sasangSchema.default('unknown'),
  eightConstitution: eightConstitutionSchema.default('unknown'),
  miniQuiz: miniQuizSchema.optional(),

  concerns: z.array(skinConcernSchema).min(1, '피부 고민을 최소 1개 이상 선택해주세요.'),
  allergies: z.array(allergyOptionSchema).default(['none']),
  allergyDetailIngredients: z.array(z.string()).optional().default([]),
  unknownProducts: z.boolean().default(false),
  cleanserType: z.enum(['foam', 'gel', 'oil', 'milk', 'none']).optional(),
  skincareSteps: z.array(z.string()).optional().default([]),
  preferredTextures: z.array(z.string()).optional().default([]),
  productIssues: z.array(productIssueInputSchema).optional().default([]),
  acuteMedicalWarning: z.boolean().optional().default(false),

  waterIntake: z.enum(['under_500', '500_1000', '1000_1500', '1500_2000', 'over_2000']),
  sleepHours: z.number().min(3).max(12),
  bedtime: z.enum(['before_midnight', 'late_night']),
  dietPatterns: z.array(
    z.enum([
      'spicy_stimulating',
      'sugar_refined',
      'caffeine_high',
      'late_snack_alcohol',
      'balanced',
    ])
  ).default(['balanced']),
  washTemp: z.enum(['cold', 'lukewarm', 'hot']),
  exfoliationMethod: z.enum(['physical_scrub', 'gommage', 'chemical_acid', 'none']),
  exfoliationFreq: z.enum(['never', 'monthly_1_2', 'weekly_1', 'weekly_2_plus']),
  bowelPattern: z
    .enum([
      'regular_daily',
      'every_2_3_days_hard',
      'constipation_under_2_week',
      'loose_frequent',
      'irregular',
      'none',
    ])
    .default('none'),
  sittingHours: z
    .enum(['under_4', '4_to_6', '6_to_8', 'over_8', 'none'])
    .default('none'),
});

export type SkinTypeCode = 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6' | 'T7' | 'T8';

export type UserRole = 'customer' | 'admin';
export type Gender = 'female' | 'male' | 'other';
export type AgeGroup = '20s' | '30s' | '40s' | '50s' | '60s_plus';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export type SelfPerceivedType =
  | 'dry'
  | 'oily'
  | 'combination'
  | 'dehydrated_oily'
  | 'sensitive'
  | 'unknown';

export type IndoorEnvironmentOption =
  | 'high_rise'
  | 'dry_no_humidifier'
  | 'hvac_exposure'
  | 'poor_ventilation'
  | 'comfortable_humidity'
  | 'none';

export type PregnancyStatus =
  | 'none'
  | 'preparing'
  | 'trimester_1'
  | 'trimester_2'
  | 'trimester_3'
  | 'postpartum_lactating'
  | 'declined';

export type MenopauseStatus =
  | 'none'
  | 'early'
  | 'in_progress'
  | 'post_stable'
  | 'declined';

export type CyclePhase =
  | 'menstrual'
  | 'follicular'
  | 'ovulation'
  | 'luteal'
  | 'irregular'
  | 'none';

export type SasangConstitution =
  | 'taeyang'
  | 'taeeum'
  | 'soyang'
  | 'soeum'
  | 'unknown';

export type EightConstitution =
  | 'geumyang'
  | 'geumeum'
  | 'toyang'
  | 'toeum'
  | 'mokyang'
  | 'mokeum'
  | 'suyang'
  | 'suum'
  | 'unknown';

export type SkinConcern =
  | 'inner_dryness'
  | 'redness_heat'
  | 'oiliness_pores'
  | 'frequent_breakouts'
  | 'flakiness_cakey'
  | 'dullness_puffiness'
  | 'elasticity_wrinkles'
  | 'stinging_itching';

export type AllergyOption =
  | 'none'
  | 'cosmetic_ingredient'
  | 'pollen_dust'
  | 'metal'
  | 'food'
  | 'other';

export type WaterIntake =
  | 'under_500'
  | '500_1000'
  | '1000_1500'
  | '1500_2000'
  | 'over_2000';

export type SleepBedtime = 'before_midnight' | 'late_night';

export type DietPattern =
  | 'spicy_stimulating'
  | 'sugar_refined'
  | 'caffeine_high'
  | 'late_snack_alcohol'
  | 'balanced';

export type WashTemp = 'cold' | 'lukewarm' | 'hot';

export type ExfoliationMethod =
  | 'physical_scrub'
  | 'gommage'
  | 'chemical_acid'
  | 'none';

export type ExfoliationFreq = 'never' | 'monthly_1_2' | 'weekly_1' | 'weekly_2_plus';

export type BowelPattern =
  | 'regular_daily'
  | 'every_2_3_days_hard'
  | 'constipation_under_2_week'
  | 'loose_frequent'
  | 'irregular'
  | 'none';

export type SittingHours =
  | 'under_4'
  | '4_to_6'
  | '6_to_8'
  | 'over_8'
  | 'none';

export interface ConstitutionMiniQuiz {
  temperaturePreference: 'cold_sensitive' | 'heat_sensitive' | 'balanced';
  sweatResponse: 'refreshing' | 'exhausting' | 'rare_sweat';
  digestionBloating: 'often_bloated' | 'good_appetite' | 'sensitive_cold';
  foodTolerance: 'meat_good' | 'seafood_veg_good' | 'warm_light_good';
  circulationHandsFeet: 'cold_extremities' | 'facial_heat' | 'swelling_heavy';
  energyPattern: 'morning_sluggish' | 'afternoon_flush' | 'steady';
  skinReactionSpeed: 'rapid_flush' | 'slow_recovery' | 'stable';
}

export interface ProductIssueInput {
  category: string;
  symptoms: string[];
  productName?: string;
  suspectedIngredients: string[];
}

export interface AssessmentAnswers {
  // Step 1
  ageGroup: AgeGroup;
  gender: Gender;
  season: Season;
  selfPerceivedType: SelfPerceivedType;
  indoorEnvironments: IndoorEnvironmentOption[];
  hormonalConsent: boolean;
  shareWithAdmin: boolean;
  pregnancyStatus: PregnancyStatus;
  menopauseStatus: MenopauseStatus;
  cyclePhase: CyclePhase;
  lastPeriodStartDate?: string | null;
  avgCycleDays?: number | null;

  // Step 2
  sasang: SasangConstitution;
  eightConstitution: EightConstitution;
  miniQuiz?: ConstitutionMiniQuiz;

  // Step 3
  concerns: SkinConcern[];
  allergies: AllergyOption[];
  allergyDetailIngredients?: string[];
  unknownProducts: boolean;
  cleanserType?: 'foam' | 'gel' | 'oil' | 'milk' | 'none';
  skincareSteps?: string[];
  preferredTextures?: string[];
  productIssues?: ProductIssueInput[];
  acuteMedicalWarning?: boolean;

  // Step 4
  waterIntake: WaterIntake;
  sleepHours: number;
  bedtime: SleepBedtime;
  dietPatterns: DietPattern[];
  washTemp: WashTemp;
  exfoliationMethod: ExfoliationMethod;
  exfoliationFreq: ExfoliationFreq;
  bowelPattern: BowelPattern;
  sittingHours: SittingHours;
}

export interface HormonalSnapshot {
  consentGranted: boolean;
  pregnancyStatus: PregnancyStatus;
  menopauseStatus: MenopauseStatus;
  cyclePhase: CyclePhase;
  lastPeriodStartDate?: string | null;
  avgCycleDays?: number | null;
}

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  birth_year: number | null;
  gender: Gender;
  constitution_type: string | null;
  allergies_json: string[];
  created_at: string;
}

export interface UserHormonalProfile {
  user_id: string;
  consent_granted_at: string | null;
  share_with_admin: boolean;
  pregnancy_status: PregnancyStatus;
  menopause_status: MenopauseStatus;
  cycle_phase: CyclePhase;
  last_period_start_date: string | null;
  avg_cycle_days: number | null;
  updated_at: string;
}

export interface UserRoutinePhoto {
  id: string;
  user_id: string;
  assessment_id: string | null;
  category: string;
  photo_path: string;
  memo: string;
  created_at: string;
}

export interface SkinTypeMaster {
  code: SkinTypeCode;
  name: string;
  subtitle: string;
  description: string;
  constitution_affinity: string;
  lifestyle_guide: string;
  exfoliation_guide: string;
  diet_guide: string;
  water_guide: string;
  massage_guide: string;
  pregnancy_safe_massage_guide: string;
  pregnancy_safe_exfoliation_guide: string;
  stop_products_guide: string;
  avoid_habits_guide: string;
  recommended_ingredients: string[];
  avoid_ingredients: string[];
}

export type PregnancySafetyTier = 'safe' | 'caution' | 'contraindicated';

export interface IngredientMaster {
  id: string;
  name_ko: string;
  inci_name: string;
  aliases_json: string[];
  category: string;
  allergen_group: string | null;
  pregnancy_safety_tier: PregnancySafetyTier;
  safety_reason: string;
}

export interface ScoringWeightsConfig {
  constitutionWeight: number;
  symptomWeight: number;
  lifestyleEnvHormoneWeight: number;
  multiTypeThreshold: number;
  multiTypeGap: number;
  maxSelectedTypes: number;
}

export interface ScoringWeightsRecord {
  id: string;
  version: string;
  weights_json: ScoringWeightsConfig;
  is_active: boolean;
  updated_by: string | null;
  updated_at: string;
}

export type ScoreMap = Record<SkinTypeCode, number>;

export interface AssessmentRecord {
  id: string;
  user_id: string;
  weight_version: string;
  season: Season;
  self_perceived_type: SelfPerceivedType;
  answers_json: AssessmentAnswers;
  hormonal_snapshot_json: HormonalSnapshot | null;
  computed_scores_json: ScoreMap;
  result_skin_types_json: SkinTypeCode[];
  created_at: string;
}

export interface ProductMaster {
  id: string;
  name: string;
  brand: string;
  category: string;
  texture: string;
  ingredients_json: string[];
  target_skin_types_json: SkinTypeCode[];
  is_shop_available: boolean;
  neutral_notes: string;
}

export interface UserProductIssueRecord {
  id: string;
  user_id: string;
  product_name: string;
  category: string;
  suspected_ingredients_json: string[];
  symptoms_json: string[];
  created_at: string;
}

export interface ConditionScores {
  moisture: number;
  redness: number;
  breakouts: number;
  texture_elasticity: number;
}

export interface HabitChecks {
  water_goal?: boolean;
  lukewarm_wash?: boolean;
  sleep_before_midnight?: boolean;
  barrier_care?: boolean;
  avoid_triggers?: boolean;
}

export interface ImprovementLogRecord {
  id: string;
  user_id: string;
  assessment_id: string;
  log_date: string;
  condition_scores_json: ConditionScores;
  hot_flash_score: number | null;
  habit_checks_json: HabitChecks;
  cycle_phase_tag: CyclePhase | null;
  memo: string;
  photo_path: string | null;
}

export interface ConsultationNoteRecord {
  id: string;
  customer_id: string;
  admin_id: string;
  visit_date: string;
  treatment_summary: string;
  custom_advice: string;
  created_at: string;
}

export interface BlacklistEntry {
  ingredientName: string;
  normalizedKey: string;
  source: 'allergy' | 'product_issue' | 'pregnancy_contraindicated';
  reason: string;
}

export interface MatchedProduct {
  product: ProductMaster;
  matchScore: number;
  matchedRecommended: string[];
  cautionCount: number;
  reasons: string[];
  safetyVerified: boolean;
}

export interface StopProductItem {
  category: string;
  textureOrFeel: string;
  labelKeywords: string[];
  reason: string;
  priority: 'critical' | 'recommended';
}

export interface AvoidHabitItem {
  title: string;
  detail: string;
  sourceTag: string;
}

export interface EightTabReport {
  primaryType: SkinTypeMaster;
  selectedTypes: SkinTypeMaster[];
  isPregnancySafeMode: boolean;
  isT5BarrierPriorityMode: boolean;
  hormonalOverlaySummary: string | null;
  safetyAlertMessage: string | null;
  acuteMedicalAlert: boolean;
  tabs: {
    lifestyle: {
      summary: string;
      bullets: string[];
      washTemp: string;
      humidityTarget: string;
    };
    exfoliation: {
      summary: string;
      recommendedCycle: string;
      avoidMethods: string[];
      safetyReplaced: boolean;
      safetyBadgeText?: string;
    };
    diet: {
      summary: string;
      beneficialFoods: string[];
      limitFoods: string[];
      extraNotes: string[];
    };
    water: {
      dailyTargetMl: number;
      dailyCups: number;
      drinkingMethod: string;
      extraNotes: string[];
    };
    massage: {
      summary: string;
      steps: string[];
      safetyReplaced: boolean;
      safetyBadgeText?: string;
    };
    ingredientsProducts: {
      recommendedIngredients: string[];
      avoidIngredients: string[];
      blacklist: BlacklistEntry[];
      matchedProducts: MatchedProduct[];
      excludedProductCount: number;
    };
    stopProducts: {
      summary: string;
      items: StopProductItem[];
      unknownProductsHint: boolean;
    };
    avoidHabits: {
      summary: string;
      items: AvoidHabitItem[];
    };
  };
}

export interface ReassessmentTriggerResult {
  shouldPrompt: boolean;
  reasons: Array<{
    code: 'season_changed' | 'six_weeks_elapsed' | 'hormonal_lifecycle_changed';
    label: string;
    detail: string;
  }>;
}

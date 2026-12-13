import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import {
  DEFAULT_SCORING_WEIGHTS,
  SEED_INGREDIENTS,
  SEED_PRODUCTS,
  SEED_SKIN_TYPES,
} from '@/domain/constants/seed-data';
import { calculateSkinTypeScores } from '@/domain/scoring/engine';
import type {
  AssessmentAnswers,
  AssessmentRecord,
  ConsultationNoteRecord,
  ImprovementLogRecord,
  IngredientMaster,
  ProductMaster,
  ScoringWeightsRecord,
  SkinTypeMaster,
  UserHormonalProfile,
  UserProductIssueRecord,
  UserProfile,
  UserRoutinePhoto,
} from '@/domain/types';
import { getLocalDataDir } from '@/lib/supabase/config';

export interface LocalUserCredentials {
  passwordHash: string;
}

export interface LocalDbState {
  users: UserProfile[];
  credentials: Record<string, LocalUserCredentials>;
  user_hormonal_profiles: UserHormonalProfile[];
  user_routine_photos: UserRoutinePhoto[];
  skin_types: SkinTypeMaster[];
  ingredients: IngredientMaster[];
  scoring_weights: ScoringWeightsRecord[];
  assessments: AssessmentRecord[];
  products: ProductMaster[];
  user_product_issues: UserProductIssueRecord[];
  improvement_logs: ImprovementLogRecord[];
  consultation_notes: ConsultationNoteRecord[];
}

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(`gyeol-on:${password}`).digest('hex');
}

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function daysAgoDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function createInitialDb(): LocalDbState {
  const defaultPass = hashPassword('demo1234!');

  const uCustomer: UserProfile = {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'customer@hanbang-skin.demo',
    role: 'customer',
    name: '김서연',
    birth_year: 1994,
    gender: 'female',
    constitution_type: '소양인 / 토양체질',
    allergies_json: ['폴렌·미세먼지'],
    created_at: daysAgoIso(50),
  };

  const uPregnant: UserProfile = {
    id: '00000000-0000-4000-8000-000000000002',
    email: 'pregnant@hanbang-skin.demo',
    role: 'customer',
    name: '박지민',
    birth_year: 1992,
    gender: 'female',
    constitution_type: '태양인 / 금양체질',
    allergies_json: ['특정 화장품 성분', '인공향료'],
    created_at: daysAgoIso(20),
  };

  const uPrivateMom: UserProfile = {
    id: '00000000-0000-4000-8000-000000000003',
    email: 'private-mom@hanbang-skin.demo',
    role: 'customer',
    name: '이수진',
    birth_year: 1991,
    gender: 'female',
    constitution_type: '소음인 / 수음체질',
    allergies_json: [],
    created_at: daysAgoIso(12),
  };

  const uMenopause: UserProfile = {
    id: '00000000-0000-4000-8000-000000000004',
    email: 'menopause@hanbang-skin.demo',
    role: 'customer',
    name: '최미경',
    birth_year: 1974,
    gender: 'female',
    constitution_type: '소양인 / 토음체질',
    allergies_json: ['변성알코올'],
    created_at: daysAgoIso(18),
  };

  const uAdmin: UserProfile = {
    id: '00000000-0000-4000-8000-000000000099',
    email: 'admin@hanbang-skin.demo',
    role: 'admin',
    name: '윤지혜 원장',
    birth_year: 1982,
    gender: 'female',
    constitution_type: null,
    allergies_json: [],
    created_at: daysAgoIso(120),
  };

  const hormonalProfiles: UserHormonalProfile[] = [
    {
      user_id: uCustomer.id,
      consent_granted_at: daysAgoIso(48),
      share_with_admin: true,
      pregnancy_status: 'none',
      menopause_status: 'none',
      cycle_phase: 'luteal',
      last_period_start_date: daysAgoDate(22),
      avg_cycle_days: 28,
      updated_at: daysAgoIso(2),
    },
    {
      user_id: uPregnant.id,
      consent_granted_at: daysAgoIso(15),
      share_with_admin: true,
      pregnancy_status: 'trimester_2',
      menopause_status: 'none',
      cycle_phase: 'none',
      last_period_start_date: null,
      avg_cycle_days: 28,
      updated_at: daysAgoIso(5),
    },
    {
      user_id: uPrivateMom.id,
      consent_granted_at: daysAgoIso(10),
      share_with_admin: false,
      pregnancy_status: 'postpartum_lactating',
      menopause_status: 'none',
      cycle_phase: 'irregular',
      last_period_start_date: null,
      avg_cycle_days: 30,
      updated_at: daysAgoIso(3),
    },
    {
      user_id: uMenopause.id,
      consent_granted_at: daysAgoIso(14),
      share_with_admin: true,
      pregnancy_status: 'none',
      menopause_status: 'in_progress',
      cycle_phase: 'irregular',
      last_period_start_date: null,
      avg_cycle_days: null,
      updated_at: daysAgoIso(4),
    },
  ];

  // Assessments
  const a1Answers: AssessmentAnswers = {
    ageGroup: '30s',
    gender: 'female',
    season: 'autumn',
    selfPerceivedType: 'dehydrated_oily',
    indoorEnvironments: ['high_rise', 'dry_no_humidifier'],
    hormonalConsent: true,
    shareWithAdmin: true,
    pregnancyStatus: 'none',
    menopauseStatus: 'none',
    cyclePhase: 'luteal',
    lastPeriodStartDate: daysAgoDate(22),
    avgCycleDays: 28,
    sasang: 'soyang',
    eightConstitution: 'toyang',
    concerns: ['inner_dryness', 'redness_heat', 'stinging_itching'],
    allergies: ['pollen_dust'],
    allergyDetailIngredients: [],
    unknownProducts: false,
    cleanserType: 'gel',
    skincareSteps: ['토너', '세럼', '크림'],
    preferredTextures: ['수분 젤', '워터 에센스'],
    productIssues: [
      {
        category: '토너',
        symptoms: ['붉어짐', '따가움'],
        productName: '멘톨 쿨링 토너',
        suspectedIngredients: ['멘톨'],
      },
    ],
    acuteMedicalWarning: false,
    waterIntake: '500_1000',
    sleepHours: 6,
    bedtime: 'late_night',
    dietPatterns: ['spicy_stimulating', 'caffeine_high'],
    washTemp: 'hot',
    exfoliationMethod: 'chemical_acid',
    exfoliationFreq: 'weekly_1',
    bowelPattern: 'constipation_under_2_week',
    sittingHours: 'over_8',
  };
  const a1Computed = calculateSkinTypeScores(a1Answers, DEFAULT_SCORING_WEIGHTS);

  const a2Answers: AssessmentAnswers = {
    ageGroup: '30s',
    gender: 'female',
    season: 'winter',
    selfPerceivedType: 'sensitive',
    indoorEnvironments: ['dry_no_humidifier', 'hvac_exposure'],
    hormonalConsent: true,
    shareWithAdmin: true,
    pregnancyStatus: 'trimester_2',
    menopauseStatus: 'none',
    cyclePhase: 'none',
    lastPeriodStartDate: null,
    avgCycleDays: 28,
    sasang: 'taeyang',
    eightConstitution: 'geumyang',
    concerns: ['stinging_itching', 'redness_heat', 'inner_dryness'],
    allergies: ['cosmetic_ingredient'],
    allergyDetailIngredients: ['인공향료'],
    unknownProducts: true,
    waterIntake: '1000_1500',
    sleepHours: 7,
    bedtime: 'before_midnight',
    dietPatterns: ['balanced'],
    washTemp: 'lukewarm',
    exfoliationMethod: 'none',
    exfoliationFreq: 'never',
    bowelPattern: 'every_2_3_days_hard',
    sittingHours: '6_to_8',
  };
  const a2Computed = calculateSkinTypeScores(a2Answers, DEFAULT_SCORING_WEIGHTS);

  const a3Answers: AssessmentAnswers = {
    ageGroup: '30s',
    gender: 'female',
    season: 'winter',
    selfPerceivedType: 'dry',
    indoorEnvironments: ['dry_no_humidifier'],
    hormonalConsent: true,
    shareWithAdmin: false,
    pregnancyStatus: 'postpartum_lactating',
    menopauseStatus: 'none',
    cyclePhase: 'irregular',
    sasang: 'soeum',
    eightConstitution: 'suum',
    concerns: ['inner_dryness', 'dullness_puffiness', 'elasticity_wrinkles'],
    allergies: ['none'],
    unknownProducts: true,
    waterIntake: '1000_1500',
    sleepHours: 5.5,
    bedtime: 'late_night',
    dietPatterns: ['balanced'],
    washTemp: 'lukewarm',
    exfoliationMethod: 'none',
    exfoliationFreq: 'never',
    bowelPattern: 'loose_frequent',
    sittingHours: '4_to_6',
  };
  const a3Computed = calculateSkinTypeScores(a3Answers, DEFAULT_SCORING_WEIGHTS);

  const a4Answers: AssessmentAnswers = {
    ageGroup: '50s',
    gender: 'female',
    season: 'winter',
    selfPerceivedType: 'dry',
    indoorEnvironments: ['high_rise', 'hvac_exposure'],
    hormonalConsent: true,
    shareWithAdmin: true,
    pregnancyStatus: 'none',
    menopauseStatus: 'in_progress',
    cyclePhase: 'irregular',
    sasang: 'soyang',
    eightConstitution: 'toeum',
    concerns: ['redness_heat', 'inner_dryness', 'flakiness_cakey'],
    allergies: ['cosmetic_ingredient'],
    allergyDetailIngredients: ['변성알코올'],
    unknownProducts: true,
    waterIntake: '500_1000',
    sleepHours: 5.5,
    bedtime: 'late_night',
    dietPatterns: ['caffeine_high', 'spicy_stimulating'],
    washTemp: 'hot',
    exfoliationMethod: 'gommage',
    exfoliationFreq: 'weekly_1',
    bowelPattern: 'every_2_3_days_hard',
    sittingHours: '6_to_8',
  };
  const a4Computed = calculateSkinTypeScores(a4Answers, DEFAULT_SCORING_WEIGHTS);

  const assessments: AssessmentRecord[] = [
    {
      id: 'aaaa0000-0000-4000-8000-000000000001',
      user_id: uCustomer.id,
      weight_version: 'v2.0.0',
      season: 'autumn',
      self_perceived_type: a1Answers.selfPerceivedType,
      answers_json: a1Answers,
      hormonal_snapshot_json: {
        consentGranted: true,
        pregnancyStatus: 'none',
        menopauseStatus: 'none',
        cyclePhase: 'luteal',
        lastPeriodStartDate: daysAgoDate(22),
        avgCycleDays: 28,
      },
      computed_scores_json: a1Computed.finalScores,
      result_skin_types_json: a1Computed.selectedTypes,
      created_at: daysAgoIso(46), // Triggers 6-week (42-day) & season reassessment banner!
    },
    {
      id: 'aaaa0000-0000-4000-8000-000000000002',
      user_id: uPregnant.id,
      weight_version: 'v2.0.0',
      season: 'winter',
      self_perceived_type: a2Answers.selfPerceivedType,
      answers_json: a2Answers,
      hormonal_snapshot_json: {
        consentGranted: true,
        pregnancyStatus: 'trimester_2',
        menopauseStatus: 'none',
        cyclePhase: 'none',
      },
      computed_scores_json: a2Computed.finalScores,
      result_skin_types_json: a2Computed.selectedTypes,
      created_at: daysAgoIso(14),
    },
    {
      id: 'aaaa0000-0000-4000-8000-000000000003',
      user_id: uPrivateMom.id,
      weight_version: 'v2.0.0',
      season: 'winter',
      self_perceived_type: a3Answers.selfPerceivedType,
      answers_json: a3Answers,
      hormonal_snapshot_json: {
        consentGranted: true,
        pregnancyStatus: 'postpartum_lactating',
        menopauseStatus: 'none',
        cyclePhase: 'irregular',
      },
      computed_scores_json: a3Computed.finalScores,
      result_skin_types_json: a3Computed.selectedTypes,
      created_at: daysAgoIso(9),
    },
    {
      id: 'aaaa0000-0000-4000-8000-000000000004',
      user_id: uMenopause.id,
      weight_version: 'v2.0.0',
      season: 'winter',
      self_perceived_type: a4Answers.selfPerceivedType,
      answers_json: a4Answers,
      hormonal_snapshot_json: {
        consentGranted: true,
        pregnancyStatus: 'none',
        menopauseStatus: 'in_progress',
        cyclePhase: 'irregular',
      },
      computed_scores_json: a4Computed.finalScores,
      result_skin_types_json: a4Computed.selectedTypes,
      created_at: daysAgoIso(11),
    },
  ];

  // Tracker logs for 김서연 (multi-phase cycle overlay chart) & 최미경 (hot_flash_score)
  const customerLogs: ImprovementLogRecord[] = [
    { id: 'bbbb0000-0000-4000-8000-000000000001', user_id: uCustomer.id, assessment_id: assessments[0].id, log_date: daysAgoDate(20), condition_scores_json: { moisture: 2, redness: 2, breakouts: 3, texture_elasticity: 3 }, hot_flash_score: null, habit_checks_json: { water_goal: true, lukewarm_wash: true, sleep_before_midnight: false }, cycle_phase_tag: 'menstrual', memo: '생리 시작 직후 건조함과 붉은기 약간 있음', photo_path: null },
    { id: 'bbbb0000-0000-4000-8000-000000000002', user_id: uCustomer.id, assessment_id: assessments[0].id, log_date: daysAgoDate(16), condition_scores_json: { moisture: 3, redness: 3, breakouts: 4, texture_elasticity: 3 }, hot_flash_score: null, habit_checks_json: { water_goal: true, lukewarm_wash: true, sleep_before_midnight: true }, cycle_phase_tag: 'follicular', memo: '여포기 진입 후 안색이 안정됨', photo_path: null },
    { id: 'bbbb0000-0000-4000-8000-000000000003', user_id: uCustomer.id, assessment_id: assessments[0].id, log_date: daysAgoDate(12), condition_scores_json: { moisture: 4, redness: 4, breakouts: 4, texture_elasticity: 4 }, hot_flash_score: null, habit_checks_json: { water_goal: true, lukewarm_wash: true, sleep_before_midnight: true, barrier_care: true }, cycle_phase_tag: 'follicular', memo: '수분 1.8L 달성 후 속당김 완화', photo_path: null },
    { id: 'bbbb0000-0000-4000-8000-000000000004', user_id: uCustomer.id, assessment_id: assessments[0].id, log_date: daysAgoDate(8), condition_scores_json: { moisture: 4, redness: 3, breakouts: 3, texture_elasticity: 4 }, hot_flash_score: null, habit_checks_json: { water_goal: true, lukewarm_wash: true, barrier_care: true }, cycle_phase_tag: 'ovulation', memo: '배란기 T존 유분 소폭 증가', photo_path: null },
    { id: 'bbbb0000-0000-4000-8000-000000000005', user_id: uCustomer.id, assessment_id: assessments[0].id, log_date: daysAgoDate(4), condition_scores_json: { moisture: 3, redness: 3, breakouts: 3, texture_elasticity: 3 }, hot_flash_score: null, habit_checks_json: { water_goal: true, lukewarm_wash: true, avoid_triggers: true }, cycle_phase_tag: 'luteal', memo: '황체기 턱 주변 좁쌀 주의 관리 중', photo_path: null },
    { id: 'bbbb0000-0000-4000-8000-000000000006', user_id: uCustomer.id, assessment_id: assessments[0].id, log_date: daysAgoDate(1), condition_scores_json: { moisture: 4, redness: 4, breakouts: 4, texture_elasticity: 4 }, hot_flash_score: null, habit_checks_json: { water_goal: true, lukewarm_wash: true, sleep_before_midnight: true, barrier_care: true }, cycle_phase_tag: 'luteal', memo: '어성초 토너 + 판테놀 세럼으로 진정 유지', photo_path: null },
    { id: 'bbbb0000-0000-4000-8000-000000000007', user_id: uMenopause.id, assessment_id: assessments[3].id, log_date: daysAgoDate(5), condition_scores_json: { moisture: 2, redness: 2, breakouts: 4, texture_elasticity: 3 }, hot_flash_score: 4, habit_checks_json: { water_goal: true, lukewarm_wash: true }, cycle_phase_tag: 'irregular', memo: '오후 안면 상열감이 올라와 미스트 수분 보충', photo_path: null },
    { id: 'bbbb0000-0000-4000-8000-000000000008', user_id: uMenopause.id, assessment_id: assessments[3].id, log_date: daysAgoDate(2), condition_scores_json: { moisture: 3, redness: 3, breakouts: 4, texture_elasticity: 3 }, hot_flash_score: 2, habit_checks_json: { water_goal: true, lukewarm_wash: true, avoid_triggers: true }, cycle_phase_tag: 'irregular', memo: '카페인 줄이고 미온수 세안 후 열감 완화됨', photo_path: null },
  ];

  const consultations: ConsultationNoteRecord[] = [
    {
      id: 'cccc0000-0000-4000-8000-000000000001',
      customer_id: uCustomer.id,
      admin_id: uAdmin.id,
      visit_date: daysAgoDate(10),
      treatment_summary: '상열 진정 수분 벨벳 관리 + 흉쇄유돌근 림프 드레니쥐 40분',
      custom_advice:
        '황체기 구간에는 각질 케어를 쉬시고, 마데카 판테놀 세럼을 2회 레이어링해 속건조를 먼저 잡아주세요. 계절 전환 및 6주 경과 시점이 다가오니 다음 내방 전 재진단을 권장드립니다.',
      created_at: daysAgoIso(10),
    },
    {
      id: 'cccc0000-0000-4000-8000-000000000002',
      customer_id: uPregnant.id,
      admin_id: uAdmin.id,
      visit_date: daysAgoDate(5),
      treatment_summary: '[임신 중기 안전 케어] 무향료 세라마이드 수분 진정 팩 + 승모근·목 측면 이완',
      custom_advice:
        '임신 중 안전 기준에 맞춰 모든 산성 필링과 아로마 오일을 배제했습니다. 댁에서도 레티놀·살리실산이 적힌 제품은 피하시고 무기자차 선크림만 가볍게 발라주세요.',
      created_at: daysAgoIso(5),
    },
  ];

  const productIssues: UserProductIssueRecord[] = [
    {
      id: 'dddd0000-0000-4000-8000-000000000001',
      user_id: uCustomer.id,
      product_name: '멘톨 쿨링 토너',
      category: '토너',
      suspected_ingredients_json: ['멘톨'],
      symptoms_json: ['붉어짐', '따가움'],
      created_at: daysAgoIso(46),
    },
  ];

  return {
    users: [uCustomer, uPregnant, uPrivateMom, uMenopause, uAdmin],
    credentials: {
      [uCustomer.email]: { passwordHash: defaultPass },
      [uPregnant.email]: { passwordHash: defaultPass },
      [uPrivateMom.email]: { passwordHash: defaultPass },
      [uMenopause.email]: { passwordHash: defaultPass },
      [uAdmin.email]: { passwordHash: defaultPass },
    },
    user_hormonal_profiles: hormonalProfiles,
    user_routine_photos: [],
    skin_types: structuredClone(SEED_SKIN_TYPES),
    ingredients: structuredClone(SEED_INGREDIENTS),
    scoring_weights: [
      {
        id: '33333333-3333-4333-8333-000000000001',
        version: 'v2.0.0',
        weights_json: structuredClone(DEFAULT_SCORING_WEIGHTS),
        is_active: true,
        updated_by: uAdmin.id,
        updated_at: daysAgoIso(60),
      },
    ],
    assessments,
    products: structuredClone(SEED_PRODUCTS),
    user_product_issues: productIssues,
    improvement_logs: customerLogs,
    consultation_notes: consultations,
  };
}

let writeQueue: Promise<unknown> = Promise.resolve();

function getDbFilePath(): string {
  return path.join(getLocalDataDir(), 'db.json');
}

export async function readLocalDb(): Promise<LocalDbState> {
  const dbPath = getDbFilePath();
  try {
    const raw = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(raw) as LocalDbState;
  } catch {
    await fs.mkdir(path.dirname(dbPath), { recursive: true });
    const initial = createInitialDb();
    await fs.writeFile(dbPath, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

export async function mutateLocalDb<T>(
  mutator: (db: LocalDbState) => Promise<T> | T
): Promise<T> {
  const run = writeQueue.then(async () => {
    const db = await readLocalDb();
    const result = await mutator(db);
    const dbPath = getDbFilePath();
    await fs.mkdir(path.dirname(dbPath), { recursive: true });
    const tmpPath = `${dbPath}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
    await fs.rename(tmpPath, dbPath);
    return result;
  });

  writeQueue = run.catch(() => undefined);
  return run;
}

export async function resetLocalDbForTests(): Promise<void> {
  const dbPath = getDbFilePath();
  await fs.mkdir(path.dirname(dbPath), { recursive: true });
  const initial = createInitialDb();
  await fs.writeFile(dbPath, JSON.stringify(initial, null, 2), 'utf-8');
}

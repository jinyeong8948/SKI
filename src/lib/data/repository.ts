import crypto from 'crypto';
import {
  DEFAULT_SCORING_WEIGHTS,
  SEED_INGREDIENTS,
  SEED_PRODUCTS,
  SEED_SKIN_TYPES,
} from '@/domain/constants/seed-data';
import { calculateSkinTypeScores } from '@/domain/scoring/engine';
import {
  detectAcuteMedicalSigns,
  estimateCyclePhase,
  getAdminSafetyBadges,
  type AdminSafetyBadge,
} from '@/domain/scoring/hormonal';
import type {
  AssessmentAnswers,
  AssessmentRecord,
  ConditionScores,
  ConsultationNoteRecord,
  CyclePhase,
  HabitChecks,
  HormonalSnapshot,
  ImprovementLogRecord,
  IngredientMaster,
  MenopauseStatus,
  PregnancySafetyTier,
  PregnancyStatus,
  ProductMaster,
  ScoringWeightsConfig,
  ScoringWeightsRecord,
  SkinTypeCode,
  SkinTypeMaster,
  UserHormonalProfile,
  UserProductIssueRecord,
  UserProfile,
  UserRoutinePhoto,
} from '@/domain/types';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient, createSupabaseServiceClient } from '@/lib/supabase/server';
import { hashPassword, mutateLocalDb, readLocalDb } from '@/lib/data/local-store';
import { getSignedPhotoUrlForActor, removePrivatePhoto } from '@/lib/photos/signed-url';

export interface RoutinePhotoWithUrl extends UserRoutinePhoto {
  signedUrl: string | null;
}

export interface ImprovementLogWithUrl extends ImprovementLogRecord {
  signedUrl: string | null;
}

export interface AdminCustomerSummary {
  user: UserProfile;
  latestAssessment: Pick<
    AssessmentRecord,
    'id' | 'created_at' | 'season' | 'result_skin_types_json'
  > | null;
  safetyBadges: AdminSafetyBadge[];
  hormonalShared: boolean;
  lastVisitDate: string | null;
}

export interface AdminCustomerDetail {
  user: UserProfile;
  hormonalProfile: UserHormonalProfile | null;
  safetyBadges: AdminSafetyBadge[];
  assessments: AssessmentRecord[];
  productIssues: UserProductIssueRecord[];
  improvementLogs: ImprovementLogWithUrl[];
  consultationNotes: ConsultationNoteRecord[];
}

function sanitizeAnswersForHiddenHormonal(answers: AssessmentAnswers): AssessmentAnswers {
  return {
    ...answers,
    hormonalConsent: false,
    shareWithAdmin: false,
    pregnancyStatus: 'declined',
    menopauseStatus: 'declined',
    cyclePhase: 'none',
    lastPeriodStartDate: null,
    avgCycleDays: null,
  };
}

export async function authenticateLocalUser(
  email: string,
  password: string
): Promise<UserProfile | null> {
  const db = await readLocalDb();
  const normalized = email.trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) return null;
  const creds = db.credentials[user.email];
  if (!creds || creds.passwordHash !== hashPassword(password)) {
    return null;
  }
  return user;
}

export async function createLocalCustomerUser(params: {
  email: string;
  password: string;
  name: string;
  gender?: UserProfile['gender'];
  birthYear?: number | null;
}): Promise<UserProfile> {
  return mutateLocalDb((db) => {
    const normalized = params.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('이미 가입된 이메일 주소입니다.');
    }
    const user: UserProfile = {
      id: crypto.randomUUID(),
      email: normalized,
      role: 'customer',
      name: params.name.trim(),
      birth_year: params.birthYear ?? null,
      gender: params.gender ?? 'female',
      constitution_type: null,
      allergies_json: [],
      created_at: new Date().toISOString(),
    };
    db.users.push(user);
    db.credentials[normalized] = { passwordHash: hashPassword(params.password) };
    return user;
  });
}

export async function getMasterCatalog(): Promise<{
  skinTypes: SkinTypeMaster[];
  ingredients: IngredientMaster[];
  products: ProductMaster[];
  activeWeights: ScoringWeightsRecord;
}> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const [{ data: skinTypes }, { data: ingredients }, { data: products }, { data: weights }] =
      await Promise.all([
        supabase.from('skin_types').select('*').order('code'),
        supabase.from('ingredients').select('*').order('name_ko'),
        supabase.from('products').select('*').order('name'),
        supabase.from('scoring_weights').select('*').eq('is_active', true).limit(1),
      ]);

    return {
      skinTypes: (skinTypes as SkinTypeMaster[] | null) ?? SEED_SKIN_TYPES,
      ingredients: (ingredients as IngredientMaster[] | null) ?? SEED_INGREDIENTS,
      products: (products as ProductMaster[] | null) ?? SEED_PRODUCTS,
      activeWeights:
        (weights?.[0] as ScoringWeightsRecord | undefined) ?? {
          id: 'default',
          version: 'v2.0.0',
          weights_json: DEFAULT_SCORING_WEIGHTS,
          is_active: true,
          updated_by: null,
          updated_at: new Date().toISOString(),
        },
    };
  }

  const db = await readLocalDb();
  const active =
    db.scoring_weights.find((w) => w.is_active) ?? db.scoring_weights[0];
  return {
    skinTypes: db.skin_types,
    ingredients: db.ingredients,
    products: db.products,
    activeWeights: active,
  };
}

export async function getUserHormonalProfile(
  actor: UserProfile,
  targetUserId?: string
): Promise<UserHormonalProfile | null> {
  const uid = targetUserId ?? actor.id;
  if (uid !== actor.id && actor.role !== 'admin') {
    throw new Error('Forbidden');
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from('user_hormonal_profiles')
      .select('*')
      .eq('user_id', uid);
    if (uid !== actor.id) {
      query = query.eq('share_with_admin', true);
    }
    const { data } = await query.maybeSingle();
    return (data as UserHormonalProfile | null) ?? null;
  }

  const db = await readLocalDb();
  const row = db.user_hormonal_profiles.find((h) => h.user_id === uid) ?? null;
  if (!row) return null;
  if (uid !== actor.id && !row.share_with_admin) {
    return null;
  }
  return row;
}

export async function upsertMyHormonalProfile(
  actor: UserProfile,
  input: {
    consentGranted?: boolean;
    shareWithAdmin: boolean;
    pregnancyStatus: PregnancyStatus;
    menopauseStatus: MenopauseStatus;
    cyclePhase: CyclePhase;
    lastPeriodStartDate?: string | null;
    avgCycleDays?: number | null;
  }
): Promise<UserHormonalProfile> {
  const now = new Date().toISOString();
  const effectiveCycle =
    input.cyclePhase !== 'none'
      ? input.cyclePhase
      : estimateCyclePhase(input.lastPeriodStartDate, input.avgCycleDays ?? 28);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: existing } = await supabase
      .from('user_hormonal_profiles')
      .select('consent_granted_at')
      .eq('user_id', actor.id)
      .maybeSingle();

    const row = {
      user_id: actor.id,
      consent_granted_at:
        existing?.consent_granted_at ?? (input.consentGranted === false ? null : now),
      share_with_admin: input.shareWithAdmin,
      pregnancy_status: input.pregnancyStatus,
      menopause_status: input.menopauseStatus,
      cycle_phase: effectiveCycle,
      last_period_start_date: input.lastPeriodStartDate || null,
      avg_cycle_days: input.avgCycleDays ?? 28,
      updated_at: now,
    };

    const { data, error } = await supabase
      .from('user_hormonal_profiles')
      .upsert(row)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as UserHormonalProfile;
  }

  return mutateLocalDb((db) => {
    const idx = db.user_hormonal_profiles.findIndex((p) => p.user_id === actor.id);
    const prev = idx >= 0 ? db.user_hormonal_profiles[idx] : null;
    const next: UserHormonalProfile = {
      user_id: actor.id,
      consent_granted_at:
        prev?.consent_granted_at ?? (input.consentGranted === false ? null : now),
      share_with_admin: input.shareWithAdmin,
      pregnancy_status: input.pregnancyStatus,
      menopause_status: input.menopauseStatus,
      cycle_phase: effectiveCycle,
      last_period_start_date: input.lastPeriodStartDate || null,
      avg_cycle_days: input.avgCycleDays ?? 28,
      updated_at: now,
    };
    if (idx >= 0) {
      db.user_hormonal_profiles[idx] = next;
    } else {
      db.user_hormonal_profiles.push(next);
    }
    return next;
  });
}

export async function hardDeleteHormonalData(actorId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc('delete_my_hormonal_data');
    if (error) throw new Error(error.message);
    return;
  }

  await mutateLocalDb((db) => {
    db.user_hormonal_profiles = db.user_hormonal_profiles.filter(
      (p) => p.user_id !== actorId
    );
    db.assessments = db.assessments.map((a) => {
      if (a.user_id !== actorId) return a;
      return {
        ...a,
        hormonal_snapshot_json: null,
        answers_json: sanitizeAnswersForHiddenHormonal(a.answers_json),
      };
    });
    db.improvement_logs = db.improvement_logs.map((l) => {
      if (l.user_id !== actorId) return l;
      return {
        ...l,
        cycle_phase_tag: null,
        hot_flash_score: null,
      };
    });
  });
}

export async function createAssessmentForUser(
  actor: UserProfile,
  answers: AssessmentAnswers
): Promise<AssessmentRecord> {
  const { activeWeights } = await getMasterCatalog();
  const scoring = calculateSkinTypeScores(answers, activeWeights.weights_json);
  const now = new Date().toISOString();

  const hormonalAllowed = answers.gender !== 'male' && answers.hormonalConsent;
  const hormonalSnapshot: HormonalSnapshot | null = hormonalAllowed
    ? {
        consentGranted: true,
        pregnancyStatus: answers.pregnancyStatus,
        menopauseStatus: answers.menopauseStatus,
        cyclePhase: scoring.effectiveCyclePhase,
        lastPeriodStartDate: answers.lastPeriodStartDate ?? null,
        avgCycleDays: answers.avgCycleDays ?? 28,
      }
    : null;

  const constitutionLabel =
    answers.sasang !== 'unknown' || answers.eightConstitution !== 'unknown'
      ? [
          answers.sasang !== 'unknown' ? answers.sasang : null,
          answers.eightConstitution !== 'unknown' ? answers.eightConstitution : null,
        ]
          .filter(Boolean)
          .join(' / ')
      : actor.constitution_type;

  const mergedAllergies = Array.from(
    new Set([
      ...answers.allergies.filter((a) => a !== 'none'),
      ...(answers.allergyDetailIngredients ?? []),
    ])
  );

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();

    await supabase
      .from('users')
      .update({
        gender: answers.gender,
        constitution_type: constitutionLabel,
        allergies_json: mergedAllergies,
      })
      .eq('id', actor.id);

    if (hormonalAllowed) {
      await upsertMyHormonalProfile(actor, {
        consentGranted: true,
        shareWithAdmin: answers.shareWithAdmin,
        pregnancyStatus: answers.pregnancyStatus,
        menopauseStatus: answers.menopauseStatus,
        cyclePhase: scoring.effectiveCyclePhase,
        lastPeriodStartDate: answers.lastPeriodStartDate ?? null,
        avgCycleDays: answers.avgCycleDays ?? 28,
      });
    }

    if (!answers.unknownProducts && answers.productIssues && answers.productIssues.length > 0) {
      await supabase.from('user_product_issues').insert(
        answers.productIssues.map((issue) => ({
          user_id: actor.id,
          product_name: issue.productName || `${issue.category} 사용 제품`,
          category: issue.category,
          suspected_ingredients_json: issue.suspectedIngredients,
          symptoms_json: issue.symptoms,
        }))
      );
    }

    const { data, error } = await supabase
      .from('assessments')
      .insert({
        user_id: actor.id,
        weight_version: activeWeights.version,
        season: answers.season,
        self_perceived_type: answers.selfPerceivedType,
        answers_json: {
          ...answers,
          acuteMedicalWarning: detectAcuteMedicalSigns(answers),
        },
        hormonal_snapshot_json: hormonalSnapshot,
        computed_scores_json: scoring.finalScores,
        result_skin_types_json: scoring.selectedTypes,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as AssessmentRecord;
  }

  return mutateLocalDb((db) => {
    const userIdx = db.users.findIndex((u) => u.id === actor.id);
    if (userIdx >= 0) {
      db.users[userIdx] = {
        ...db.users[userIdx],
        gender: answers.gender,
        constitution_type: constitutionLabel,
        allergies_json: mergedAllergies,
      };
    }

    if (hormonalAllowed) {
      const hIdx = db.user_hormonal_profiles.findIndex((h) => h.user_id === actor.id);
      const nextHormone: UserHormonalProfile = {
        user_id: actor.id,
        consent_granted_at:
          (hIdx >= 0 ? db.user_hormonal_profiles[hIdx].consent_granted_at : null) ?? now,
        share_with_admin: answers.shareWithAdmin,
        pregnancy_status: answers.pregnancyStatus,
        menopause_status: answers.menopauseStatus,
        cycle_phase: scoring.effectiveCyclePhase,
        last_period_start_date: answers.lastPeriodStartDate ?? null,
        avg_cycle_days: answers.avgCycleDays ?? 28,
        updated_at: now,
      };
      if (hIdx >= 0) {
        db.user_hormonal_profiles[hIdx] = nextHormone;
      } else {
        db.user_hormonal_profiles.push(nextHormone);
      }
    }

    if (!answers.unknownProducts && answers.productIssues && answers.productIssues.length > 0) {
      for (const issue of answers.productIssues) {
        db.user_product_issues.unshift({
          id: crypto.randomUUID(),
          user_id: actor.id,
          product_name: issue.productName || `${issue.category} 사용 제품`,
          category: issue.category,
          suspected_ingredients_json: issue.suspectedIngredients,
          symptoms_json: issue.symptoms,
          created_at: now,
        });
      }
    }

    const created: AssessmentRecord = {
      id: crypto.randomUUID(),
      user_id: actor.id,
      weight_version: activeWeights.version,
      season: answers.season,
      self_perceived_type: answers.selfPerceivedType,
      answers_json: {
        ...answers,
        acuteMedicalWarning: detectAcuteMedicalSigns(answers),
      },
      hormonal_snapshot_json: hormonalSnapshot,
      computed_scores_json: scoring.finalScores,
      result_skin_types_json: scoring.selectedTypes,
      created_at: now,
    };
    db.assessments.unshift(created);
    return created;
  });
}

export async function getUserAssessments(
  actor: UserProfile,
  targetUserId?: string
): Promise<AssessmentRecord[]> {
  const uid = targetUserId ?? actor.id;
  if (uid !== actor.id && actor.role !== 'admin') {
    throw new Error('Forbidden');
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from('assessments')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false });
    return (data as AssessmentRecord[] | null) ?? [];
  }

  const db = await readLocalDb();
  return db.assessments
    .filter((a) => a.user_id === uid)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getAssessmentById(
  actor: UserProfile,
  assessmentId: string
): Promise<AssessmentRecord | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from('assessments')
      .select('*')
      .eq('id', assessmentId)
      .maybeSingle();
    const rec = (data as AssessmentRecord | null) ?? null;
    if (!rec) return null;
    if (rec.user_id !== actor.id && actor.role !== 'admin') return null;
    return rec;
  }

  const db = await readLocalDb();
  const rec = db.assessments.find((a) => a.id === assessmentId) ?? null;
  if (!rec) return null;
  if (rec.user_id !== actor.id && actor.role !== 'admin') return null;
  return rec;
}

export async function getUserProductIssues(
  actor: UserProfile,
  targetUserId?: string
): Promise<UserProductIssueRecord[]> {
  const uid = targetUserId ?? actor.id;
  if (uid !== actor.id && actor.role !== 'admin') {
    throw new Error('Forbidden');
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from('user_product_issues')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false });
    return (data as UserProductIssueRecord[] | null) ?? [];
  }

  const db = await readLocalDb();
  return db.user_product_issues.filter((i) => i.user_id === uid);
}

// Customer-only Routine Photos (Admin CANNOT read other users' routine photos)
export async function getRoutinePhotosForCustomer(
  actor: UserProfile
): Promise<RoutinePhotoWithUrl[]> {
  let rows: UserRoutinePhoto[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from('user_routine_photos')
      .select('*')
      .eq('user_id', actor.id)
      .order('created_at', { ascending: false });
    rows = (data as UserRoutinePhoto[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    rows = db.user_routine_photos
      .filter((p) => p.user_id === actor.id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  return Promise.all(
    rows.map(async (row) => ({
      ...row,
      signedUrl: await getSignedPhotoUrlForActor({
        storagePath: row.photo_path,
        actorId: actor.id,
        actorRole: actor.role,
      }),
    }))
  );
}

export async function createRoutinePhoto(params: {
  actor: UserProfile;
  assessmentId?: string | null;
  category: string;
  photoPath: string;
  memo: string;
}): Promise<RoutinePhotoWithUrl> {
  const now = new Date().toISOString();
  let created: UserRoutinePhoto;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('user_routine_photos')
      .insert({
        user_id: params.actor.id,
        assessment_id: params.assessmentId || null,
        category: params.category,
        photo_path: params.photoPath,
        memo: params.memo,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    created = data as UserRoutinePhoto;
  } else {
    created = await mutateLocalDb((db) => {
      const row: UserRoutinePhoto = {
        id: crypto.randomUUID(),
        user_id: params.actor.id,
        assessment_id: params.assessmentId || null,
        category: params.category,
        photo_path: params.photoPath,
        memo: params.memo,
        created_at: now,
      };
      db.user_routine_photos.unshift(row);
      return row;
    });
  }

  return {
    ...created,
    signedUrl: await getSignedPhotoUrlForActor({
      storagePath: created.photo_path,
      actorId: params.actor.id,
      actorRole: params.actor.role,
    }),
  };
}

export async function deleteRoutinePhoto(actor: UserProfile, photoId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: existing } = await supabase
      .from('user_routine_photos')
      .select('*')
      .eq('id', photoId)
      .eq('user_id', actor.id)
      .maybeSingle();
    if (!existing) throw new Error('Not found');
    await supabase
      .from('user_routine_photos')
      .delete()
      .eq('id', photoId)
      .eq('user_id', actor.id);
    await removePrivatePhoto(existing.photo_path);
    return;
  }

  let deletedPath: string | null = null;
  await mutateLocalDb((db) => {
    const target = db.user_routine_photos.find((p) => p.id === photoId);
    if (!target) throw new Error('Not found');
    if (target.user_id !== actor.id) throw new Error('Forbidden');
    deletedPath = target.photo_path;
    db.user_routine_photos = db.user_routine_photos.filter((p) => p.id !== photoId);
  });
  if (deletedPath) await removePrivatePhoto(deletedPath);
}

// Improvement Logs (Tracker)
export async function getImprovementLogs(
  actor: UserProfile,
  targetUserId?: string
): Promise<ImprovementLogWithUrl[]> {
  const uid = targetUserId ?? actor.id;
  if (uid !== actor.id && actor.role !== 'admin') {
    throw new Error('Forbidden');
  }

  let rows: ImprovementLogRecord[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from('improvement_logs')
      .select('*')
      .eq('user_id', uid)
      .order('log_date', { ascending: true });
    rows = (data as ImprovementLogRecord[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    rows = db.improvement_logs
      .filter((l) => l.user_id === uid)
      .sort((a, b) => a.log_date.localeCompare(b.log_date));
  }

  return Promise.all(
    rows.map(async (row) => ({
      ...row,
      signedUrl: row.photo_path
        ? await getSignedPhotoUrlForActor({
            storagePath: row.photo_path,
            actorId: actor.id,
            actorRole: actor.role,
          })
        : null,
    }))
  );
}

export async function createImprovementLog(params: {
  actor: UserProfile;
  assessmentId: string;
  logDate: string;
  conditionScores: ConditionScores;
  hotFlashScore: number | null;
  habitChecks: HabitChecks;
  cyclePhaseTag: CyclePhase | null;
  memo: string;
  photoPath: string | null;
}): Promise<ImprovementLogWithUrl> {
  let created: ImprovementLogRecord;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('improvement_logs')
      .insert({
        user_id: params.actor.id,
        assessment_id: params.assessmentId,
        log_date: params.logDate,
        condition_scores_json: params.conditionScores,
        hot_flash_score: params.hotFlashScore,
        habit_checks_json: params.habitChecks,
        cycle_phase_tag: params.cyclePhaseTag,
        memo: params.memo,
        photo_path: params.photoPath,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    created = data as ImprovementLogRecord;
  } else {
    created = await mutateLocalDb((db) => {
      const row: ImprovementLogRecord = {
        id: crypto.randomUUID(),
        user_id: params.actor.id,
        assessment_id: params.assessmentId,
        log_date: params.logDate,
        condition_scores_json: params.conditionScores,
        hot_flash_score: params.hotFlashScore,
        habit_checks_json: params.habitChecks,
        cycle_phase_tag: params.cyclePhaseTag,
        memo: params.memo,
        photo_path: params.photoPath,
      };
      db.improvement_logs.push(row);
      return row;
    });
  }

  return {
    ...created,
    signedUrl: created.photo_path
      ? await getSignedPhotoUrlForActor({
          storagePath: created.photo_path,
          actorId: params.actor.id,
          actorRole: params.actor.role,
        })
      : null,
  };
}

export async function getConsultationNotesForCustomer(
  actor: UserProfile,
  targetCustomerId?: string
): Promise<ConsultationNoteRecord[]> {
  const cid = targetCustomerId ?? actor.id;
  if (cid !== actor.id && actor.role !== 'admin') {
    throw new Error('Forbidden');
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from('consultation_notes')
      .select('*')
      .eq('customer_id', cid)
      .order('visit_date', { ascending: false });
    return (data as ConsultationNoteRecord[] | null) ?? [];
  }

  const db = await readLocalDb();
  return db.consultation_notes
    .filter((n) => n.customer_id === cid)
    .sort((a, b) => b.visit_date.localeCompare(a.visit_date));
}

// ==========================================
// ADMIN FUNCTIONS (Strict RLS Parity)
// ==========================================

export async function getCustomerListForAdmin(
  actor: UserProfile
): Promise<AdminCustomerSummary[]> {
  if (actor.role !== 'admin') throw new Error('Forbidden');

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const [{ data: users }, { data: assessments }, { data: hormonal }, { data: notes }] =
      await Promise.all([
        supabase.from('users').select('*').eq('role', 'customer').order('created_at', { ascending: false }),
        supabase.from('assessments').select('id, user_id, created_at, season, result_skin_types_json').order('created_at', { ascending: false }),
        supabase.from('user_hormonal_profiles').select('*').eq('share_with_admin', true),
        supabase.from('consultation_notes').select('customer_id, visit_date').order('visit_date', { ascending: false }),
      ]);

    const userList = (users as UserProfile[] | null) ?? [];
    const assessmentList = (assessments as Array<AssessmentRecord> | null) ?? [];
    const hormonalList = (hormonal as UserHormonalProfile[] | null) ?? [];
    const noteList = (notes as Array<{ customer_id: string; visit_date: string }> | null) ?? [];

    return userList.map((u) => {
      const latest = assessmentList.find((a) => a.user_id === u.id) ?? null;
      const hProfile = hormonalList.find((h) => h.user_id === u.id && h.share_with_admin) ?? null;
      const note = noteList.find((n) => n.customer_id === u.id) ?? null;
      return {
        user: u,
        latestAssessment: latest
          ? {
              id: latest.id,
              created_at: latest.created_at,
              season: latest.season,
              result_skin_types_json: latest.result_skin_types_json,
            }
          : null,
        safetyBadges: getAdminSafetyBadges(hProfile),
        hormonalShared: Boolean(hProfile?.share_with_admin),
        lastVisitDate: note?.visit_date ?? null,
      };
    });
  }

  const db = await readLocalDb();
  const customers = db.users.filter((u) => u.role === 'customer');
  return customers.map((u) => {
    const latest =
      db.assessments
        .filter((a) => a.user_id === u.id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0] ??
      null;

    // RLS enforcement: ONLY expose hormonal profile if share_with_admin === true
    const rawHormone = db.user_hormonal_profiles.find((h) => h.user_id === u.id) ?? null;
    const sharedHormone = rawHormone && rawHormone.share_with_admin ? rawHormone : null;

    const latestNote =
      db.consultation_notes
        .filter((n) => n.customer_id === u.id)
        .sort((a, b) => b.visit_date.localeCompare(a.visit_date))[0] ?? null;

    return {
      user: u,
      latestAssessment: latest
        ? {
            id: latest.id,
            created_at: latest.created_at,
            season: latest.season,
            result_skin_types_json: latest.result_skin_types_json,
          }
        : null,
      safetyBadges: getAdminSafetyBadges(sharedHormone),
      hormonalShared: Boolean(sharedHormone),
      lastVisitDate: latestNote?.visit_date ?? null,
    };
  });
}

export async function getCustomerDetailForAdmin(
  actor: UserProfile,
  customerId: string
): Promise<AdminCustomerDetail | null> {
  if (actor.role !== 'admin') throw new Error('Forbidden');

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', customerId)
      .maybeSingle();
    if (!user) return null;

    const hormonalProfile = await getUserHormonalProfile(actor, customerId);
    const isShared = Boolean(hormonalProfile?.share_with_admin);

    const [rawAssessments, productIssues, improvementLogs, consultationNotes] =
      await Promise.all([
        getUserAssessments(actor, customerId),
        getUserProductIssues(actor, customerId),
        getImprovementLogs(actor, customerId),
        getConsultationNotesForCustomer(actor, customerId),
      ]);

    const assessments = rawAssessments.map((a) =>
      isShared
        ? a
        : {
            ...a,
            hormonal_snapshot_json: null,
            answers_json: sanitizeAnswersForHiddenHormonal(a.answers_json),
          }
    );

    const sanitizedLogs = improvementLogs.map((l) =>
      isShared ? l : { ...l, cycle_phase_tag: null, hot_flash_score: null }
    );

    return {
      user: user as UserProfile,
      hormonalProfile,
      safetyBadges: getAdminSafetyBadges(hormonalProfile),
      assessments,
      productIssues,
      improvementLogs: sanitizedLogs,
      consultationNotes,
    };
  }

  const db = await readLocalDb();
  const user = db.users.find((u) => u.id === customerId && u.role === 'customer');
  if (!user) return null;

  const rawHormone = db.user_hormonal_profiles.find((h) => h.user_id === customerId) ?? null;
  const sharedHormone = rawHormone && rawHormone.share_with_admin ? rawHormone : null;
  const isShared = Boolean(sharedHormone);

  const assessments = db.assessments
    .filter((a) => a.user_id === customerId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((a) =>
      isShared
        ? a
        : {
            ...a,
            hormonal_snapshot_json: null,
            answers_json: sanitizeAnswersForHiddenHormonal(a.answers_json),
          }
    );

  const productIssues = db.user_product_issues.filter((i) => i.user_id === customerId);
  const rawLogs = db.improvement_logs
    .filter((l) => l.user_id === customerId)
    .sort((a, b) => a.log_date.localeCompare(b.log_date));

  const improvementLogs = await Promise.all(
    rawLogs.map(async (l) => ({
      ...(isShared ? l : { ...l, cycle_phase_tag: null, hot_flash_score: null }),
      signedUrl: l.photo_path
        ? await getSignedPhotoUrlForActor({
            storagePath: l.photo_path,
            actorId: actor.id,
            actorRole: actor.role,
          })
        : null,
    }))
  );

  const consultationNotes = db.consultation_notes
    .filter((n) => n.customer_id === customerId)
    .sort((a, b) => b.visit_date.localeCompare(a.visit_date));

  return {
    user,
    hormonalProfile: sharedHormone,
    safetyBadges: getAdminSafetyBadges(sharedHormone),
    assessments,
    productIssues,
    improvementLogs,
    consultationNotes,
  };
}

export async function createConsultationNote(
  actor: UserProfile,
  input: {
    customerId: string;
    visitDate: string;
    treatmentSummary: string;
    customAdvice: string;
  }
): Promise<ConsultationNoteRecord> {
  if (actor.role !== 'admin') throw new Error('Forbidden');
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('consultation_notes')
      .insert({
        customer_id: input.customerId,
        admin_id: actor.id,
        visit_date: input.visitDate,
        treatment_summary: input.treatmentSummary,
        custom_advice: input.customAdvice,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ConsultationNoteRecord;
  }

  return mutateLocalDb((db) => {
    const row: ConsultationNoteRecord = {
      id: crypto.randomUUID(),
      customer_id: input.customerId,
      admin_id: actor.id,
      visit_date: input.visitDate,
      treatment_summary: input.treatmentSummary,
      custom_advice: input.customAdvice,
      created_at: now,
    };
    db.consultation_notes.unshift(row);
    return row;
  });
}

// Admin Master Data CRUD
export async function upsertProductForAdmin(
  actor: UserProfile,
  input: Omit<ProductMaster, 'id'> & { id?: string }
): Promise<ProductMaster> {
  if (actor.role !== 'admin') throw new Error('Forbidden');

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const payload = {
      ...(input.id ? { id: input.id } : {}),
      name: input.name,
      brand: input.brand,
      category: input.category,
      texture: input.texture,
      ingredients_json: input.ingredients_json,
      target_skin_types_json: input.target_skin_types_json,
      is_shop_available: input.is_shop_available,
      neutral_notes: input.neutral_notes,
    };
    const { data, error } = await supabase
      .from('products')
      .upsert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ProductMaster;
  }

  return mutateLocalDb((db) => {
    const id = input.id || crypto.randomUUID();
    const record: ProductMaster = {
      id,
      name: input.name,
      brand: input.brand,
      category: input.category,
      texture: input.texture,
      ingredients_json: input.ingredients_json,
      target_skin_types_json: input.target_skin_types_json,
      is_shop_available: input.is_shop_available,
      neutral_notes: input.neutral_notes,
    };
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx >= 0) db.products[idx] = record;
    else db.products.unshift(record);
    return record;
  });
}

export async function deleteProductForAdmin(actor: UserProfile, productId: string): Promise<void> {
  if (actor.role !== 'admin') throw new Error('Forbidden');
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from('products').delete().eq('id', productId);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.products = db.products.filter((p) => p.id !== productId);
  });
}

export async function upsertIngredientForAdmin(
  actor: UserProfile,
  input: {
    id?: string;
    name_ko: string;
    inci_name: string;
    aliases_json: string[];
    category: string;
    allergen_group: string | null;
    pregnancy_safety_tier: PregnancySafetyTier;
    safety_reason: string;
  }
): Promise<IngredientMaster> {
  if (actor.role !== 'admin') throw new Error('Forbidden');

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('ingredients')
      .upsert(input)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as IngredientMaster;
  }

  return mutateLocalDb((db) => {
    const id = input.id || crypto.randomUUID();
    const record: IngredientMaster = { ...input, id };
    const idx = db.ingredients.findIndex((i) => i.id === id);
    if (idx >= 0) db.ingredients[idx] = record;
    else db.ingredients.unshift(record);
    return record;
  });
}

export async function deleteIngredientForAdmin(
  actor: UserProfile,
  ingredientId: string
): Promise<void> {
  if (actor.role !== 'admin') throw new Error('Forbidden');
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from('ingredients').delete().eq('id', ingredientId);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.ingredients = db.ingredients.filter((i) => i.id !== ingredientId);
  });
}

export async function updateSkinTypeGuideForAdmin(
  actor: UserProfile,
  code: SkinTypeCode,
  updates: Partial<Omit<SkinTypeMaster, 'code'>>
): Promise<SkinTypeMaster> {
  if (actor.role !== 'admin') throw new Error('Forbidden');

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('skin_types')
      .update(updates)
      .eq('code', code)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SkinTypeMaster;
  }

  return mutateLocalDb((db) => {
    const idx = db.skin_types.findIndex((s) => s.code === code);
    if (idx < 0) throw new Error('Not found');
    db.skin_types[idx] = { ...db.skin_types[idx], ...updates };
    return db.skin_types[idx];
  });
}

export async function updateScoringWeightsForAdmin(
  actor: UserProfile,
  weights: ScoringWeightsConfig,
  versionLabel?: string
): Promise<ScoringWeightsRecord> {
  if (actor.role !== 'admin') throw new Error('Forbidden');
  const now = new Date().toISOString();
  const nextVersion = versionLabel?.trim() || `v2.${Date.now().toString().slice(-4)}`;

  if (isSupabaseConfigured()) {
    const service = createSupabaseServiceClient();
    await service.from('scoring_weights').update({ is_active: false }).eq('is_active', true);
    const { data, error } = await service
      .from('scoring_weights')
      .insert({
        version: nextVersion,
        weights_json: weights,
        is_active: true,
        updated_by: actor.id,
        updated_at: now,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ScoringWeightsRecord;
  }

  return mutateLocalDb((db) => {
    db.scoring_weights = db.scoring_weights.map((w) => ({ ...w, is_active: false }));
    const created: ScoringWeightsRecord = {
      id: crypto.randomUUID(),
      version: nextVersion,
      weights_json: weights,
      is_active: true,
      updated_by: actor.id,
      updated_at: now,
    };
    db.scoring_weights.unshift(created);
    return created;
  });
}

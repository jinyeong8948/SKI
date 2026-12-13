-- 한의학 체질 기반 맞춤형 피부관리 및 생활습관 가이드 웹앱 (PRD v2)
-- 11개 테이블 스키마 + Row Level Security (RLS) + Private Storage 정책

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. users (auth.users 연동 프로필)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  name TEXT NOT NULL,
  birth_year INTEGER,
  gender TEXT NOT NULL DEFAULT 'female' CHECK (gender IN ('female', 'male', 'other')),
  constitution_type TEXT,
  allergies_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. user_hormonal_profiles (민감 호르몬·생애주기 격리 테이블)
CREATE TABLE IF NOT EXISTS public.user_hormonal_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  consent_granted_at TIMESTAMPTZ,
  share_with_admin BOOLEAN NOT NULL DEFAULT FALSE,
  pregnancy_status TEXT NOT NULL DEFAULT 'none' CHECK (
    pregnancy_status IN (
      'none',
      'preparing',
      'trimester_1',
      'trimester_2',
      'trimester_3',
      'postpartum_lactating',
      'declined'
    )
  ),
  menopause_status TEXT NOT NULL DEFAULT 'none' CHECK (
    menopause_status IN ('none', 'early', 'in_progress', 'post_stable', 'declined')
  ),
  cycle_phase TEXT NOT NULL DEFAULT 'none' CHECK (
    cycle_phase IN ('menstrual', 'follicular', 'ovulation', 'luteal', 'irregular', 'none')
  ),
  last_period_start_date DATE,
  avg_cycle_days INTEGER DEFAULT 28 CHECK (avg_cycle_days IS NULL OR (avg_cycle_days >= 18 AND avg_cycle_days <= 60)),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. skin_types (8대 피부 타입 마스터 & 8대 솔루션)
CREATE TABLE IF NOT EXISTS public.skin_types (
  code TEXT PRIMARY KEY CHECK (code IN ('T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8')),
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  constitution_affinity TEXT NOT NULL,
  lifestyle_guide TEXT NOT NULL,
  exfoliation_guide TEXT NOT NULL,
  diet_guide TEXT NOT NULL,
  water_guide TEXT NOT NULL,
  massage_guide TEXT NOT NULL,
  pregnancy_safe_massage_guide TEXT NOT NULL,
  pregnancy_safe_exfoliation_guide TEXT NOT NULL,
  stop_products_guide TEXT NOT NULL,
  avoid_habits_guide TEXT NOT NULL,
  recommended_ingredients JSONB NOT NULL DEFAULT '[]'::jsonb,
  avoid_ingredients JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 4. ingredients (중립 성분 정규화 마스터 & 임신/수유 안전 등급)
CREATE TABLE IF NOT EXISTS public.ingredients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ko TEXT NOT NULL,
  inci_name TEXT NOT NULL,
  aliases_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  category TEXT NOT NULL,
  allergen_group TEXT,
  pregnancy_safety_tier TEXT NOT NULL DEFAULT 'safe' CHECK (
    pregnancy_safety_tier IN ('safe', 'caution', 'contraindicated')
  ),
  safety_reason TEXT NOT NULL DEFAULT ''
);

-- 5. scoring_weights (판별 엔진 가중치 및 버전 관리)
CREATE TABLE IF NOT EXISTS public.scoring_weights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version TEXT NOT NULL UNIQUE,
  weights_json JSONB NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. assessments (진단 설문 원본, 호르몬 스냅샷, 정규화 점수, 도출 타입)
CREATE TABLE IF NOT EXISTS public.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  weight_version TEXT NOT NULL,
  season TEXT NOT NULL CHECK (season IN ('spring', 'summer', 'autumn', 'winter')),
  self_perceived_type TEXT NOT NULL,
  answers_json JSONB NOT NULL,
  hormonal_snapshot_json JSONB,
  computed_scores_json JSONB NOT NULL,
  result_skin_types_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. user_routine_photos (고객 본인 전용 화장품/전성분 사진 보관함)
CREATE TABLE IF NOT EXISTS public.user_routine_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES public.assessments(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  photo_path TEXT NOT NULL,
  memo TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. products (중립 전성분 제품 DB)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL,
  texture TEXT NOT NULL,
  ingredients_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  target_skin_types_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_shop_available BOOLEAN NOT NULL DEFAULT FALSE,
  neutral_notes TEXT NOT NULL DEFAULT ''
);

-- 9. user_product_issues (개별 고객 부작용/트러블 유발 이력)
CREATE TABLE IF NOT EXISTS public.user_product_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  suspected_ingredients_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  symptoms_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. improvement_logs (피부 개선도 체크인 & 생리주기·상열 기록)
CREATE TABLE IF NOT EXISTS public.improvement_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  condition_scores_json JSONB NOT NULL,
  hot_flash_score INTEGER CHECK (hot_flash_score IS NULL OR (hot_flash_score >= 1 AND hot_flash_score <= 5)),
  habit_checks_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  cycle_phase_tag TEXT CHECK (
    cycle_phase_tag IS NULL OR cycle_phase_tag IN ('menstrual', 'follicular', 'ovulation', 'luteal', 'irregular', 'none')
  ),
  memo TEXT NOT NULL DEFAULT '',
  photo_path TEXT
);

-- 11. consultation_notes (샵 관리자 시술 요약 및 맞춤 홈케어 코멘트)
CREATE TABLE IF NOT EXISTS public.consultation_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  visit_date DATE NOT NULL,
  treatment_summary TEXT NOT NULL,
  custom_advice TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_assessments_user_created ON public.assessments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_improvement_logs_user_date ON public.improvement_logs(user_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_consultation_notes_customer ON public.consultation_notes(customer_id, visit_date DESC);
CREATE INDEX IF NOT EXISTS idx_routine_photos_user ON public.user_routine_photos(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_issues_user ON public.user_product_issues(user_id, created_at DESC);

-- 관리자 판별 헬퍼 (RLS 순환 참조 방지용 SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- RLS 활성화 (11개 전체 테이블)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_hormonal_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_routine_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skin_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scoring_weights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_product_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.improvement_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_notes ENABLE ROW LEVEL SECURITY;

-- RLS 정책: users
CREATE POLICY users_select_own_or_admin ON public.users
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY users_insert_own ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY users_update_own ON public.users
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- RLS 정책: user_hormonal_profiles (share_with_admin = true인 경우에만 관리자 SELECT 허용)
CREATE POLICY hormonal_select_own ON public.user_hormonal_profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY hormonal_select_admin_shared ON public.user_hormonal_profiles
  FOR SELECT USING (public.is_admin() AND share_with_admin = TRUE);
CREATE POLICY hormonal_insert_own ON public.user_hormonal_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY hormonal_update_own ON public.user_hormonal_profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY hormonal_delete_own ON public.user_hormonal_profiles
  FOR DELETE USING (auth.uid() = user_id);

-- RLS 정책: user_routine_photos (고객 본인 전용 - 관리자 조회 권한 미부여)
CREATE POLICY routine_photos_select_own ON public.user_routine_photos
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY routine_photos_insert_own ON public.user_routine_photos
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY routine_photos_delete_own ON public.user_routine_photos
  FOR DELETE USING (auth.uid() = user_id);

-- RLS 정책: assessments
CREATE POLICY assessments_select_own_or_admin ON public.assessments
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY assessments_insert_own ON public.assessments
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY assessments_update_own ON public.assessments
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS 정책: user_product_issues
CREATE POLICY product_issues_select_own_or_admin ON public.user_product_issues
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY product_issues_insert_own ON public.user_product_issues
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY product_issues_update_own ON public.user_product_issues
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY product_issues_delete_own ON public.user_product_issues
  FOR DELETE USING (auth.uid() = user_id);

-- RLS 정책: improvement_logs
CREATE POLICY improvement_logs_select_own_or_admin ON public.improvement_logs
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY improvement_logs_insert_own ON public.improvement_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY improvement_logs_update_own ON public.improvement_logs
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY improvement_logs_delete_own ON public.improvement_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS 정책: consultation_notes
CREATE POLICY consultation_notes_select_own_or_admin ON public.consultation_notes
  FOR SELECT USING (auth.uid() = customer_id OR public.is_admin());
CREATE POLICY consultation_notes_insert_admin ON public.consultation_notes
  FOR INSERT WITH CHECK (public.is_admin() AND auth.uid() = admin_id);
CREATE POLICY consultation_notes_update_admin ON public.consultation_notes
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- RLS 정책: 마스터 테이블 (인증된 사용자 SELECT, 관리자만 CRUD)
CREATE POLICY skin_types_select_auth ON public.skin_types
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY skin_types_admin_write ON public.skin_types
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY ingredients_select_auth ON public.ingredients
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY ingredients_admin_write ON public.ingredients
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY products_select_auth ON public.products
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY products_admin_write ON public.products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY scoring_weights_select_auth ON public.scoring_weights
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY scoring_weights_admin_write ON public.scoring_weights
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Private Storage 버킷 및 접근 통제 정책
INSERT INTO storage.buckets (id, name, public)
VALUES ('private-user-photos', 'private-user-photos', FALSE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY storage_routine_own_select ON storage.objects
  FOR SELECT USING (
    bucket_id = 'private-user-photos'
    AND (storage.foldername(name))[1] = 'routine'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

CREATE POLICY storage_routine_own_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'private-user-photos'
    AND (storage.foldername(name))[1] = 'routine'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

CREATE POLICY storage_routine_own_delete ON storage.objects
  FOR DELETE USING (
    bucket_id = 'private-user-photos'
    AND (storage.foldername(name))[1] = 'routine'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

CREATE POLICY storage_improvement_select ON storage.objects
  FOR SELECT USING (
    bucket_id = 'private-user-photos'
    AND (storage.foldername(name))[1] = 'improvement'
    AND ((storage.foldername(name))[2] = auth.uid()::text OR public.is_admin())
  );

CREATE POLICY storage_improvement_own_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'private-user-photos'
    AND (storage.foldername(name))[1] = 'improvement'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

CREATE POLICY storage_improvement_own_delete ON storage.objects
  FOR DELETE USING (
    bucket_id = 'private-user-photos'
    AND (storage.foldername(name))[1] = 'improvement'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

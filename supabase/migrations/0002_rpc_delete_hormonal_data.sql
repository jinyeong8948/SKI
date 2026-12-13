-- 호르몬 민감정보 원클릭 완전 삭제 RPC (PRD v2 Section 7.2 / 10.2)
-- 실행 시 3개 테이블(user_hormonal_profiles 삭제 + assessments/improvement_logs 익명화)을 원자적으로 처리

CREATE OR REPLACE FUNCTION public.delete_my_hormonal_data()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  DELETE FROM public.user_hormonal_profiles
  WHERE user_id = v_uid;

  UPDATE public.assessments
  SET hormonal_snapshot_json = NULL
  WHERE user_id = v_uid;

  UPDATE public.improvement_logs
  SET cycle_phase_tag = NULL,
      hot_flash_score = NULL
  WHERE user_id = v_uid;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_my_hormonal_data() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_my_hormonal_data() TO authenticated;

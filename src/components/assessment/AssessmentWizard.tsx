'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  CYCLE_LABELS,
  MENOPAUSE_LABELS,
  PREGNANCY_LABELS,
  estimateCyclePhase,
  getSeasonFromDate,
  shouldHideCycleInput,
} from '@/domain/scoring/hormonal';
import type {
  AgeGroup,
  AllergyOption,
  AssessmentAnswers,
  BowelPattern,
  ConstitutionMiniQuiz,
  CyclePhase,
  DietPattern,
  EightConstitution,
  ExfoliationFreq,
  ExfoliationMethod,
  Gender,
  IndoorEnvironmentOption,
  MenopauseStatus,
  PregnancyStatus,
  SasangConstitution,
  Season,
  SelfPerceivedType,
  SittingHours,
  SkinConcern,
  UserHormonalProfile,
  UserProfile,
  WashTemp,
  WaterIntake,
} from '@/domain/types';
import { MedicalDisclaimerBanner } from '@/components/shared/MedicalDisclaimerBanner';

const DRAFT_STORAGE_KEY = 'ski_assessment_draft_v2';

const DEFAULT_MINI_QUIZ: ConstitutionMiniQuiz = {
  temperaturePreference: 'balanced',
  sweatResponse: 'refreshing',
  digestionBloating: 'good_appetite',
  foodTolerance: 'warm_light_good',
  circulationHandsFeet: 'cold_extremities',
  energyPattern: 'steady',
  skinReactionSpeed: 'stable',
};

function createInitialAnswers(
  user: UserProfile,
  hormonal: UserHormonalProfile | null
): AssessmentAnswers {
  return {
    ageGroup: '30s',
    gender: user.gender ?? 'female',
    season: getSeasonFromDate(new Date()),
    selfPerceivedType: 'unknown',
    indoorEnvironments: ['none'],
    hormonalConsent: Boolean(hormonal?.consent_granted_at),
    shareWithAdmin: Boolean(hormonal?.share_with_admin),
    pregnancyStatus: hormonal?.pregnancy_status ?? 'none',
    menopauseStatus: hormonal?.menopause_status ?? 'none',
    cyclePhase: hormonal?.cycle_phase ?? 'none',
    lastPeriodStartDate: hormonal?.last_period_start_date ?? '',
    avgCycleDays: hormonal?.avg_cycle_days ?? 28,
    sasang: 'unknown',
    eightConstitution: 'unknown',
    miniQuiz: DEFAULT_MINI_QUIZ,
    concerns: [],
    allergies: ['none'],
    allergyDetailIngredients: [],
    unknownProducts: false,
    cleanserType: 'gel',
    skincareSteps: ['토너', '세럼', '크림'],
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
  };
}

export function AssessmentWizard({
  user,
  existingHormonal,
}: {
  user: UserProfile;
  existingHormonal: UserHormonalProfile | null;
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<AssessmentAnswers>(() =>
    createInitialAnswers(user, existingHormonal)
  );
  const [medicalAgreed, setMedicalAgreed] = useState(true);
  const [draftRestored, setDraftRestored] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Issue draft fields
  const [issueCategory, setIssueCategory] = useState('토너');
  const [issueSymptoms, setIssueSymptoms] = useState<string[]>([]);
  const [issueProductName, setIssueProductName] = useState('');
  const [issueIngredientsText, setIssueIngredientsText] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as {
            userId?: string;
            step?: number;
            answers?: AssessmentAnswers;
          };
          if (parsed.userId === user.id && parsed.answers) {
            setAnswers(parsed.answers);
            if (parsed.step && parsed.step >= 1 && parsed.step <= 4) {
              setStep(parsed.step);
            }
            setDraftRestored(true);
          }
        }
      } catch {
        // ignore storage error
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user.id]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ userId: user.id, step, answers })
      );
    } catch {
      // ignore storage error
    }
  }, [user.id, step, answers]);

  const resetDraft = () => {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    setAnswers(createInitialAnswers(user, existingHormonal));
    setStep(1);
    setDraftRestored(false);
    setError('');
  };

  const toggleIndoorEnv = (opt: IndoorEnvironmentOption) => {
    setAnswers((prev) => {
      if (opt === 'none') {
        return { ...prev, indoorEnvironments: ['none'] };
      }
      if (opt === 'comfortable_humidity') {
        const next = prev.indoorEnvironments.includes(opt) ? ['none'] : [opt];
        return { ...prev, indoorEnvironments: next as IndoorEnvironmentOption[] };
      }
      const cleaned = prev.indoorEnvironments.filter(
        (v) => v !== 'none' && v !== 'comfortable_humidity'
      );
      const exists = cleaned.includes(opt);
      const next = exists ? cleaned.filter((v) => v !== opt) : [...cleaned, opt];
      return {
        ...prev,
        indoorEnvironments: next.length > 0 ? next : ['none'],
      };
    });
  };

  const toggleConcern = (c: SkinConcern) => {
    setAnswers((prev) => {
      const exists = prev.concerns.includes(c);
      return {
        ...prev,
        concerns: exists
          ? prev.concerns.filter((x) => x !== c)
          : [...prev.concerns, c],
      };
    });
  };

  const toggleAllergy = (a: AllergyOption) => {
    setAnswers((prev) => {
      if (a === 'none') return { ...prev, allergies: ['none'] };
      const cleaned = prev.allergies.filter((x) => x !== 'none');
      const exists = cleaned.includes(a);
      const next = exists ? cleaned.filter((x) => x !== a) : [...cleaned, a];
      return { ...prev, allergies: next.length > 0 ? next : ['none'] };
    });
  };

  const toggleDiet = (d: DietPattern) => {
    setAnswers((prev) => {
      if (d === 'balanced') return { ...prev, dietPatterns: ['balanced'] };
      const cleaned = prev.dietPatterns.filter((x) => x !== 'balanced');
      const exists = cleaned.includes(d);
      const next = exists ? cleaned.filter((x) => x !== d) : [...cleaned, d];
      return { ...prev, dietPatterns: next.length > 0 ? next : ['balanced'] };
    });
  };

  const addProductIssue = () => {
    if (issueSymptoms.length === 0 && !issueIngredientsText.trim() && !issueProductName.trim()) {
      return;
    }
    const suspected = issueIngredientsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setAnswers((prev) => ({
      ...prev,
      productIssues: [
        ...(prev.productIssues ?? []),
        {
          category: issueCategory,
          symptoms: issueSymptoms,
          productName: issueProductName.trim() || undefined,
          suspectedIngredients: suspected,
        },
      ],
    }));
    setIssueSymptoms([]);
    setIssueProductName('');
    setIssueIngredientsText('');
  };

  const hideCycleSection = shouldHideCycleInput(
    answers.pregnancyStatus,
    answers.menopauseStatus
  );
  const autoEstimatedPhase = estimateCyclePhase(
    answers.lastPeriodStartDate,
    answers.avgCycleDays ?? 28
  );
  const showMiniQuiz =
    answers.sasang === 'unknown' && answers.eightConstitution === 'unknown';

  const handleNext = () => {
    setError('');
    if (step === 1 && !medicalAgreed) {
      setError('진단 시작 전 안내 사항 확인에 체크해주세요.');
      return;
    }
    if (step === 3 && answers.concerns.length === 0) {
      setError('현재 피부 고민을 최소 1개 이상 선택해주세요.');
      return;
    }
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    setError('');
    if (answers.concerns.length === 0) {
      setError('Step 3에서 피부 고민을 최소 1개 이상 선택해주세요.');
      setStep(3);
      return;
    }

    setSubmitting(true);
    try {
      const payload: AssessmentAnswers = {
        ...answers,
        lastPeriodStartDate: answers.lastPeriodStartDate || null,
        avgCycleDays: answers.avgCycleDays || 28,
        miniQuiz: showMiniQuiz ? answers.miniQuiz ?? DEFAULT_MINI_QUIZ : undefined,
      };
      const res = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '진단 저장에 실패했습니다.');
        return;
      }
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      router.push(`/report/${data.assessment.id}`);
      router.refresh();
    } catch {
      setError('네트워크 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Progress Header */}
      <div className="hanji-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-[#2F5D50]">
              STEP {step} / 4
            </span>
            <h1 className="font-editorial text-lg font-bold text-[#1F2421]">
              {step === 1 && '기본 정보 · 주거환경 · 호르몬'}
              {step === 2 && '한의학 체질 정보'}
              {step === 3 && '피부 고민 · 제품 · 알러지'}
              {step === 4 && '생활습관 · 배변 · 좌식'}
            </h1>
          </div>
          <button
            type="button"
            onClick={resetDraft}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5DEC9] px-2.5 py-1 text-[11px] text-[#5C645E] hover:bg-[#FAF7F2]"
          >
            <RotateCcw className="w-3 h-3" />
            초기화
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                if (n < step || (step !== 3 && n <= 4)) setStep(n);
              }}
              aria-label={`${n}단계로 이동`}
              className={`h-2 rounded-full transition-colors ${
                n <= step ? 'bg-[#2F5D50]' : 'bg-[#E5DEC9]'
              }`}
            />
          ))}
        </div>

        {draftRestored && (
          <p className="text-[11px] text-[#2F5D50] bg-[#E5EFEA] rounded-lg px-2.5 py-1.5">
            이전 작성 중인 설문이 임시 저장에서 자동 복원되었습니다.
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-xs font-medium text-[#B42318]"
        >
          {error}
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <div className="space-y-4">
          <MedicalDisclaimerBanner compact />

          <label className="hanji-card rounded-2xl p-4 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={medicalAgreed}
              onChange={(e) => setMedicalAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#2F5D50]"
            />
            <span className="text-xs text-[#1F2421] leading-relaxed">
              본 진단은 의료법상 질병 진단·치료가 아닌 피부 미용 및 생활습관 참고 자료임을
              확인합니다. (필수)
            </span>
          </label>

          {/* 나이 / 성별 / 계절 */}
          <section className="hanji-card rounded-2xl p-4 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1F2421]">1. 연령대</p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['20s', '20대'],
                    ['30s', '30대'],
                    ['40s', '40대'],
                    ['50s', '50대'],
                    ['60s_plus', '60대 이상'],
                  ] as Array<[AgeGroup, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, ageGroup: val }))}
                    className={`rounded-xl border py-2.5 text-xs font-medium transition-colors ${
                      answers.ageGroup === val
                        ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                        : 'border-[#E5DEC9] bg-white text-[#1F2421]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1F2421]">2. 성별</p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['female', '여성'],
                    ['male', '남성'],
                    ['other', '기타'],
                  ] as Array<[Gender, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() =>
                      setAnswers((p) => ({
                        ...p,
                        gender: val,
                        ...(val === 'male' ? { hormonalConsent: false } : {}),
                      }))
                    }
                    className={`rounded-xl border py-2.5 text-xs font-medium ${
                      answers.gender === val
                        ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                        : 'border-[#E5DEC9] bg-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1F2421]">3. 현재 계절 (자동 매핑 · 수정 가능)</p>
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    ['spring', '봄'],
                    ['summer', '여름'],
                    ['autumn', '가을'],
                    ['winter', '겨울'],
                  ] as Array<[Season, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, season: val }))}
                    className={`rounded-xl border py-2 text-xs font-medium ${
                      answers.season === val
                        ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                        : 'border-[#E5DEC9] bg-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1F2421]">4. 평소 자가 인식 피부 타입</p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['dry', '건성'],
                    ['oily', '지성'],
                    ['combination', '복합성'],
                    ['dehydrated_oily', '수분부족지성(수부지)'],
                    ['sensitive', '민감성'],
                    ['unknown', '잘 모르겠음'],
                  ] as Array<[SelfPerceivedType, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, selfPerceivedType: val }))}
                    className={`rounded-xl border py-2.5 px-2 text-xs font-medium ${
                      answers.selfPerceivedType === val
                        ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                        : 'border-[#E5DEC9] bg-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 5. 주거·실내 환경 */}
          <section className="hanji-card rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#1F2421]">
                5. [신규] 주거·실내 환경 (복수 선택)
              </p>
              <span className="text-[10px] text-[#5C645E]">미응답 시 보정치 0</span>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {(
                [
                  ['high_rise', '고층 아파트·오피스텔 거주'],
                  ['dry_no_humidifier', '실내 건조·가습기 미사용'],
                  ['hvac_exposure', '장시간 냉난방(에어컨·온풍기) 노출'],
                  ['poor_ventilation', '환기 부족'],
                  ['comfortable_humidity', '쾌적·적정 습도 유지'],
                  ['none', '선택 안 함'],
                ] as Array<[IndoorEnvironmentOption, string]>
              ).map(([val, label]) => {
                const selected = answers.indoorEnvironments.includes(val);
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => toggleIndoorEnv(val)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-xs flex items-center justify-between ${
                      selected
                        ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                        : 'border-[#E5DEC9] bg-white text-[#1F2421]'
                    }`}
                  >
                    <span>{label}</span>
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 6. 조건부 여성 건강 및 호르몬 섹션 (남성 선택 시 자동 숨김) */}
          {answers.gender !== 'male' && (
            <section
              data-testid="hormonal-section"
              className="hanji-card rounded-2xl p-4 space-y-3.5 border-[#D3E2DA]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#2F5D50]">
                    6. 여성 건강 및 호르몬 상태 (선택)
                  </p>
                  <p className="text-[11px] text-[#5C645E] mt-0.5">
                    동의하지 않아도 정상 진단이 진행됩니다.
                  </p>
                </div>
              </div>

              <label className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 flex items-start gap-2.5 cursor-pointer">
                <input
                  id="hormonal-consent-checkbox"
                  type="checkbox"
                  checked={answers.hormonalConsent}
                  onChange={(e) =>
                    setAnswers((p) => ({
                      ...p,
                      hormonalConsent: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 accent-[#2F5D50]"
                />
                <span className="text-xs text-[#1F2421] leading-relaxed">
                  생리주기·임신·갱년기 등 민감 건강정보를 수집하여 맞춤 피부 가이드 및 안전
                  필터링에 활용하는 것에 동의합니다 (선택)
                </span>
              </label>

              {answers.hormonalConsent && (
                <div className="space-y-4 pt-1">
                  <label className="rounded-xl bg-[#E5EFEA]/60 border border-[#C6DDD1] p-3 flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <p className="text-xs font-semibold text-[#1F2421]">
                        샵 원장님 상담 차트에 호르몬·생애주기 정보 공유하기
                      </p>
                      <p className="text-[10px] text-[#5C645E]">
                        미공유(OFF) 시 DB 레벨에서 원장 열람이 원천 차단됩니다.
                      </p>
                    </div>
                    <input
                      id="share-with-admin-toggle"
                      type="checkbox"
                      checked={answers.shareWithAdmin}
                      onChange={(e) =>
                        setAnswers((p) => ({ ...p, shareWithAdmin: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#2F5D50]"
                    />
                  </label>

                  {/* ① 임신·수유 상태 */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-[#1F2421]">① 임신·수유 상태</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(Object.keys(PREGNANCY_LABELS) as PregnancyStatus[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setAnswers((p) => ({ ...p, pregnancyStatus: key }))
                          }
                          className={`rounded-xl border px-2.5 py-2 text-left text-[11px] font-medium ${
                            answers.pregnancyStatus === key
                              ? 'border-[#B85D3B] bg-[#F9EAE4] text-[#8E3F22] font-semibold'
                              : 'border-[#E5DEC9] bg-white'
                          }`}
                        >
                          {PREGNANCY_LABELS[key]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ② 갱년기 상태 */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-[#1F2421]">② 갱년기 상태</p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {(Object.keys(MENOPAUSE_LABELS) as MenopauseStatus[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setAnswers((p) => ({ ...p, menopauseStatus: key }))
                          }
                          className={`rounded-xl border px-3 py-2 text-left text-[11px] font-medium ${
                            answers.menopauseStatus === key
                              ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                              : 'border-[#E5DEC9] bg-white'
                          }`}
                        >
                          {MENOPAUSE_LABELS[key]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ③ 생리/배란 주기 (임신 초기/중기/후기 및 폐경 후 안정기 시 자동 숨김) */}
                  {!hideCycleSection && (
                    <div className="space-y-2.5 border-t border-[#E5DEC9] pt-3">
                      <p className="text-xs font-bold text-[#1F2421]">
                        ③ 생리 / 배란 주기 (1탭 선택 + 선택 날짜 입력)
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(Object.keys(CYCLE_LABELS) as CyclePhase[]).map((key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setAnswers((p) => ({ ...p, cyclePhase: key }))}
                            className={`rounded-xl border px-2.5 py-2 text-left text-[11px] font-medium ${
                              answers.cyclePhase === key
                                ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                                : 'border-[#E5DEC9] bg-white'
                            }`}
                          >
                            {CYCLE_LABELS[key]}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2 bg-[#FAF7F2] rounded-xl p-3 border border-[#E5DEC9]">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-medium text-[#5C645E]">
                            최근 생리 시작일 (선택)
                          </label>
                          <input
                            type="date"
                            value={answers.lastPeriodStartDate ?? ''}
                            onChange={(e) =>
                              setAnswers((p) => ({
                                ...p,
                                lastPeriodStartDate: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-[#E5DEC9] bg-white px-2 py-1.5 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-medium text-[#5C645E]">
                            평균 주기 일수 (기본 28일)
                          </label>
                          <input
                            type="number"
                            min={18}
                            max={60}
                            value={answers.avgCycleDays ?? 28}
                            onChange={(e) =>
                              setAnswers((p) => ({
                                ...p,
                                avgCycleDays: Number(e.target.value) || 28,
                              }))
                            }
                            className="w-full rounded-lg border border-[#E5DEC9] bg-white px-2 py-1.5 text-xs"
                          />
                        </div>
                        {autoEstimatedPhase !== 'none' && (
                          <p className="col-span-2 text-[11px] text-[#2F5D50] font-medium">
                            날짜 기준 자동 추정 주기: <strong>{CYCLE_LABELS[autoEstimatedPhase]}</strong>
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="space-y-4">
          <section className="hanji-card rounded-2xl p-4 space-y-3">
            <p className="text-xs font-bold text-[#1F2421]">1. 사상체질 인지 여부</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['taeyang', '태양인'],
                  ['taeeum', '태음인'],
                  ['soyang', '소양인'],
                  ['soeum', '소음인'],
                  ['unknown', '모름'],
                ] as Array<[SasangConstitution, string]>
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers((p) => ({ ...p, sasang: val }))}
                  className={`rounded-xl border py-2.5 text-xs font-medium ${
                    answers.sasang === val
                      ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                      : 'border-[#E5DEC9] bg-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section className="hanji-card rounded-2xl p-4 space-y-3">
            <p className="text-xs font-bold text-[#1F2421]">2. 8체질 인지 여부</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['geumyang', '금양체질'],
                  ['geumeum', '금음체질'],
                  ['toyang', '토양체질'],
                  ['toeum', '토음체질'],
                  ['mokyang', '목양체질'],
                  ['mokeum', '목음체질'],
                  ['suyang', '수양체질'],
                  ['suum', '수음체질'],
                  ['unknown', '모름'],
                ] as Array<[EightConstitution, string]>
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers((p) => ({ ...p, eightConstitution: val }))}
                  className={`rounded-xl border py-2 text-xs font-medium ${
                    answers.eightConstitution === val
                      ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                      : 'border-[#E5DEC9] bg-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {showMiniQuiz && (
            <section className="hanji-card rounded-2xl p-4 space-y-4">
              <div className="flex items-center gap-1.5 text-[#2F5D50]">
                <Sparkles className="w-4 h-4" />
                <p className="text-xs font-bold">
                  체질 &apos;모름&apos; 자동 문진 — 7가지 한열·조습·순환 자가문진
                </p>
              </div>

              {(
                [
                  {
                    key: 'temperaturePreference',
                    title: '① 평소 추위/더위 반응',
                    opts: [
                      ['cold_sensitive', '추위를 많이 타고 손발이 차다'],
                      ['heat_sensitive', '더위를 타고 얼굴로 열이 오른다'],
                      ['balanced', '추위·더위를 크게 가리지 않는다'],
                    ],
                  },
                  {
                    key: 'sweatResponse',
                    title: '② 땀 배출량 및 땀 흘린 후 피로감',
                    opts: [
                      ['refreshing', '땀을 흘리면 몸이 개운하다'],
                      ['exhausting', '땀을 조금만 흘려도 쉽게 지친다'],
                      ['rare_sweat', '평소 땀이 거의 나지 않는다'],
                    ],
                  },
                  {
                    key: 'digestionBloating',
                    title: '③ 평소 소화 상태 및 식후 팽만감',
                    opts: [
                      ['often_bloated', '자주 더부룩하고 가스가 찬다'],
                      ['sensitive_cold', '찬 음식을 먹으면 바로 배가 불편하다'],
                      ['good_appetite', '식욕과 소화력이 대체로 좋다'],
                    ],
                  },
                  {
                    key: 'foodTolerance',
                    title: '④ 육류·해산물·채식 섭취 후 소화 용이성',
                    opts: [
                      ['meat_good', '육류·기름진 음식 소화가 편하다'],
                      ['seafood_veg_good', '해산물·신선한 채소가 더 편하다'],
                      ['warm_light_good', '따뜻하고 담백한 익힌 음식이 편하다'],
                    ],
                  },
                  {
                    key: 'circulationHandsFeet',
                    title: '⑤ 수족냉증·상열감·부종 경향',
                    opts: [
                      ['cold_extremities', '손발과 아랫배가 자주 차갑다'],
                      ['facial_heat', '오후가 되면 얼굴과 눈이 달아오른다'],
                      ['swelling_heavy', '아침에 얼굴·다리가 자주 붓고 무겁다'],
                    ],
                  },
                  {
                    key: 'energyPattern',
                    title: '⑥ 하루 컨디션 리듬',
                    opts: [
                      ['morning_sluggish', '아침에 몸이 무겁고 오후에 풀린다'],
                      ['afternoon_flush', '오후·저녁에 상체 열감·피로가 오른다'],
                      ['steady', '하루 컨디션이 비교적 일정하다'],
                    ],
                  },
                  {
                    key: 'skinReactionSpeed',
                    title: '⑦ 외부 자극 시 피부 반응 양상',
                    opts: [
                      ['rapid_flush', '온도·제품 변화에 즉각 붉어지고 따갑다'],
                      ['slow_recovery', '각질·트러블 자국이 오래 남고 거칠다'],
                      ['stable', '자극에도 비교적 금방 진정된다'],
                    ],
                  },
                ] as const
              ).map((q) => (
                <div key={q.key} className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#1F2421]">{q.title}</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {q.opts.map(([val, label]) => {
                      const active =
                        (answers.miniQuiz ?? DEFAULT_MINI_QUIZ)[q.key] === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() =>
                            setAnswers((p) => ({
                              ...p,
                              miniQuiz: {
                                ...(p.miniQuiz ?? DEFAULT_MINI_QUIZ),
                                [q.key]: val,
                              },
                            }))
                          }
                          className={`rounded-xl border px-3 py-2 text-left text-xs ${
                            active
                              ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                              : 'border-[#E5DEC9] bg-white'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="space-y-4">
          <section className="hanji-card rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#1F2421]">
              1. 현재 가장 고민되는 피부 증상 (복수 선택 · 필수 1개 이상)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['inner_dryness', '속당김'],
                  ['redness_heat', '붉음증/열감'],
                  ['oiliness_pores', '번들거림/모공'],
                  ['frequent_breakouts', '잦은 트러블'],
                  ['flakiness_cakey', '각질/화장 들뜸'],
                  ['dullness_puffiness', '칙칙함/붓기'],
                  ['elasticity_wrinkles', '탄력 저하/잔주름'],
                  ['stinging_itching', '따가움/가려움'],
                ] as Array<[SkinConcern, string]>
              ).map(([val, label]) => {
                const selected = answers.concerns.includes(val);
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => toggleConcern(val)}
                    className={`rounded-xl border py-2.5 px-3 text-xs flex items-center justify-between ${
                      selected
                        ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                        : 'border-[#E5DEC9] bg-white'
                    }`}
                  >
                    <span>{label}</span>
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="hanji-card rounded-2xl p-4 space-y-3">
            <p className="text-xs font-bold text-[#1F2421]">2. 알러지 이력 (복수 선택)</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['none', '없음'],
                  ['cosmetic_ingredient', '특정 화장품 성분'],
                  ['pollen_dust', '꽃가루·미세먼지'],
                  ['metal', '금속'],
                  ['food', '특정 식품'],
                  ['other', '기타'],
                ] as Array<[AllergyOption, string]>
              ).map(([val, label]) => {
                const selected = answers.allergies.includes(val);
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => toggleAllergy(val)}
                    className={`rounded-xl border py-2 px-3 text-xs ${
                      selected
                        ? 'border-[#B85D3B] bg-[#F9EAE4] text-[#8E3F22] font-semibold'
                        : 'border-[#E5DEC9] bg-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {answers.allergies.includes('cosmetic_ingredient') && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-medium text-[#5C645E]">
                  회피할 알러지 성분 선택 (선택 시 추천에서 100% 배제):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['인공향료', '변성알코올', '멘톨', '살리실산(BHA)', '레티놀'].map(
                    (ing) => {
                      const active = answers.allergyDetailIngredients?.includes(ing);
                      return (
                        <button
                          key={ing}
                          type="button"
                          onClick={() =>
                            setAnswers((p) => {
                              const curr = p.allergyDetailIngredients ?? [];
                              return {
                                ...p,
                                allergyDetailIngredients: active
                                  ? curr.filter((x) => x !== ing)
                                  : [...curr, ing],
                              };
                            })
                          }
                          className={`rounded-full border px-2.5 py-1 text-[11px] ${
                            active
                              ? 'border-[#B42318] bg-[#FEF3F2] text-[#B42318] font-semibold'
                              : 'border-[#E5DEC9] bg-white text-[#5C645E]'
                          }`}
                        >
                          {ing}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            )}
          </section>

          {/* 3. 제품/성분 미인지 스킵 분기 */}
          <section className="hanji-card rounded-2xl p-4 space-y-3 border-[#C8D9D0]">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                id="unknown-products-toggle"
                type="checkbox"
                checked={answers.unknownProducts}
                onChange={(e) =>
                  setAnswers((p) => ({ ...p, unknownProducts: e.target.checked }))
                }
                className="mt-0.5 h-4 w-4 accent-[#2F5D50]"
              />
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#1F2421]">
                  3. 사용 중인 제품명/성분을 잘 모름 (즉시 건너뛰기)
                </p>
                <p className="text-[11px] text-[#5C645E]">
                  체크 시 4·5번 입력을 생략하고 바로 Step 4로 이동하며, 점수 불이익 없이 8대
                  솔루션과 화장품 점검 체크리스트를 생성합니다.
                </p>
              </div>
            </label>

            {answers.unknownProducts && (
              <div className="rounded-xl bg-[#E5EFEA] p-3 text-[11px] text-[#2F5D50] flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  진단 완료 후 리포트의 <strong>[중단할 제품]</strong> 탭과 마이페이지에서
                  언제든 화장품/전성분 사진을 보관할 수 있습니다 (사진 미첨부 시에도 리포트
                  완전 생성).
                </span>
              </div>
            )}
          </section>

          {!answers.unknownProducts && (
            <>
              <section className="hanji-card rounded-2xl p-4 space-y-3">
                <p className="text-xs font-bold text-[#1F2421]">
                  4. 주요 사용 제품군 및 제형
                </p>
                <div className="space-y-1.5">
                  <p className="text-[11px] text-[#5C645E]">주 사용 클렌저</p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(
                      [
                        ['foam', '폼'],
                        ['gel', '젤'],
                        ['oil', '오일'],
                        ['milk', '밀크'],
                        ['none', '기타'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAnswers((p) => ({ ...p, cleanserType: val }))}
                        className={`rounded-xl border py-2 text-xs ${
                          answers.cleanserType === val
                            ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                            : 'border-[#E5DEC9] bg-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="hanji-card rounded-2xl p-4 space-y-3">
                <p className="text-xs font-bold text-[#1F2421]">
                  5. 과거 화장품 트러블 유발 이력 (선택)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value)}
                    className="rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="클렌저">클렌저</option>
                    <option value="토너">토너</option>
                    <option value="기능성">기능성 에센스/크림</option>
                    <option value="자외선차단제">자외선차단제</option>
                  </select>
                  <input
                    type="text"
                    value={issueProductName}
                    onChange={(e) => setIssueProductName(e.target.value)}
                    placeholder="추정 제품명 (선택)"
                    className="rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2 text-xs"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['따가움', '붉어짐', '면포/좁쌀', '가려움', '건조 악화'].map((sym) => {
                    const active = issueSymptoms.includes(sym);
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() =>
                          setIssueSymptoms((curr) =>
                            active ? curr.filter((x) => x !== sym) : [...curr, sym]
                          )
                        }
                        className={`rounded-full border px-2.5 py-1 text-[11px] ${
                          active
                            ? 'border-[#B85D3B] bg-[#F9EAE4] text-[#8E3F22] font-semibold'
                            : 'border-[#E5DEC9] bg-white'
                        }`}
                      >
                        {sym}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={issueIngredientsText}
                    onChange={(e) => setIssueIngredientsText(e.target.value)}
                    placeholder="의심 성분 (쉼표 구분: 예) 멘톨, 인공향료)"
                    className="flex-1 rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addProductIssue}
                    className="rounded-xl bg-[#F2ECE1] border border-[#E5DEC9] px-3 py-2 text-xs font-semibold text-[#1F2421]"
                  >
                    추가
                  </button>
                </div>

                {(answers.productIssues ?? []).length > 0 && (
                  <ul className="space-y-1.5">
                    {answers.productIssues?.map((item, i) => (
                      <li
                        key={i}
                        className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] px-3 py-2 text-[11px] flex items-center justify-between"
                      >
                        <span>
                          <strong>[{item.category}]</strong> {item.symptoms.join(', ')}{' '}
                          {item.suspectedIngredients.length > 0 &&
                            `· 의심: ${item.suspectedIngredients.join(', ')}`}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((p) => ({
                              ...p,
                              productIssues: p.productIssues?.filter((_, idx) => idx !== i),
                            }))
                          }
                          className="text-[#B42318] font-semibold ml-2"
                        >
                          삭제
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}

          {/* 급성 의학적 이상 징후 확인 */}
          <label className="rounded-2xl border border-[#FECDCA] bg-[#FEF3F2] p-3.5 flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(answers.acuteMedicalWarning)}
              onChange={(e) =>
                setAnswers((p) => ({ ...p, acuteMedicalWarning: e.target.checked }))
              }
              className="mt-0.5 h-4 w-4 accent-[#B42318]"
            />
            <span className="text-[11px] text-[#912018] leading-relaxed">
              현재 급성 접촉성 피부염, 진물·수포, 중증 화농성 염증 또는 임신 중 원인 불명의
              피부 발진이 진행 중입니다 (전문의 진료 연계 배너 표시).
            </span>
          </label>
        </div>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <div className="space-y-4">
          <section className="hanji-card rounded-2xl p-4 space-y-3">
            <p className="text-xs font-bold text-[#1F2421]">1. 하루 물(순수 생수/차) 음용량</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['under_500', '500ml 미만'],
                  ['500_1000', '500ml ~ 1L'],
                  ['1000_1500', '1L ~ 1.5L'],
                  ['1500_2000', '1.5L ~ 2L'],
                  ['over_2000', '2L 이상'],
                ] as Array<[WaterIntake, string]>
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers((p) => ({ ...p, waterIntake: val }))}
                  className={`rounded-xl border py-2.5 text-xs font-medium ${
                    answers.waterIntake === val
                      ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                      : 'border-[#E5DEC9] bg-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section className="hanji-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#1F2421]">2. 평균 수면 시간 및 취침 시간대</p>
              <span className="text-xs font-bold text-[#2F5D50]">{answers.sleepHours}시간</span>
            </div>
            <input
              type="range"
              min={4}
              max={10}
              step={0.5}
              value={answers.sleepHours}
              onChange={(e) =>
                setAnswers((p) => ({ ...p, sleepHours: Number(e.target.value) }))
              }
              className="w-full accent-[#2F5D50]"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAnswers((p) => ({ ...p, bedtime: 'before_midnight' }))}
                className={`rounded-xl border py-2 text-xs font-medium ${
                  answers.bedtime === 'before_midnight'
                    ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                    : 'border-[#E5DEC9] bg-white'
                }`}
              >
                자정(12시) 이전 취침
              </button>
              <button
                type="button"
                onClick={() => setAnswers((p) => ({ ...p, bedtime: 'late_night' }))}
                className={`rounded-xl border py-2 text-xs font-medium ${
                  answers.bedtime === 'late_night'
                    ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                    : 'border-[#E5DEC9] bg-white'
                }`}
              >
                심야 (자정 이후) 취침
              </button>
            </div>
          </section>

          <section className="hanji-card rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#1F2421]">3. 식습관 패턴 (복수 선택)</p>
            <div className="grid grid-cols-1 gap-1.5">
              {(
                [
                  ['spicy_stimulating', '맵고 자극적인 식단 선호'],
                  ['sugar_refined', '당류/정제 탄수화물 다빈도 섭취'],
                  ['caffeine_high', '카페인 음료 일 2잔 이상 섭취'],
                  ['late_snack_alcohol', '야식 및 잦은 음주'],
                  ['balanced', '규칙적인 균형식'],
                ] as Array<[DietPattern, string]>
              ).map(([val, label]) => {
                const selected = answers.dietPatterns.includes(val);
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => toggleDiet(val)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs flex items-center justify-between ${
                      selected
                        ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                        : 'border-[#E5DEC9] bg-white'
                    }`}
                  >
                    <span>{label}</span>
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="hanji-card rounded-2xl p-4 space-y-3">
            <p className="text-xs font-bold text-[#1F2421]">4. 세안 수온 및 각질 케어 루틴</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['cold', '냉수'],
                  ['lukewarm', '미온수'],
                  ['hot', '고온수'],
                ] as Array<[WashTemp, string]>
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers((p) => ({ ...p, washTemp: val }))}
                  className={`rounded-xl border py-2 text-xs ${
                    answers.washTemp === val
                      ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                      : 'border-[#E5DEC9] bg-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={answers.exfoliationMethod}
                onChange={(e) =>
                  setAnswers((p) => ({
                    ...p,
                    exfoliationMethod: e.target.value as ExfoliationMethod,
                  }))
                }
                className="rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2 text-xs"
              >
                <option value="none">각질제거 미시행</option>
                <option value="physical_scrub">물리적 스크럽</option>
                <option value="gommage">고마주 필링</option>
                <option value="chemical_acid">화학적 산성 토너</option>
              </select>
              <select
                value={answers.exfoliationFreq}
                onChange={(e) =>
                  setAnswers((p) => ({
                    ...p,
                    exfoliationFreq: e.target.value as ExfoliationFreq,
                  }))
                }
                className="rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2 text-xs"
              >
                <option value="never">안 함</option>
                <option value="monthly_1_2">월 1~2회</option>
                <option value="weekly_1">주 1회</option>
                <option value="weekly_2_plus">주 2회 이상</option>
              </select>
            </div>
          </section>

          {/* 5. 배변 주기 */}
          <section className="hanji-card rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#1F2421]">5. [신규] 평소 배변 주기</p>
              <span className="text-[10px] text-[#5C645E]">미응답 시 보정치 0</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {(
                [
                  ['regular_daily', '매일 규칙적·쾌변'],
                  ['every_2_3_days_hard', '2~3일 1회·다소 단단함'],
                  ['constipation_under_2_week', '주 2회 이하·변비·잔변감'],
                  ['loose_frequent', '잦은 묽은 변·복통'],
                  ['irregular', '불규칙'],
                  ['none', '선택 안 함'],
                ] as Array<[BowelPattern, string]>
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers((p) => ({ ...p, bowelPattern: val }))}
                  className={`rounded-xl border px-3 py-2 text-left text-xs ${
                    answers.bowelPattern === val
                      ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                      : 'border-[#E5DEC9] bg-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* 6. 하루 앉아있는 시간 */}
          <section className="hanji-card rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#1F2421]">6. [신규] 하루 앉아있는 시간</p>
              <span className="text-[10px] text-[#5C645E]">미응답 시 보정치 0</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['under_4', '4시간 미만'],
                  ['4_to_6', '4~6시간'],
                  ['6_to_8', '6~8시간'],
                  ['over_8', '8시간 이상(장시간 좌식)'],
                  ['none', '선택 안 함'],
                ] as Array<[SittingHours, string]>
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers((p) => ({ ...p, sittingHours: val }))}
                  className={`rounded-xl border py-2.5 px-2 text-xs ${
                    answers.sittingHours === val
                      ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50] font-semibold'
                      : 'border-[#E5DEC9] bg-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center gap-2.5 pt-2">
        {step > 1 && (
          <button
            type="button"
            onClick={() => {
              setError('');
              setStep((s) => Math.max(1, s - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E5DEC9] bg-white px-4 py-3 text-xs font-semibold text-[#1F2421]"
          >
            <ChevronLeft className="w-4 h-4" />
            이전
          </button>
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={handleNext}
            className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#2F5D50] text-white py-3 text-sm font-semibold hover:bg-[#24483E]"
          >
            다음 단계
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2F5D50] text-white py-3 text-sm font-semibold hover:bg-[#24483E] disabled:opacity-60"
          >
            <ShieldCheck className="w-4 h-4" />
            {submitting ? '체질·피부 분석 중...' : '진단 완료 및 8대 리포트 보기'}
          </button>
        )}
      </div>
    </div>
  );
}

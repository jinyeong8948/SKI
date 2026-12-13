import Image from 'next/image';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  GitCompare,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { evaluateReassessmentTriggers } from '@/domain/reassessment';
import { isPregnancyOrLactating } from '@/domain/scoring/hormonal';
import { getSessionUser } from '@/lib/auth/session';
import {
  getConsultationNotesForCustomer,
  getMasterCatalog,
  getUserAssessments,
  getUserHormonalProfile,
} from '@/lib/data/repository';
import { MedicalDisclaimerBanner } from '@/components/shared/MedicalDisclaimerBanner';
import { SkinTypeBadge } from '@/components/shared/SkinTypeBadge';
import { VerbalDisclosureBanner } from '@/components/shared/VerbalDisclosureBanner';

export const dynamic = 'force-dynamic';

export default async function CustomerHomePage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="space-y-5">
        <section className="hanji-card rounded-3xl overflow-hidden">
          <div className="relative h-52 w-full bg-[#F2ECE1]">
            <Image
              src="/images/hanbang-hero.png"
              alt="한의학 체질 기반 보태니컬 스킨케어"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="p-5 space-y-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold tracking-wide text-[#2F5D50]">
                PERSONALIZED HANBANG SKINCARE
              </p>
              <h1 className="font-editorial text-2xl font-bold text-[#1F2421] leading-snug">
                내 체질과 호르몬·일상 환경이 만든
                <br />
                단 하나의 피부 처방전
              </h1>
              <p className="text-xs text-[#5C645E] leading-relaxed">
                사상·8체질과 피부 고민, 호르몬 생애주기, 주거·생활습관을 결합해 8가지 신규 피부
                타입과 8대 맞춤 솔루션, 안전 성분 필터링 제품을 안내합니다.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F5D50] text-white py-3.5 px-4 text-sm font-semibold hover:bg-[#24483E] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                로그인 / 데모 체험 시작하기
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] py-3 px-4 text-xs font-semibold text-[#1F2421] hover:bg-[#F2ECE1]"
              >
                신규 고객 회원가입 후 진단하기
              </Link>
            </div>
          </div>
        </section>

        <section className="hanji-card rounded-2xl p-5 space-y-3">
          <h2 className="font-editorial text-base font-bold text-[#1F2421]">
            결온(GYEOL-ON)이 분석하는 3대 핵심 레이어
          </h2>
          <ul className="space-y-2.5 text-xs text-[#5C645E]">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2F5D50] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#1F2421]">체질 기저 30%:</strong> 사상·8체질 또는 7문항
                간이 문진으로 한열·조습·순환 축을 정량화합니다.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2F5D50] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#1F2421]">피부 증상 40%:</strong> 사용 중인 제품을 몰라도
                즉시 건너뛰기 가능하며, 알러지·부작용 성분을 완전 차단합니다.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2F5D50] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#1F2421]">생활·환경·호르몬 30%:</strong> 임신·수유·갱년기·생리주기와
                주거환경·배변·좌식 지표까지 반영한 8대 솔루션을 제공합니다.
              </span>
            </li>
          </ul>
        </section>

        <MedicalDisclaimerBanner />
      </div>
    );
  }

  const [assessments, hormonalProfile, consultations, catalog] = await Promise.all([
    getUserAssessments(user),
    getUserHormonalProfile(user),
    getConsultationNotesForCustomer(user),
    getMasterCatalog(),
  ]);

  const latestAssessment = assessments[0] ?? null;
  const reassessment = evaluateReassessmentTriggers(latestAssessment, hormonalProfile);
  const showVerbalDisclosure =
    isPregnancyOrLactating(hormonalProfile?.pregnancy_status) &&
    !hormonalProfile?.share_with_admin;

  const skinTypeMap = new Map(catalog.skinTypes.map((s) => [s.code, s]));
  const latestNote = consultations[0] ?? null;

  return (
    <div className="space-y-4">
      {/* 비공개 임신·수유 고객 구두 고지 안내 */}
      {showVerbalDisclosure && <VerbalDisclosureBanner />}

      {/* 재진단 트리거 배너 */}
      {reassessment.shouldPrompt && (
        <section className="rounded-2xl border border-[#DFC79F] bg-[#FFF8EB] p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <CalendarClock className="w-5 h-5 text-[#B85D3B] shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <h2 className="text-sm font-bold text-[#1F2421]">
                피부 컨디션 재진단 시점이 도래했습니다
              </h2>
              <ul className="space-y-1 text-xs text-[#5C645E]">
                {reassessment.reasons.map((r) => (
                  <li key={r.code}>
                    <strong className="text-[#B85D3B]">[{r.label}]</strong> {r.detail}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <Link
            href="/assessment"
            className="inline-flex items-center justify-center w-full rounded-xl bg-[#B85D3B] text-white py-2.5 text-xs font-semibold hover:bg-[#9D4C2E] transition-colors"
          >
            새 진단 진행하고 이전 결과와 1:1 비교하기 →
          </Link>
        </section>
      )}

      {/* 히어로 & 환영 카드 */}
      <section className="hanji-card rounded-3xl overflow-hidden">
        <div className="relative h-36 w-full bg-[#F2ECE1]">
          <Image
            src="/images/hanbang-hero.png"
            alt="결온 한의학 보태니컬 스킨케어"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F2421]/65 via-[#1F2421]/15 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <p className="text-[11px] opacity-90">안녕하세요, {user.name}님</p>
            <h1 className="font-editorial text-lg font-bold">
              오늘의 체질·피부 균형을 살펴보세요
            </h1>
          </div>
        </div>
        <div className="p-4 flex items-center gap-2.5">
          <Link
            href="/assessment"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2F5D50] text-white py-3 text-xs font-semibold hover:bg-[#24483E]"
          >
            <ClipboardList className="w-4 h-4" />
            {latestAssessment ? '새 체질 피부 진단' : '체질 피부 진단 시작'}
          </Link>
          <Link
            href="/tracker"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-4 py-3 text-xs font-semibold text-[#1F2421] hover:bg-[#F2ECE1]"
          >
            <Activity className="w-4 h-4 text-[#2F5D50]" />
            오늘 체크인
          </Link>
        </div>
      </section>

      {/* 직전 진단 결과 요약 카드 */}
      {latestAssessment ? (
        <section className="hanji-card rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-base font-bold text-[#1F2421]">
              최근 진단 피부 타입
            </h2>
            <span className="text-[11px] text-[#5C645E]">
              {new Date(latestAssessment.created_at).toLocaleDateString('ko-KR')}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {latestAssessment.result_skin_types_json.map((code, idx) => (
              <SkinTypeBadge
                key={code}
                code={code}
                name={skinTypeMap.get(code)?.name}
                rank={idx + 1}
              />
            ))}
          </div>

          <p className="text-xs text-[#5C645E] leading-relaxed">
            {skinTypeMap.get(latestAssessment.result_skin_types_json[0])?.description}
          </p>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              href={`/report/${latestAssessment.id}`}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#E5EFEA] text-[#2F5D50] py-2.5 text-xs font-semibold hover:bg-[#D5E6DD]"
            >
              8대 솔루션 리포트
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/report/compare"
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E5DEC9] bg-white py-2.5 text-xs font-semibold text-[#1F2421] hover:bg-[#FAF7F2]"
            >
              <GitCompare className="w-3.5 h-3.5 text-[#5C645E]" />
              1:1 비교 리포트
            </Link>
          </div>
        </section>
      ) : (
        <section className="hanji-card rounded-2xl p-5 text-center space-y-2">
          <ShieldCheck className="w-7 h-7 text-[#2F5D50] mx-auto" />
          <h2 className="font-editorial text-sm font-bold">아직 진단 이력이 없습니다</h2>
          <p className="text-xs text-[#5C645E]">
            약 2~3분 소요되는 4단계 설문으로 나의 복합 피부 타입과 안전 성분 매칭 결과를 확인하세요.
          </p>
        </section>
      )}

      {/* 최근 원장 상담 코멘트 */}
      {latestNote && (
        <section className="hanji-card rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[#2F5D50]">
              <MessageSquareHeart className="w-4 h-4" />
              <h2 className="font-editorial text-sm font-bold text-[#1F2421]">
                원장님 최신 홈케어 처방
              </h2>
            </div>
            <Link
              href="/consultation"
              className="text-[11px] font-semibold text-[#2F5D50] underline"
            >
              전체 보기
            </Link>
          </div>
          <p className="text-[11px] font-medium text-[#5C645E]">
            내방일: {latestNote.visit_date} · {latestNote.treatment_summary}
          </p>
          <p className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 text-xs text-[#1F2421] leading-relaxed">
            {latestNote.custom_advice}
          </p>
        </section>
      )}

      <MedicalDisclaimerBanner compact />
    </div>
  );
}

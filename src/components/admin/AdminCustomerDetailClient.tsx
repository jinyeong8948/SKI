'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Lock,
  MessageSquarePlus,
  ShieldAlert,
} from 'lucide-react';
import type { ConsultationNoteRecord, SkinTypeMaster } from '@/domain/types';
import type { AdminCustomerDetail } from '@/lib/data/repository';
import { SkinTypeBadge } from '@/components/shared/SkinTypeBadge';

export function AdminCustomerDetailClient({
  detail,
  skinTypes,
}: {
  detail: AdminCustomerDetail;
  skinTypes: SkinTypeMaster[];
}) {
  const [notes, setNotes] = useState<ConsultationNoteRecord[]>(detail.consultationNotes);
  const [visitDate, setVisitDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [treatmentSummary, setTreatmentSummary] = useState('');
  const [customAdvice, setCustomAdvice] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const skinMap = new Map(skinTypes.map((s) => [s.code, s]));
  const latest = detail.assessments[0] ?? null;

  const handleSubmitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: detail.user.id,
          visitDate,
          treatmentSummary,
          customAdvice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || '저장 실패');
        return;
      }
      setNotes((prev) => [data.note, ...prev]);
      setTreatmentSummary('');
      setCustomAdvice('');
      setMessage('시술 요약 및 고객 홈케어 코멘트가 발행되었습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C645E] hover:text-[#1F2421]"
      >
        <ArrowLeft className="w-4 h-4" />
        고객 차트 목록으로
      </Link>

      {/* 최상단 고정 시술 안전 배지 (share_with_admin = true 전용) */}
      {detail.safetyBadges.length > 0 ? (
        <section
          aria-label="시술 안전 최상단 경고"
          className="space-y-2"
        >
          {detail.safetyBadges.map((b) => (
            <div
              key={b.key}
              className={`rounded-2xl border p-4 flex items-start gap-3 ${
                b.severity === 'critical'
                  ? 'bg-[#FEF3F2] border-[#B42318] text-[#912018]'
                  : b.severity === 'warning'
                    ? 'bg-[#F9EAE4] border-[#B85D3B] text-[#6B331E]'
                    : 'bg-[#E5EFEA] border-[#2F5D50] text-[#1F2421]'
              }`}
            >
              <ShieldAlert
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  b.severity === 'critical' ? 'text-[#B42318]' : 'text-[#2F5D50]'
                }`}
              />
              <div className="space-y-0.5">
                <p className="text-sm font-bold">{b.label} 시술 안전 주의</p>
                <p className="text-xs leading-relaxed">{b.reminder}</p>
              </div>
            </div>
          ))}
        </section>
      ) : (
        <section className="rounded-2xl border border-[#E5DEC9] bg-[#F2ECE1] p-3.5 flex items-center gap-2 text-xs text-[#5C645E]">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            호르몬·생애주기 정보: <strong>비공유(또는 미등록)</strong> 상태입니다. 시술 전
            구두 문진으로 임신·수유·특이사항을 확인하세요.
          </span>
        </section>
      )}

      {/* 고객 기본 프로필 & 알러지/부작용 이력 */}
      <section className="hanji-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="font-editorial text-xl font-bold text-[#1F2421]">
              {detail.user.name} 님 상담 차트
            </h1>
            <p className="text-xs text-[#5C645E]">
              {detail.user.email} · 체질: {detail.user.constitution_type ?? '미등록'} · 출생연도:{' '}
              {detail.user.birth_year ?? '-'}
            </p>
          </div>
          {latest && (
            <div className="flex flex-wrap gap-1.5">
              {latest.result_skin_types_json.map((code, idx) => (
                <SkinTypeBadge
                  key={code}
                  code={code}
                  name={skinMap.get(code)?.name}
                  rank={idx + 1}
                />
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#F2ECE1] text-xs">
          <div className="space-y-1.5">
            <p className="font-bold text-[#B42318] flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              등록 알러지 이력
            </p>
            {detail.user.allergies_json.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {detail.user.allergies_json.map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-[#FEF3F2] border border-[#FECDCA] px-2.5 py-0.5 text-[11px] font-semibold text-[#B42318]"
                  >
                    {a}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[#5C645E]">없음</p>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="font-bold text-[#1F2421]">과거 화장품 부작용 이력</p>
            {detail.productIssues.length > 0 ? (
              <ul className="space-y-1 text-[11px] text-[#5C645E]">
                {detail.productIssues.map((pi) => (
                  <li key={pi.id}>
                    <strong>[{pi.category}]</strong> {pi.product_name} · 증상:{' '}
                    {pi.symptoms_json.join(', ')} (의심:{' '}
                    {pi.suspected_ingredients_json.join(', ') || '미상'})
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[#5C645E]">등록된 부작용 이력 없음</p>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 문진 및 진단 점수 요약 */}
        <section className="hanji-card rounded-2xl p-5 space-y-3">
          <h2 className="font-editorial text-base font-bold text-[#1F2421]">
            최근 진단 문진 & 점수 요약
          </h2>
          {latest ? (
            <div className="space-y-3 text-xs">
              <p className="text-[#5C645E]">
                진단일: {new Date(latest.created_at).toLocaleDateString('ko-KR')} · 계절:{' '}
                {{ spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' }[latest.season]}{' '}
                · 가중치 버전: {latest.weight_version}
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.keys(latest.computed_scores_json) as Array<keyof typeof latest.computed_scores_json>).map(
                  (code) => (
                    <div
                      key={code}
                      className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-2 text-center"
                    >
                      <p className="text-[10px] text-[#5C645E]">{code}</p>
                      <p className="font-bold text-[#1F2421]">
                        {latest.computed_scores_json[code]}
                      </p>
                    </div>
                  )
                )}
              </div>
              <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 space-y-1 text-[11px]">
                <p>
                  <strong>주요 고민:</strong>{' '}
                  {latest.answers_json.concerns
                    .map(
                      (c) =>
                        ({
                          inner_dryness: '속당김',
                          redness_heat: '붉음증/열감',
                          oiliness_pores: '번들거림/모공',
                          frequent_breakouts: '잦은 트러블',
                          flakiness_cakey: '각질/화장 들뜸',
                          dullness_puffiness: '칙칙함/붓기',
                          elasticity_wrinkles: '탄력 저하/잔주름',
                          stinging_itching: '따가움/가려움',
                        })[c] ?? c
                    )
                    .join(', ')}
                </p>
                <p>
                  <strong>세안/수분/수면:</strong> 수온{' '}
                  {{ cold: '냉수', lukewarm: '미온수', hot: '고온수' }[latest.answers_json.washTemp]}{' '}
                  · 수분{' '}
                  {{
                    under_500: '500ml 미만',
                    '500_1000': '500ml~1L',
                    '1000_1500': '1L~1.5L',
                    '1500_2000': '1.5L~2L',
                    over_2000: '2L 이상',
                  }[latest.answers_json.waterIntake]}{' '}
                  · 수면 {latest.answers_json.sleepHours}시간
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#5C645E]">진단 이력이 없습니다.</p>
          )}

          {/* 최근 피부 체크인 요약 (호르몬 공유 허용 시에만 주기 표시) */}
          <div className="pt-2 border-t border-[#F2ECE1] space-y-2">
            <h3 className="text-xs font-bold text-[#1F2421]">
              최근 트래커 체크인 ({detail.improvementLogs.length}건)
            </h3>
            {detail.improvementLogs.slice(-3).reverse().map((l) => (
              <div
                key={l.id}
                className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-2.5 text-[11px]"
              >
                <div className="flex justify-between font-semibold">
                  <span>{l.log_date}</span>
                  {l.hot_flash_score !== null && (
                    <span className="text-[#B42318]">상열 {l.hot_flash_score}/5</span>
                  )}
                </div>
                <p className="text-[#5C645E]">
                  수분 {l.condition_scores_json.moisture} / 붉은기{' '}
                  {l.condition_scores_json.redness} / 결·탄력{' '}
                  {l.condition_scores_json.texture_elasticity}
                </p>
                {l.memo && <p className="text-[#1F2421] mt-0.5">{l.memo}</p>}
              </div>
            ))}
          </div>
        </section>

        {/* 1:1 시술 기록 & 고객 전달 홈케어 코멘트 발행 */}
        <section className="hanji-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-[#2F5D50]">
            <MessageSquarePlus className="w-4 h-4" />
            <h2 className="font-editorial text-base font-bold text-[#1F2421]">
              시술 기록 & 고객 홈케어 코멘트 발행
            </h2>
          </div>

          {message && (
            <p className="rounded-xl bg-[#E5EFEA] text-[#2F5D50] px-3 py-2 text-xs font-medium">
              {message}
            </p>
          )}

          <form onSubmit={handleSubmitNote} className="space-y-2.5 text-xs">
            <div className="space-y-1">
              <label className="font-semibold">내방 일자</label>
              <input
                type="date"
                required
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold">샵 내 시술 요약</label>
              <input
                type="text"
                required
                value={treatmentSummary}
                onChange={(e) => setTreatmentSummary(e.target.value)}
                placeholder="예: 저자극 세라마이드 수분 팩 + 목·쇄골 림프 이완 40분"
                className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold">고객 전달용 맞춤 홈케어 권고사항</label>
              <textarea
                rows={3}
                required
                value={customAdvice}
                onChange={(e) => setCustomAdvice(e.target.value)}
                placeholder="고객 앱 상담 화면에 즉시 전송됩니다."
                className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#2F5D50] text-white py-2.5 font-semibold hover:bg-[#24483E]"
            >
              {saving ? '발행 중...' : '고객 화면으로 상담 코멘트 발행'}
            </button>
          </form>

          <div className="space-y-2 pt-2 border-t border-[#F2ECE1]">
            <h3 className="text-xs font-bold text-[#1F2421]">발행 이력 ({notes.length}건)</h3>
            {notes.map((n) => (
              <div
                key={n.id}
                className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 text-xs space-y-1"
              >
                <p className="font-bold text-[#2F5D50]">
                  {n.visit_date} · {n.treatment_summary}
                </p>
                <p className="text-[#1F2421] leading-relaxed">{n.custom_advice}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

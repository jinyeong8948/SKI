'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  AlertCircle,
  Ban,
  Camera,
  CheckCircle2,
  Droplets,
  FlaskConical,
  GitCompare,
  Hand,
  ShieldCheck,
  Sparkles,
  Sun,
  Utensils,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SKIN_TYPE_CODES } from '@/domain/constants/seed-data';
import type {
  AssessmentRecord,
  EightTabReport,
  MatchedProduct,
  SkinTypeMaster,
} from '@/domain/types';
import { MedicalDisclaimerBanner } from '@/components/shared/MedicalDisclaimerBanner';
import { SkinTypeBadge } from '@/components/shared/SkinTypeBadge';
import { VerbalDisclosureBanner } from '@/components/shared/VerbalDisclosureBanner';
import { useIsClient } from '@/components/shared/useIsClient';

type TabKey =
  | 'lifestyle'
  | 'exfoliation'
  | 'diet'
  | 'water'
  | 'massage'
  | 'ingredients'
  | 'stop_products'
  | 'avoid_habits';

const TAB_ITEMS: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'lifestyle', label: '생활습관', icon: Sun },
  { key: 'exfoliation', label: '각질제거', icon: Sparkles },
  { key: 'diet', label: '식습관', icon: Utensils },
  { key: 'water', label: '수분섭취', icon: Droplets },
  { key: 'massage', label: '셀프마사지', icon: Hand },
  { key: 'ingredients', label: '성분·제품', icon: FlaskConical },
  { key: 'stop_products', label: '중단할 제품', icon: Ban },
  { key: 'avoid_habits', label: '조심할 습관', icon: AlertCircle },
];

export function ReportClient({
  assessment,
  report,
  skinTypes,
  showVerbalDisclosure,
}: {
  assessment: AssessmentRecord;
  report: EightTabReport;
  skinTypes: SkinTypeMaster[];
  showVerbalDisclosure: boolean;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>('lifestyle');
  const [selectedProduct, setSelectedProduct] = useState<MatchedProduct | null>(null);
  const [checkedStopIdx, setCheckedStopIdx] = useState<number[]>([]);
  const mounted = useIsClient();

  const skinMap = new Map(skinTypes.map((s) => [s.code, s]));
  const selectedSet = new Set(assessment.result_skin_types_json);

  const chartData = SKIN_TYPE_CODES.map((code) => ({
    code,
    name: skinMap.get(code)?.name ?? code,
    score: assessment.computed_scores_json[code],
    selected: selectedSet.has(code),
  }));

  const toggleStopItem = (idx: number) => {
    setCheckedStopIdx((curr) =>
      curr.includes(idx) ? curr.filter((x) => x !== idx) : [...curr, idx]
    );
  };

  return (
    <div className="space-y-4">
      {/* 상단 의료 면책 & 급성 이상 반응 경고 배너 */}
      <MedicalDisclaimerBanner urgent={report.acuteMedicalAlert} />

      {/* 비공개 임신·수유 고객 구두 고지 안내 */}
      {showVerbalDisclosure && <VerbalDisclosureBanner />}

      {/* 결과 요약 헤더 카드 */}
      <section className="hanji-card rounded-3xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold text-[#2F5D50]">
              진단 일자 · {new Date(assessment.created_at).toLocaleDateString('ko-KR')} (
              {assessment.weight_version})
            </p>
            <h1 className="font-editorial text-xl font-bold text-[#1F2421] mt-0.5">
              {report.primaryType.name} ({report.primaryType.subtitle})
            </h1>
          </div>
          <Link
            href="/report/compare"
            className="shrink-0 inline-flex items-center gap-1 rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-2.5 py-1.5 text-[11px] font-semibold text-[#1F2421]"
          >
            <GitCompare className="w-3.5 h-3.5 text-[#2F5D50]" />
            1:1 비교
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {report.selectedTypes.map((t, idx) => (
            <SkinTypeBadge key={t.code} code={t.code} name={t.name} rank={idx + 1} />
          ))}
        </div>

        {report.hormonalOverlaySummary && (
          <div className="rounded-xl bg-[#F9EAE4] border border-[#EAC3B4] px-3.5 py-2.5 text-xs font-medium text-[#6B331E]">
            호르몬·생애주기 연동: {report.hormonalOverlaySummary}
          </div>
        )}

        {report.safetyAlertMessage && (
          <div className="rounded-xl bg-[#FEF3F2] border border-[#FECDCA] px-3.5 py-2.5 text-xs text-[#912018] leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#B42318]" />
            <span>{report.safetyAlertMessage}</span>
          </div>
        )}

        <p className="text-xs text-[#5C645E] leading-relaxed">
          {report.primaryType.description}
        </p>

        {/* 8대 피부 타입 정규화 점수 차트 */}
        <div className="pt-2 border-t border-[#E5DEC9]">
          <p className="text-xs font-bold text-[#1F2421] mb-2">
            8대 피부 타입 정규화 지수 (0~100점)
          </p>
          <div className="h-[200px] w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" vertical={false} />
                  <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#5C645E' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#5C645E' }} />
                  <Tooltip
                    formatter={(value) => [`${value}점`, '정규화 점수']}
                    labelFormatter={(code) => {
                      const found = chartData.find((d) => d.code === code);
                      return found ? `${found.code} ${found.name}` : String(code);
                    }}
                  />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.code}
                        fill={entry.selected ? '#2F5D50' : '#D5CFC0'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-xl bg-[#FAF7F2] animate-pulse" />
            )}
          </div>
        </div>
      </section>

      {/* 8대 솔루션 탭 네비게이션 (2x4 Grid) */}
      <section className="space-y-3">
        <div
          role="tablist"
          aria-label="8대 맞춤형 솔루션 탭"
          className="grid grid-cols-4 gap-1.5"
        >
          {TAB_ITEMS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-xl border px-1.5 py-2.5 flex flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                  active
                    ? 'border-[#2F5D50] bg-[#2F5D50] text-white font-semibold'
                    : 'border-[#E5DEC9] bg-white text-[#5C645E] hover:bg-[#FAF7F2]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 탭 패널 본문 */}
        <div role="tabpanel" className="hanji-card rounded-2xl p-5 space-y-4">
          {activeTab === 'lifestyle' && (
            <div className="space-y-3">
              <h2 className="font-editorial text-base font-bold">1. 맞춤 생활습관 가이드</h2>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3">
                  <p className="text-[10px] text-[#5C645E]">권장 세안 수온</p>
                  <p className="font-semibold text-[#1F2421] mt-0.5">
                    {report.tabs.lifestyle.washTemp}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3">
                  <p className="text-[10px] text-[#5C645E]">권장 실내 습도</p>
                  <p className="font-semibold text-[#1F2421] mt-0.5">
                    {report.tabs.lifestyle.humidityTarget}
                  </p>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-[#1F2421] leading-relaxed">
                {report.tabs.lifestyle.bullets.map((b, i) => (
                  <li key={i} className="rounded-xl bg-[#FAF7F2] p-3 border border-[#E5DEC9]">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'exfoliation' && (
            <div className="space-y-3">
              <h2 className="font-editorial text-base font-bold">
                2. 각질제거 주기 및 안전 방법
              </h2>
              {report.tabs.exfoliation.safetyBadgeText && (
                <div className="rounded-xl bg-[#FEF3F2] border border-[#FECDCA] px-3 py-2 text-xs font-semibold text-[#B42318]">
                  {report.tabs.exfoliation.safetyBadgeText}
                </div>
              )}
              <div className="rounded-xl bg-[#E5EFEA] px-3.5 py-2.5 text-xs font-semibold text-[#2F5D50]">
                권장 주기: {report.tabs.exfoliation.recommendedCycle}
              </div>
              <p className="text-xs text-[#1F2421] leading-relaxed">
                {report.tabs.exfoliation.summary}
              </p>
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#B42318]">비권장 각질 관리 방식</p>
                <ul className="list-disc pl-4 text-xs text-[#5C645E] space-y-1">
                  {report.tabs.exfoliation.avoidMethods.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'diet' && (
            <div className="space-y-3">
              <h2 className="font-editorial text-base font-bold">3. 체질·상태별 식습관 가이드</h2>
              <p className="text-xs text-[#1F2421] leading-relaxed">
                {report.tabs.diet.summary}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#E5EFEA]/60 border border-[#C6DDD1] p-3 space-y-1.5">
                  <p className="text-xs font-bold text-[#2F5D50]">권장 식재료</p>
                  <div className="flex flex-wrap gap-1.5">
                    {report.tabs.diet.beneficialFoods.map((f) => (
                      <span
                        key={f}
                        className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F9EAE4]/70 border border-[#EAC3B4] p-3 space-y-1.5">
                  <p className="text-xs font-bold text-[#B85D3B]">주의·제한 음식</p>
                  <div className="flex flex-wrap gap-1.5">
                    {report.tabs.diet.limitFoods.map((f) => (
                      <span
                        key={f}
                        className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#8E3F22]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              {report.tabs.diet.extraNotes.length > 0 && (
                <ul className="space-y-1.5">
                  {report.tabs.diet.extraNotes.map((n, i) => (
                    <li
                      key={i}
                      className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 text-xs text-[#1F2421]"
                    >
                      {n}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === 'water' && (
            <div className="space-y-3">
              <h2 className="font-editorial text-base font-bold">4. 맞춤형 수분 섭취 솔루션</h2>
              <div className="rounded-2xl bg-[#E5EFEA] p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-[#2F5D50] font-semibold">일일 권장 목표량</p>
                  <p className="text-2xl font-bold text-[#1F2421]">
                    {report.tabs.water.dailyTargetMl.toLocaleString()}ml
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-[#2F5D50]">
                    약 {report.tabs.water.dailyCups}컵 (200ml 기준)
                  </p>
                  <p className="text-[11px] text-[#5C645E]">미온수 소량 빈번 섭취</p>
                </div>
              </div>
              <p className="text-xs text-[#1F2421] leading-relaxed">
                {report.tabs.water.drinkingMethod}
              </p>
              {report.tabs.water.extraNotes.map((n, i) => (
                <p
                  key={i}
                  className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 text-xs text-[#5C645E]"
                >
                  {n}
                </p>
              ))}
            </div>
          )}

          {activeTab === 'massage' && (
            <div className="space-y-3">
              <h2 className="font-editorial text-base font-bold">5. 셀프 마사지 가이드</h2>
              {report.tabs.massage.safetyBadgeText && (
                <div className="rounded-xl bg-[#FEF3F2] border border-[#FECDCA] px-3 py-2 text-xs font-semibold text-[#B42318]">
                  {report.tabs.massage.safetyBadgeText}
                </div>
              )}
              <p className="text-xs text-[#1F2421] leading-relaxed">
                {report.tabs.massage.summary}
              </p>
              <ol className="space-y-2">
                {report.tabs.massage.steps.map((s, i) => (
                  <li
                    key={i}
                    className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 text-xs text-[#1F2421]"
                  >
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {activeTab === 'ingredients' && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-editorial text-base font-bold">
                  6. 필요 성분 분석 & 중립 DB 제품 매칭
                </h2>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#E5EFEA] px-2.5 py-1 text-[10px] font-semibold text-[#2F5D50]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  2중 안전 필터링 완료
                </span>
              </div>

              {/* 2중 Hard Blacklist 배지 박스 */}
              <div className="rounded-xl bg-[#FEF3F2] border border-[#FECDCA] p-3 space-y-1.5 text-xs">
                <p className="font-bold text-[#B42318]">
                  2중 Hard Blacklist 차단 현황 · 금기/알러지 제품{' '}
                  {report.tabs.ingredientsProducts.excludedProductCount}종 완전 배제
                </p>
                {report.tabs.ingredientsProducts.blacklist.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {report.tabs.ingredientsProducts.blacklist.map((b) => (
                      <span
                        key={b.normalizedKey}
                        className="rounded-full bg-white border border-[#FECDCA] px-2 py-0.5 text-[11px] font-medium text-[#912018]"
                      >
                        ✕ {b.ingredientName}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-[#5C645E]">
                    현재 등록된 알러지·임신 금기 차단 성분이 없습니다.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 space-y-1.5">
                  <p className="font-bold text-[#2F5D50]">권장 핵심 성분</p>
                  <p className="text-[11px] text-[#5C645E]">
                    {report.tabs.ingredientsProducts.recommendedIngredients.join(', ')}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 space-y-1.5">
                  <p className="font-bold text-[#B85D3B]">주의·회피 성분</p>
                  <p className="text-[11px] text-[#5C645E]">
                    {report.tabs.ingredientsProducts.avoidIngredients.join(', ')}
                  </p>
                </div>
              </div>

              {/* 매칭된 제품 카드 리스트 */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#1F2421]">
                  성분 적합도 기반 추천 ({report.tabs.ingredientsProducts.matchedProducts.length}종)
                </p>
                {report.tabs.ingredientsProducts.matchedProducts.slice(0, 8).map((item) => (
                  <button
                    key={item.product.id}
                    type="button"
                    onClick={() => setSelectedProduct(item)}
                    className="w-full text-left rounded-xl border border-[#E5DEC9] bg-white hover:bg-[#FAF7F2] p-3.5 space-y-1.5 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold text-[#5C645E]">
                          {item.product.category} · {item.product.texture}
                        </span>
                        <h3 className="text-sm font-bold text-[#1F2421]">{item.product.name}</h3>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#2F5D50] text-white px-2.5 py-0.5 text-xs font-bold">
                        {item.matchScore}점
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.product.is_shop_available && (
                        <span className="rounded-full bg-[#E5EFEA] text-[#2F5D50] px-2 py-0.5 text-[10px] font-semibold">
                          샵 비치 제품
                        </span>
                      )}
                      <span className="rounded-full bg-[#FAF7F2] border border-[#E5DEC9] px-2 py-0.5 text-[10px] text-[#5C645E]">
                        안전성 검증 완료
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5C645E]">
                      {item.reasons.join(' · ')}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'stop_products' && (
            <div className="space-y-3.5">
              <h2 className="font-editorial text-base font-bold">
                7. 중단할 제품 점검 체크리스트
              </h2>
              {report.tabs.stopProducts.unknownProductsHint && (
                <div className="rounded-xl bg-[#E5EFEA] p-3 text-xs text-[#2F5D50]">
                  제품명/성분을 모름으로 건너뛰셨더라도 화장대 앞에서 제품 제형과 뒷면 라벨
                  키워드만으로 즉시 점검할 수 있습니다.
                </div>
              )}
              <p className="text-xs text-[#5C645E] leading-relaxed">
                {report.tabs.stopProducts.summary}
              </p>

              <div className="space-y-2.5">
                {report.tabs.stopProducts.items.map((item, idx) => {
                  const checked = checkedStopIdx.includes(idx);
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleStopItem(idx)}
                      role="checkbox"
                      aria-checked={checked}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleStopItem(idx);
                        }
                      }}
                      className={`rounded-xl border p-3.5 space-y-1.5 cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#2F5D50] bg-[#E5EFEA]/50'
                          : 'border-[#E5DEC9] bg-[#FAF7F2]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              checked ? 'text-[#2F5D50]' : 'text-[#A0A8A2]'
                            }`}
                          />
                          <span className="text-xs font-bold text-[#1F2421]">
                            [{item.category}] {item.textureOrFeel}
                          </span>
                        </div>
                        {item.priority === 'critical' && (
                          <span className="shrink-0 rounded-full bg-[#FEF3F2] text-[#B42318] px-2 py-0.5 text-[10px] font-semibold">
                            필수 점검
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#5C645E] pl-6">{item.reason}</p>
                      <div className="flex flex-wrap gap-1 pl-6 pt-0.5">
                        {item.labelKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-md bg-white border border-[#E5DEC9] px-2 py-0.5 text-[10px] font-medium text-[#B42318]"
                          >
                            라벨 확인: {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#E5DEC9]">
                <Link
                  href="/mypage#routine-photos"
                  className="inline-flex items-center justify-center gap-2 w-full rounded-xl border border-[#2F5D50] bg-white text-[#2F5D50] py-3 text-xs font-semibold hover:bg-[#E5EFEA]"
                >
                  <Camera className="w-4 h-4" />
                  내 화장품/전성분 사진 보관하기 (선택)
                </Link>
              </div>
            </div>
          )}

          {activeTab === 'avoid_habits' && (
            <div className="space-y-3">
              <h2 className="font-editorial text-base font-bold">
                8. 조심할 생활습관 (Don&apos;t List)
              </h2>
              <p className="text-xs text-[#5C645E] leading-relaxed">
                {report.tabs.avoidHabits.summary}
              </p>
              <div className="space-y-2.5">
                {report.tabs.avoidHabits.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#EAC3B4] bg-[#F9EAE4]/60 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#8E3F22]">{item.title}</p>
                      <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#B85D3B]">
                        {item.sourceTag}
                      </span>
                    </div>
                    <p className="text-xs text-[#562716] leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 하단 의료 면책 고지 */}
      <MedicalDisclaimerBanner />

      {/* 제품 상세 모달 */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1F2421]/50 flex items-end sm:items-center justify-center p-3"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-4 border border-[#E5DEC9] shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-[#2F5D50]">
                  {selectedProduct.product.brand} · {selectedProduct.product.category} (
                  {selectedProduct.product.texture})
                </p>
                <h3 className="font-editorial text-lg font-bold text-[#1F2421]">
                  {selectedProduct.product.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setSelectedProduct(null)}
                className="rounded-full p-1 hover:bg-[#FAF7F2]"
              >
                <X className="w-5 h-5 text-[#5C645E]" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#2F5D50] text-white px-3 py-1 text-xs font-bold">
                성분 적합도 {selectedProduct.matchScore}점
              </span>
              {selectedProduct.product.is_shop_available && (
                <span className="rounded-full bg-[#E5EFEA] text-[#2F5D50] px-3 py-1 text-xs font-semibold">
                  샵 비치 제품
                </span>
              )}
              <span className="rounded-full bg-[#E5EFEA] text-[#2F5D50] px-3 py-1 text-xs font-semibold">
                Hard Blacklist 통과
              </span>
            </div>

            <p className="text-xs text-[#1F2421] leading-relaxed">
              {selectedProduct.product.neutral_notes}
            </p>

            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#1F2421]">주요 전성분 구성</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedProduct.product.ingredients_json.map((ing) => (
                  <span
                    key={ing}
                    className="rounded-full bg-[#FAF7F2] border border-[#E5DEC9] px-2.5 py-0.5 text-[11px] text-[#1F2421]"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold text-[#2F5D50]">객관적 매칭 근거</p>
              <ul className="list-disc pl-4 text-xs text-[#5C645E] space-y-1">
                {selectedProduct.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="w-full rounded-xl bg-[#2F5D50] text-white py-2.5 text-xs font-semibold"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

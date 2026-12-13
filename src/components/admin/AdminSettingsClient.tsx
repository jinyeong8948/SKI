'use client';

import { useState } from 'react';
import { Save, SlidersHorizontal } from 'lucide-react';
import type {
  ScoringWeightsConfig,
  ScoringWeightsRecord,
  SkinTypeCode,
  SkinTypeMaster,
} from '@/domain/types';

export function AdminSettingsClient({
  initialSkinTypes,
  initialWeights,
}: {
  initialSkinTypes: SkinTypeMaster[];
  initialWeights: ScoringWeightsRecord;
}) {
  const [skinTypes, setSkinTypes] = useState<SkinTypeMaster[]>(initialSkinTypes);
  const [selectedCode, setSelectedCode] = useState<SkinTypeCode>('T1');
  const [weights, setWeights] = useState<ScoringWeightsConfig>(
    initialWeights.weights_json
  );
  const [activeVersion, setActiveVersion] = useState(initialWeights.version);
  const [nextVersionLabel, setNextVersionLabel] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const currentType = skinTypes.find((s) => s.code === selectedCode) ?? skinTypes[0];

  const updateCurrentTypeField = (field: keyof SkinTypeMaster, value: string) => {
    setSkinTypes((prev) =>
      prev.map((s) => (s.code === selectedCode ? { ...s, [field]: value } : s))
    );
  };

  const handleSaveSkinType = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/skin-types', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentType),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || '가이드 저장 실패');
        return;
      }
      setMessage(`${currentType.code} (${currentType.name}) 8대 솔루션 가이드가 업데이트되었습니다.`);
    } finally {
      setSaving(false);
    }
  };

  const weightSumPct = Math.round(
    (weights.constitutionWeight +
      weights.symptomWeight +
      weights.lifestyleEnvHormoneWeight) *
      100
  );

  const handleSaveWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    if (weightSumPct !== 100) {
      setMessage(`3대 가중치 합계는 100%여야 합니다 (현재 ${weightSumPct}%).`);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/scoring-weights', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...weights,
          version: nextVersionLabel || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || '가중치 저장 실패');
        return;
      }
      setActiveVersion(data.activeWeights.version);
      setNextVersionLabel('');
      setMessage(`새 판별 가중치 버전(${data.activeWeights.version})이 활성화되었습니다.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-editorial text-2xl font-bold text-[#1F2421]">
          8대 피부 타입 가이드 & 판별 가중치 설정
        </h1>
        <p className="text-xs text-[#5C645E] mt-0.5">
          피부 타입별 8대 처방 텍스트(임신·수유 안전 대체 포함)와 판별 엔진 가중치를 실시간 관리합니다.
        </p>
      </div>

      {message && (
        <p className="rounded-xl bg-[#E5EFEA] px-3.5 py-2.5 text-xs font-medium text-[#2F5D50]">
          {message}
        </p>
      )}

      {/* 판별 엔진 가중치 조정 */}
      <form onSubmit={handleSaveWeights} className="hanji-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#2F5D50]">
            <SlidersHorizontal className="w-4 h-4" />
            <h2 className="font-editorial text-base font-bold text-[#1F2421]">
              판별 엔진 가중치 조정 (현재 활성: {activeVersion})
            </h2>
          </div>
          <span
            className={`text-xs font-bold ${
              weightSumPct === 100 ? 'text-[#2F5D50]' : 'text-[#B42318]'
            }`}
          >
            합계 {weightSumPct}%
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold">체질 기저 가중치</label>
            <input
              type="number"
              step={0.05}
              min={0.1}
              max={0.8}
              value={weights.constitutionWeight}
              onChange={(e) =>
                setWeights((w) => ({
                  ...w,
                  constitutionWeight: Number(e.target.value),
                }))
              }
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold">증상·자가진단 가중치</label>
            <input
              type="number"
              step={0.05}
              min={0.1}
              max={0.8}
              value={weights.symptomWeight}
              onChange={(e) =>
                setWeights((w) => ({ ...w, symptomWeight: Number(e.target.value) }))
              }
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold">생활·환경·호르몬 가중치</label>
            <input
              type="number"
              step={0.05}
              min={0.1}
              max={0.8}
              value={weights.lifestyleEnvHormoneWeight}
              onChange={(e) =>
                setWeights((w) => ({
                  ...w,
                  lifestyleEnvHormoneWeight: Number(e.target.value),
                }))
              }
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold">복합 타입 최소 점수 기준</label>
            <input
              type="number"
              min={30}
              max={90}
              value={weights.multiTypeThreshold}
              onChange={(e) =>
                setWeights((w) => ({
                  ...w,
                  multiTypeThreshold: Number(e.target.value),
                }))
              }
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold">1순위 대비 최대 허용 편차</label>
            <input
              type="number"
              min={5}
              max={40}
              value={weights.multiTypeGap}
              onChange={(e) =>
                setWeights((w) => ({ ...w, multiTypeGap: Number(e.target.value) }))
              }
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold">새 버전명 (선택)</label>
            <input
              type="text"
              value={nextVersionLabel}
              onChange={(e) => setNextVersionLabel(e.target.value)}
              placeholder="예: v2.1.0"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F5D50] text-white px-4 py-2.5 text-xs font-semibold hover:bg-[#24483E]"
        >
          <Save className="w-4 h-4" />
          가중치 새 버전 발행
        </button>
      </form>

      {/* 8대 피부 타입별 8대 가이드 문구 편집 */}
      <form onSubmit={handleSaveSkinType} className="hanji-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {skinTypes.map((st) => (
            <button
              key={st.code}
              type="button"
              onClick={() => setSelectedCode(st.code)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                selectedCode === st.code
                  ? 'border-[#2F5D50] bg-[#2F5D50] text-white'
                  : 'border-[#E5DEC9] bg-white text-[#5C645E]'
              }`}
            >
              {st.code} {st.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {(
            [
              ['lifestyle_guide', '생활습관 가이드'],
              ['exfoliation_guide', '각질제거 가이드'],
              ['diet_guide', '식습관 가이드'],
              ['water_guide', '수분 섭취 가이드'],
              ['massage_guide', '셀프 마사지 가이드'],
              ['pregnancy_safe_massage_guide', '임신·수유 안전 마사지 대체 가이드'],
              ['pregnancy_safe_exfoliation_guide', '임신·수유 안전 각질 대체 가이드'],
              ['stop_products_guide', '중단할 제품 체크 가이드'],
              ['avoid_habits_guide', '조심할 생활습관 가이드'],
            ] as Array<[keyof SkinTypeMaster, string]>
          ).map(([field, label]) => (
            <div key={field} className="space-y-1">
              <label className="font-semibold text-[#1F2421]">{label}</label>
              <textarea
                rows={3}
                value={String(currentType[field] ?? '')}
                onChange={(e) => updateCurrentTypeField(field, e.target.value)}
                className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F5D50] text-white px-5 py-2.5 text-xs font-semibold hover:bg-[#24483E]"
        >
          <Save className="w-4 h-4" />
          {currentType.code} 가이드 저장
        </button>
      </form>
    </div>
  );
}

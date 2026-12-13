'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Activity,
  CalendarClock,
  Camera,
  CheckCircle2,
  Flame,
  Layers,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CYCLE_LABELS, estimateCyclePhase, isMenopauseActive } from '@/domain/scoring/hormonal';
import type {
  AssessmentRecord,
  CyclePhase,
  ReassessmentTriggerResult,
  UserHormonalProfile,
} from '@/domain/types';
import type { ImprovementLogWithUrl } from '@/lib/data/repository';
import { useIsClient } from '@/components/shared/useIsClient';

const CYCLE_COLORS: Record<string, string> = {
  menstrual: 'rgba(180, 35, 24, 0.12)',
  follicular: 'rgba(47, 93, 80, 0.12)',
  ovulation: 'rgba(184, 93, 59, 0.14)',
  luteal: 'rgba(217, 119, 6, 0.14)',
  irregular: 'rgba(107, 114, 128, 0.10)',
};

export function TrackerClient({
  initialLogs,
  latestAssessment,
  hormonalProfile,
  reassessment,
}: {
  initialLogs: ImprovementLogWithUrl[];
  latestAssessment: AssessmentRecord | null;
  hormonalProfile: UserHormonalProfile | null;
  reassessment: ReassessmentTriggerResult;
}) {
  const [logs, setLogs] = useState<ImprovementLogWithUrl[]>(initialLogs);
  const [showCycleOverlay, setShowCycleOverlay] = useState(true);
  const mounted = useIsClient();

  const menopauseActive = isMenopauseActive(hormonalProfile?.menopause_status);

  const prefilledCycle: CyclePhase = (() => {
    if (hormonalProfile?.last_period_start_date) {
      const est = estimateCyclePhase(
        hormonalProfile.last_period_start_date,
        hormonalProfile.avg_cycle_days ?? 28
      );
      if (est !== 'none') return est;
    }
    return hormonalProfile?.cycle_phase ?? 'none';
  })();

  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [moisture, setMoisture] = useState(3);
  const [redness, setRedness] = useState(3);
  const [breakouts, setBreakouts] = useState(3);
  const [textureElasticity, setTextureElasticity] = useState(3);
  const [hotFlashScore, setHotFlashScore] = useState<number>(3);
  const [cycleTag, setCycleTag] = useState<CyclePhase>(prefilledCycle);
  const [habits, setHabits] = useState({
    water_goal: true,
    lukewarm_wash: true,
    sleep_before_midnight: false,
    barrier_care: true,
  });
  const [memo, setMemo] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  if (!latestAssessment) {
    return (
      <div className="hanji-card rounded-2xl p-6 text-center space-y-3">
        <Activity className="w-8 h-8 text-[#2F5D50] mx-auto" />
        <h1 className="font-editorial text-lg font-bold">피부 개선 트래커</h1>
        <p className="text-xs text-[#5C645E]">
          체질·피부 진단을 완료하시면 호전도 체크인 및 생리주기 오버레이 그래프가 활성화됩니다.
        </p>
        <Link
          href="/assessment"
          className="inline-flex rounded-xl bg-[#2F5D50] text-white px-5 py-2.5 text-xs font-semibold"
        >
          4단계 진단 시작하기
        </Link>
      </div>
    );
  }

  const chartData = logs.map((l) => ({
    date: l.log_date.slice(5),
    fullDate: l.log_date,
    수분감: l.condition_scores_json.moisture,
    붉은기안정: l.condition_scores_json.redness,
    트러블안정: l.condition_scores_json.breakouts,
    결탄력: l.condition_scores_json.texture_elasticity,
    상열감: l.hot_flash_score ?? undefined,
    cyclePhase: l.cycle_phase_tag,
  }));

  // Compute contiguous reference areas for cycle phases
  const cycleBands: Array<{
    x1: string;
    x2: string;
    phase: string;
    fill: string;
  }> = [];
  if (showCycleOverlay && chartData.length > 0) {
    let i = 0;
    while (i < chartData.length) {
      const phase = chartData[i].cyclePhase;
      if (phase && phase !== 'none' && CYCLE_COLORS[phase]) {
        let j = i;
        while (j + 1 < chartData.length && chartData[j + 1].cyclePhase === phase) {
          j++;
        }
        cycleBands.push({
          x1: chartData[i].date,
          x2: chartData[j].date,
          phase,
          fill: CYCLE_COLORS[phase],
        });
        i = j + 1;
      } else {
        i++;
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    try {
      const payload = {
        assessmentId: latestAssessment.id,
        logDate,
        conditionScores: {
          moisture,
          redness,
          breakouts,
          texture_elasticity: textureElasticity,
        },
        hotFlashScore: menopauseActive ? hotFlashScore : null,
        habitChecks: habits,
        cyclePhaseTag: cycleTag,
        memo,
      };

      const formData = new FormData();
      formData.append('payload', JSON.stringify(payload));
      if (photoFile) {
        formData.append('file', photoFile);
      }

      const res = await fetch('/api/tracker', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || '저장에 실패했습니다.');
        return;
      }
      setLogs((prev) =>
        [...prev, data.log].sort((a, b) => a.log_date.localeCompare(b.log_date))
      );
      setMemo('');
      setPhotoFile(null);
      setFeedback('오늘 피부 컨디션 체크인이 기록되었습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {reassessment.shouldPrompt && (
        <div className="rounded-2xl border border-[#DFC79F] bg-[#FFF8EB] p-3.5 flex items-center justify-between gap-2">
          <div className="flex items-start gap-2">
            <CalendarClock className="w-4 h-4 text-[#B85D3B] shrink-0 mt-0.5" />
            <p className="text-xs text-[#8E3F22] font-medium">
              {reassessment.reasons[0]?.label} 시점입니다.
            </p>
          </div>
          <Link
            href="/assessment"
            className="shrink-0 rounded-lg bg-[#B85D3B] text-white px-3 py-1.5 text-[11px] font-semibold"
          >
            재진단
          </Link>
        </div>
      )}

      {/* 시계열 차트 + 생리주기 ReferenceArea 오버레이 */}
      <section className="hanji-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-editorial text-base font-bold text-[#1F2421]">
              피부 개선도 & 주기 오버레이
            </h1>
            <p className="text-[11px] text-[#5C645E]">
              5점 척도 추이 (점수가 높을수록 양호 · 상열감은 별도 표기)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCycleOverlay((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              showCycleOverlay
                ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50]'
                : 'border-[#E5DEC9] bg-white text-[#5C645E]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            주기 오버레이 {showCycleOverlay ? 'ON' : 'OFF'}
          </button>
        </div>

        {showCycleOverlay && (
          <div className="flex flex-wrap gap-2 text-[10px] text-[#5C645E]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#B42318]/20 inline-block" /> 생리 중
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#2F5D50]/20 inline-block" /> 여포기
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#B85D3B]/20 inline-block" /> 배란기
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#D97706]/20 inline-block" /> 황체기
            </span>
          </div>
        )}

        <div className="h-[240px] w-full">
          {mounted && chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" />
                {cycleBands.map((band, idx) => (
                  <ReferenceArea
                    key={idx}
                    x1={band.x1}
                    x2={band.x2}
                    fill={band.fill}
                    strokeOpacity={0}
                  />
                ))}
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5C645E' }} />
                <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="수분감"
                  stroke="#2F5D50"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="붉은기안정"
                  stroke="#B85D3B"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="결탄력"
                  stroke="#5C645E"
                  strokeWidth={1.8}
                  dot={{ r: 2.5 }}
                />
                {menopauseActive && (
                  <Line
                    type="monotone"
                    dataKey="상열감"
                    stroke="#B42318"
                    strokeDasharray="4 4"
                    strokeWidth={2}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full rounded-xl bg-[#FAF7F2] flex items-center justify-center text-xs text-[#5C645E]">
              {mounted ? '첫 체크인을 기록하면 추이 그래프가 표시됩니다.' : '차트 불러오는 중...'}
            </div>
          )}
        </div>
      </section>

      {/* 오늘의 상태 체크인 입력 폼 */}
      <form onSubmit={handleSubmit} className="hanji-card rounded-2xl p-4 space-y-4">
        <h2 className="font-editorial text-base font-bold text-[#1F2421]">
          오늘 피부 컨디션 체크인
        </h2>

        {feedback && (
          <p className="rounded-xl bg-[#E5EFEA] text-[#2F5D50] px-3 py-2 text-xs font-medium">
            {feedback}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-[#5C645E]">기록 날짜</label>
            <input
              type="date"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2 text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-[#5C645E]">
              주기 태그 (자동 프리필)
            </label>
            <select
              value={cycleTag}
              onChange={(e) => setCycleTag(e.target.value as CyclePhase)}
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2 text-xs"
            >
              {(Object.keys(CYCLE_LABELS) as CyclePhase[]).map((k) => (
                <option key={k} value={k}>
                  {CYCLE_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 5점 척도 4종 */}
        <div className="space-y-3">
          {[
            { label: '수분감 (촉촉함)', value: moisture, setter: setMoisture },
            { label: '붉은기 진정 (안정감)', value: redness, setter: setRedness },
            { label: '면포/트러블 진정', value: breakouts, setter: setBreakouts },
            { label: '피부결·탄력감', value: textureElasticity, setter: setTextureElasticity },
          ].map((scale) => (
            <div key={scale.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[#1F2421]">{scale.label}</span>
                <span className="font-bold text-[#2F5D50]">{scale.value} / 5</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => scale.setter(n)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold ${
                      scale.value === n
                        ? 'border-[#2F5D50] bg-[#2F5D50] text-white'
                        : 'border-[#E5DEC9] bg-white text-[#5C645E]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* 갱년기 활성 고객 한정 안면 상열·홍조 5점 척도 */}
          {menopauseActive && (
            <div
              data-testid="menopause-hot-flash-scale"
              className="rounded-xl border border-[#F4C7B8] bg-[#F9EAE4]/60 p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-[#B85D3B]">
                  <Flame className="w-3.5 h-3.5 shrink-0" />
                  [갱년기 전용] 안면 상열·홍조 강도 (1~5)
                </span>
                <span className="shrink-0 whitespace-nowrap font-bold text-[#B85D3B]">
                  {hotFlashScore} / 5
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setHotFlashScore(n)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold ${
                      hotFlashScore === n
                        ? 'border-[#B85D3B] bg-[#B85D3B] text-white'
                        : 'border-[#E5DEC9] bg-white text-[#8E3F22]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 일일 홈케어 미션 체크리스트 */}
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-[#1F2421]">일일 홈케어 실천 체크</p>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ['water_goal', '권장 수분 섭취 달성'],
                ['lukewarm_wash', '미온수 저자극 세안'],
                ['sleep_before_midnight', '자정 이전 취침'],
                ['barrier_care', '장벽 진정 보습 레이어링'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-2.5 py-2 flex items-center gap-2 text-[11px] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={habits[key]}
                  onChange={(e) =>
                    setHabits((h) => ({ ...h, [key]: e.target.checked }))
                  }
                  className="accent-[#2F5D50]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#1F2421]">메모 (선택)</label>
          <textarea
            rows={2}
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="오늘 피부 반응이나 특이사항을 기록하세요"
            className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F5D50] cursor-pointer">
            <Camera className="w-4 h-4" />
            <span>피부 상태 기록 사진 첨부 (선택 · 비공개 버킷)</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>
          {photoFile && (
            <p className="text-[11px] text-[#5C645E]">선택된 파일: {photoFile.name}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-[#2F5D50] text-white py-3 text-xs font-semibold hover:bg-[#24483E] disabled:opacity-60"
        >
          {saving ? '저장 중...' : '오늘 체크인 저장하기'}
        </button>
      </form>

      {/* 최근 기록 리스트 */}
      <section className="hanji-card rounded-2xl p-4 space-y-2.5">
        <h2 className="font-editorial text-sm font-bold text-[#1F2421]">
          최근 체크인 기록 ({logs.length}건)
        </h2>
        <div className="space-y-2">
          {[...logs].reverse().slice(0, 8).map((l) => (
            <div
              key={l.id}
              className="rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] p-3 text-xs space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1F2421]">{l.log_date}</span>
                <div className="flex items-center gap-1.5">
                  {l.cycle_phase_tag && l.cycle_phase_tag !== 'none' && (
                    <span className="rounded-full bg-white border border-[#E5DEC9] px-2 py-0.5 text-[10px] font-medium text-[#2F5D50]">
                      {CYCLE_LABELS[l.cycle_phase_tag]}
                    </span>
                  )}
                  {l.hot_flash_score !== null && (
                    <span className="rounded-full bg-[#FEF3F2] px-2 py-0.5 text-[10px] font-semibold text-[#B42318]">
                      상열 {l.hot_flash_score}/5
                    </span>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-[#5C645E]">
                수분 {l.condition_scores_json.moisture} · 붉은기{' '}
                {l.condition_scores_json.redness} · 트러블{' '}
                {l.condition_scores_json.breakouts} · 결/탄력{' '}
                {l.condition_scores_json.texture_elasticity}
              </p>
              {l.memo && <p className="text-xs text-[#1F2421]">{l.memo}</p>}
              {l.signedUrl && (
                <div className="pt-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={l.signedUrl}
                    alt="피부 체크인 기록 사진"
                    className="h-24 w-24 object-cover rounded-lg border border-[#E5DEC9]"
                  />
                </div>
              )}
              <div className="flex items-center gap-1 text-[10px] text-[#2F5D50]">
                <CheckCircle2 className="w-3 h-3" />
                <span>
                  미션{' '}
                  {Object.values(l.habit_checks_json).filter(Boolean).length}건 실천
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

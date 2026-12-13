'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { SKIN_TYPE_CODES } from '@/domain/constants/seed-data';
import type { AssessmentRecord, SkinTypeMaster } from '@/domain/types';
import { SkinTypeBadge } from '@/components/shared/SkinTypeBadge';
import { useIsClient } from '@/components/shared/useIsClient';

export function CompareClient({
  assessments,
  skinTypes,
}: {
  assessments: AssessmentRecord[];
  skinTypes: SkinTypeMaster[];
}) {
  const [currentId, setCurrentId] = useState(assessments[0]?.id ?? '');
  const [previousId, setPreviousId] = useState(
    assessments[1]?.id ?? assessments[0]?.id ?? ''
  );
  const mounted = useIsClient();

  if (assessments.length === 0) {
    return (
      <div className="hanji-card rounded-2xl p-6 text-center space-y-3">
        <h1 className="font-editorial text-lg font-bold">비교할 진단 기록이 없습니다</h1>
        <Link
          href="/assessment"
          className="inline-flex rounded-xl bg-[#2F5D50] text-white px-4 py-2.5 text-xs font-semibold"
        >
          첫 진단 시작하기
        </Link>
      </div>
    );
  }

  const current = assessments.find((a) => a.id === currentId) ?? assessments[0];
  const previous = assessments.find((a) => a.id === previousId) ?? assessments[0];
  const skinMap = new Map(skinTypes.map((s) => [s.code, s]));

  const radarData = SKIN_TYPE_CODES.map((code) => ({
    code,
    subject: `${code} ${skinMap.get(code)?.name ?? ''}`,
    이전: previous.computed_scores_json[code],
    현재: current.computed_scores_json[code],
    delta: current.computed_scores_json[code] - previous.computed_scores_json[code],
  }));

  return (
    <div className="space-y-4">
      <div className="hanji-card rounded-2xl p-5 space-y-3">
        <h1 className="font-editorial text-lg font-bold text-[#1F2421]">
          과거 vs 현재 1:1 비교 리포트
        </h1>
        <p className="text-xs text-[#5C645E]">
          서로 다른 시점의 정규화(0~100점) 점수를 8축 레이더 차트로 직접 비교합니다.
        </p>

        {assessments.length < 2 && (
          <div className="rounded-xl bg-[#FFF8EB] border border-[#DFC79F] p-3 text-xs text-[#8E3F22]">
            현재 1건의 진단 기록만 있습니다. 재진단을 완료하면 시점별 변화 그래프가 더욱
            정확해집니다.
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-[#5C645E]">
              기준(과거) 진단
            </label>
            <select
              value={previous.id}
              onChange={(e) => setPreviousId(e.target.value)}
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2 text-xs"
            >
              {assessments.map((a) => (
                <option key={a.id} value={a.id}>
                  {new Date(a.created_at).toLocaleDateString('ko-KR')} ({a.result_skin_types_json.join(', ')})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-[#2F5D50]">
              비교(최신) 진단
            </label>
            <select
              value={current.id}
              onChange={(e) => setCurrentId(e.target.value)}
              className="w-full rounded-xl border border-[#2F5D50] bg-white px-2.5 py-2 text-xs"
            >
              {assessments.map((a) => (
                <option key={a.id} value={a.id}>
                  {new Date(a.created_at).toLocaleDateString('ko-KR')} ({a.result_skin_types_json.join(', ')})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="h-[290px] w-full pt-2">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#E5DEC9" />
                <PolarAngleAxis dataKey="code" tick={{ fontSize: 11, fill: '#1F2421' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar
                  name="이전 진단"
                  dataKey="이전"
                  stroke="#B85D3B"
                  fill="#B85D3B"
                  fillOpacity={0.2}
                />
                <Radar
                  name="현재 진단"
                  dataKey="현재"
                  stroke="#2F5D50"
                  fill="#2F5D50"
                  fillOpacity={0.35}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full rounded-xl bg-[#FAF7F2] animate-pulse" />
          )}
        </div>
      </div>

      <section className="hanji-card rounded-2xl p-5 space-y-3">
        <h2 className="font-editorial text-sm font-bold">도출 피부 타입 변화</h2>
        <div className="space-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#5C645E] w-14">이전:</span>
            {previous.result_skin_types_json.map((c) => (
              <SkinTypeBadge key={c} code={c} name={skinMap.get(c)?.name} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#2F5D50] font-semibold w-14">현재:</span>
            {current.result_skin_types_json.map((c) => (
              <SkinTypeBadge key={c} code={c} name={skinMap.get(c)?.name} />
            ))}
          </div>
        </div>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#E5DEC9] text-[#5C645E]">
                <th className="py-2 text-left font-medium">피부 타입</th>
                <th className="py-2 text-right font-medium">이전</th>
                <th className="py-2 text-right font-medium">현재</th>
                <th className="py-2 text-right font-medium">증감</th>
              </tr>
            </thead>
            <tbody>
              {radarData.map((row) => (
                <tr key={row.code} className="border-b border-[#F2ECE1]">
                  <td className="py-2 font-medium text-[#1F2421]">{row.subject}</td>
                  <td className="py-2 text-right text-[#5C645E]">{row.이전}</td>
                  <td className="py-2 text-right font-semibold text-[#1F2421]">{row.현재}</td>
                  <td
                    className={`py-2 text-right font-bold ${
                      row.delta > 0
                        ? 'text-[#B85D3B]'
                        : row.delta < 0
                          ? 'text-[#2F5D50]'
                          : 'text-[#5C645E]'
                    }`}
                  >
                    {row.delta > 0 ? `+${row.delta}` : row.delta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

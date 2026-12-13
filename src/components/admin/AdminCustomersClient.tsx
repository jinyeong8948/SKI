'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AlertTriangle, Search, ShieldAlert } from 'lucide-react';
import { SKIN_TYPE_CODES } from '@/domain/constants/seed-data';
import type { SkinTypeCode, SkinTypeMaster } from '@/domain/types';
import type { AdminCustomerSummary } from '@/lib/data/repository';
import { SkinTypeBadge } from '@/components/shared/SkinTypeBadge';

export function AdminCustomersClient({
  customers,
  skinTypes,
}: {
  customers: AdminCustomerSummary[];
  skinTypes: SkinTypeMaster[];
}) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<SkinTypeCode | 'ALL'>('ALL');

  const skinMap = new Map(skinTypes.map((s) => [s.code, s]));

  const filtered = customers.filter((c) => {
    const matchesQuery =
      !query.trim() ||
      c.user.name.toLowerCase().includes(query.toLowerCase()) ||
      c.user.email.toLowerCase().includes(query.toLowerCase()) ||
      (c.user.constitution_type ?? '').toLowerCase().includes(query.toLowerCase());

    const matchesType =
      typeFilter === 'ALL' ||
      Boolean(c.latestAssessment?.result_skin_types_json.includes(typeFilter));

    return matchesQuery && matchesType;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl font-bold text-[#1F2421]">
            고객 상담 차트 목록
          </h1>
          <p className="text-xs text-[#5C645E] mt-0.5">
            공유 허용 고객의 임신·수유·갱년기 안전 배지와 피부 타입·알러지 이력을 즉시 확인하세요.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#5C645E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="고객명, 이메일, 체질 검색..."
            className="w-full rounded-xl border border-[#E5DEC9] bg-white pl-9 pr-3 py-2 text-xs"
          />
        </div>
      </div>

      {/* 8대 타입 필터 */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setTypeFilter('ALL')}
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            typeFilter === 'ALL'
              ? 'border-[#2F5D50] bg-[#2F5D50] text-white'
              : 'border-[#E5DEC9] bg-white text-[#5C645E]'
          }`}
        >
          전체 ({customers.length})
        </button>
        {SKIN_TYPE_CODES.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setTypeFilter(code)}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              typeFilter === code
                ? 'border-[#2F5D50] bg-[#2F5D50] text-white'
                : 'border-[#E5DEC9] bg-white text-[#5C645E]'
            }`}
          >
            {code} {skinMap.get(code)?.name}
          </button>
        ))}
      </div>

      {/* 고객 카드 리스트 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {filtered.map((item) => (
          <Link
            key={item.user.id}
            href={`/admin/customers/${item.user.id}`}
            className="hanji-card rounded-2xl p-4 hover:border-[#2F5D50] transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#1F2421]">{item.user.name}</h2>
                  <p className="text-[11px] text-[#5C645E]">
                    {item.user.email} · {item.user.constitution_type ?? '체질 미지정'}
                  </p>
                </div>
                <span className="text-[11px] text-[#5C645E]">
                  최근 내방: {item.lastVisitDate ?? '기록 없음'}
                </span>
              </div>

              {/* 공유 허용된 호르몬 안전 배지 (비공개 고객은 빈 배열) */}
              {item.safetyBadges.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.safetyBadges.map((b) => (
                    <span
                      key={b.key}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        b.severity === 'critical'
                          ? 'bg-[#B42318] text-white'
                          : b.severity === 'warning'
                            ? 'bg-[#B85D3B] text-white'
                            : 'bg-[#E5EFEA] text-[#2F5D50]'
                      }`}
                    >
                      {b.severity === 'critical' && <ShieldAlert className="w-3 h-3" />}
                      {b.label}
                    </span>
                  ))}
                </div>
              )}

              {/* 진단 타입 배지 */}
              {item.latestAssessment ? (
                <div className="flex flex-wrap gap-1.5">
                  {item.latestAssessment.result_skin_types_json.map((c, idx) => (
                    <SkinTypeBadge
                      key={c}
                      code={c}
                      name={skinMap.get(c)?.name}
                      rank={idx + 1}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#5C645E]">진단 이력 없음</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#F2ECE1] text-[11px]">
              <div className="flex flex-wrap gap-1">
                {item.user.allergies_json.length > 0 ? (
                  item.user.allergies_json.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1 rounded-md bg-[#FEF3F2] text-[#B42318] px-2 py-0.5 font-medium"
                    >
                      <AlertTriangle className="w-3 h-3" />
                      {a}
                    </span>
                  ))
                ) : (
                  <span className="text-[#5C645E]">알러지 특이사항 없음</span>
                )}
              </div>
              <span className="font-semibold text-[#2F5D50]">차트 열기 →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

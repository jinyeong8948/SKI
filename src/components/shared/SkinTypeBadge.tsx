import type { SkinTypeCode } from '@/domain/types';

const TYPE_STYLES: Record<SkinTypeCode, string> = {
  T1: 'bg-[#F9EAE4] text-[#8E3F22] border-[#EAC3B4]',
  T2: 'bg-[#FEF3C7] text-[#854D0E] border-[#FDE68A]',
  T3: 'bg-[#EDE9FE] text-[#4C1D95] border-[#DDD6FE]',
  T4: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
  T5: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
  T6: 'bg-[#F2ECE1] text-[#5C4B32] border-[#DFD5C0]',
  T7: 'bg-[#E5EFEA] text-[#2F5D50] border-[#B7D4C7]',
  T8: 'bg-[#F3E8FF] text-[#6B21A8] border-[#E9D5FF]',
};

const SHORT_NAMES: Record<SkinTypeCode, string> = {
  T1: '화속건형',
  T2: '온유막형',
  T3: '냉메마름형',
  T4: '냉부종형',
  T5: '풍민감형',
  T6: '조각질형',
  T7: '수분균형형',
  T8: '복합변동형',
};

export function SkinTypeBadge({
  code,
  name,
  rank,
}: {
  code: SkinTypeCode;
  name?: string;
  rank?: number;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${TYPE_STYLES[code]}`}
    >
      {rank !== undefined && (
        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-white/80 text-[10px] font-bold">
          {rank}
        </span>
      )}
      <span>
        {code} · {name ?? SHORT_NAMES[code]}
      </span>
    </span>
  );
}

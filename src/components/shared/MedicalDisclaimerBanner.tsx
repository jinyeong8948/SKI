import { AlertTriangle, ShieldAlert } from 'lucide-react';

interface MedicalDisclaimerBannerProps {
  urgent?: boolean;
  compact?: boolean;
  className?: string;
}

export function MedicalDisclaimerBanner({
  urgent = false,
  compact = false,
  className = '',
}: MedicalDisclaimerBannerProps) {
  return (
    <aside
      role="note"
      aria-label="의료 면책 및 전문의 연계 안내"
      className={`rounded-2xl border p-4 text-xs leading-relaxed ${
        urgent
          ? 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
          : 'bg-[#F2ECE1] border-[#E5DEC9] text-[#4A524C]'
      } ${className}`}
    >
      <div className="flex items-start gap-2.5">
        {urgent ? (
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B42318]" />
        ) : (
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#2F5D50]" />
        )}
        <div className="space-y-1.5">
          {urgent && (
            <p className="font-bold text-[#B42318] text-xs">
              [긴급 전문의 연계 권고] 급성 접촉성 피부염, 중증 화농성 염증, 임신 중 원인 불명의
              피부 발진·수포 등 의학적 처치가 필요한 징후가 확인되었습니다. 홈케어에 앞서 즉시
              피부과 전문의 또는 한의사의 진료를 받으시기 바랍니다.
            </p>
          )}
          <p>
            <strong className="font-semibold text-[#1F2421]">의료 행위 오인 방지 안내:</strong>{' '}
            본 서비스의 한의학 체질 분석, 호르몬·생활환경 기반 피부 타입 판별 및 8대 가이드는
            의료법상 질병의 진단이나 치료 행위가 아니며, 피부 미용 관리와 일상 생활습관 개선을
            위한 참고 자료입니다.
          </p>
          {!compact && !urgent && (
            <p className="text-[#5C645E]">
              급성 접촉성 피부염, 중증 화농성 염증, 임신 중 원인 불명 피부 발진 발생 시 즉시
              피부과 전문의 또는 한의사의 진료를 받으세요.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}

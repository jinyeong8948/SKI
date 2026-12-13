import { HeartHandshake } from 'lucide-react';
import Link from 'next/link';

interface VerbalDisclosureBannerProps {
  showManageLink?: boolean;
}

export function VerbalDisclosureBanner({
  showManageLink = true,
}: VerbalDisclosureBannerProps) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-[#F4C7B8] bg-[#F9EAE4] p-4 text-xs text-[#6B331E] leading-relaxed"
    >
      <div className="flex items-start gap-2.5">
        <HeartHandshake className="w-4 h-4 shrink-0 mt-0.5 text-[#B85D3B]" />
        <div className="space-y-1.5">
          <p className="font-semibold text-[#562716]">
            원장님 차트 비공개 설정 안내 — 방문 시 구두 고지를 권장합니다
          </p>
          <p>
            현재 임신·임신 준비·수유 중 상태가 <strong>원장님 공유 OFF</strong>로 보호되어
            상담 차트에 표시되지 않습니다. 고객님의 안전한 시술과 금기 아로마·필링·혈자리
            배제를 위해 <strong>샵 방문 시 원장님께 구두로 꼭 알려주세요.</strong>
          </p>
          {showManageLink && (
            <Link
              href="/mypage"
              className="inline-block font-semibold underline underline-offset-2 text-[#B85D3B]"
            >
              마이페이지에서 공유 설정 관리하기 →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

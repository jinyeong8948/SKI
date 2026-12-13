import Link from 'next/link';
import { redirect } from 'next/navigation';
import { MessageSquareHeart } from 'lucide-react';
import { getSessionUser } from '@/lib/auth/session';
import { getConsultationNotesForCustomer } from '@/lib/data/repository';

export const dynamic = 'force-dynamic';

export default async function CustomerConsultationPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const notes = await getConsultationNotesForCustomer(user);

  return (
    <div className="space-y-4">
      <div className="hanji-card rounded-2xl p-5 space-y-1.5">
        <div className="flex items-center gap-2 text-[#2F5D50]">
          <MessageSquareHeart className="w-5 h-5" />
          <h1 className="font-editorial text-lg font-bold text-[#1F2421]">
            원장님 1:1 상담 & 시술 기록
          </h1>
        </div>
        <p className="text-xs text-[#5C645E]">
          샵 내방 시 관리 내역과 원장님이 처방한 맞춤형 홈케어 코멘트를 확인할 수 있습니다.
        </p>
      </div>

      {notes.length === 0 ? (
        <div className="hanji-card rounded-2xl p-6 text-center space-y-3">
          <p className="text-xs text-[#5C645E]">
            아직 등록된 원장님 상담 코멘트가 없습니다.
          </p>
          <Link
            href="/report"
            className="inline-flex rounded-xl bg-[#2F5D50] text-white px-4 py-2 text-xs font-semibold"
          >
            내 진단 리포트 보기
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map((n) => (
            <article key={n.id} className="hanji-card rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#2F5D50]">내방일 {n.visit_date}</span>
                <span className="text-[10px] text-[#5C645E]">
                  {new Date(n.created_at).toLocaleDateString('ko-KR')} 기록
                </span>
              </div>
              <p className="text-xs font-semibold text-[#1F2421]">{n.treatment_summary}</p>
              <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-3 text-xs text-[#1F2421] leading-relaxed">
                {n.custom_advice}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

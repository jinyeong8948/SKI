import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ClipboardList } from 'lucide-react';
import { getSessionUser } from '@/lib/auth/session';
import { getUserAssessments } from '@/lib/data/repository';

export const dynamic = 'force-dynamic';

export default async function ReportIndexPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const assessments = await getUserAssessments(user);
  if (assessments[0]) {
    redirect(`/report/${assessments[0].id}`);
  }

  return (
    <div className="hanji-card rounded-2xl p-6 text-center space-y-3">
      <ClipboardList className="w-8 h-8 text-[#2F5D50] mx-auto" />
      <h1 className="font-editorial text-lg font-bold">아직 생성된 진단 리포트가 없습니다</h1>
      <p className="text-xs text-[#5C645E]">
        4단계 설문 진단을 완료하면 8대 피부관리 솔루션과 맞춤 성분 리포트가 즉시 생성됩니다.
      </p>
      <Link
        href="/assessment"
        className="inline-flex items-center justify-center rounded-xl bg-[#2F5D50] text-white px-5 py-2.5 text-xs font-semibold"
      >
        지금 진단 시작하기
      </Link>
    </div>
  );
}

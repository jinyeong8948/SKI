import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth/session';
import { createConsultationNote } from '@/lib/data/repository';

const noteSchema = z.object({
  customerId: z.string().min(1),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  treatmentSummary: z.string().min(2, '시술 요약을 입력해주세요.'),
  customAdvice: z.string().min(2, '맞춤 홈케어 권고사항을 입력해주세요.'),
});

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  if (user.role !== 'admin') {
    return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '입력값을 확인해주세요.' },
      { status: 400 }
    );
  }

  const note = await createConsultationNote(user, parsed.data);
  return NextResponse.json({ note }, { status: 201 });
}

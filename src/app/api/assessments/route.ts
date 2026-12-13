import { NextResponse, type NextRequest } from 'next/server';
import { assessmentAnswersSchema } from '@/domain/schemas/assessment';
import { getSessionUser } from '@/lib/auth/session';
import { createAssessmentForUser, getUserAssessments } from '@/lib/data/repository';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  const assessments = await getUserAssessments(user);
  return NextResponse.json({ assessments });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = assessmentAnswersSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? '설문 입력값을 확인해주세요.',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const assessment = await createAssessmentForUser(user, parsed.data);
    return NextResponse.json({ assessment }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '진단 저장 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

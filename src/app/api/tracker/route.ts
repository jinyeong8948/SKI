import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { cyclePhaseSchema } from '@/domain/schemas/assessment';
import { getSessionUser } from '@/lib/auth/session';
import {
  createImprovementLog,
  getImprovementLogs,
  getUserAssessments,
} from '@/lib/data/repository';
import { savePrivatePhoto } from '@/lib/photos/signed-url';

const trackerJsonSchema = z.object({
  assessmentId: z.string().min(1),
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  conditionScores: z.object({
    moisture: z.number().int().min(1).max(5),
    redness: z.number().int().min(1).max(5),
    breakouts: z.number().int().min(1).max(5),
    texture_elasticity: z.number().int().min(1).max(5),
  }),
  hotFlashScore: z.number().int().min(1).max(5).nullable().optional(),
  habitChecks: z.record(z.string(), z.boolean()).default({}),
  cyclePhaseTag: cyclePhaseSchema.nullable().optional(),
  memo: z.string().max(1000).default(''),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  const logs = await getImprovementLogs(user);
  return NextResponse.json({ logs });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  try {
    const contentType = request.headers.get('content-type') || '';
    let payloadRaw: unknown;
    let photoPath: string | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const rawJson = formData.get('payload');
      if (typeof rawJson !== 'string') {
        return NextResponse.json({ error: '체크인 데이터가 누락되었습니다.' }, { status: 400 });
      }
      payloadRaw = JSON.parse(rawJson);

      const file = formData.get('file');
      if (file instanceof File && file.size > 0) {
        const buf = Buffer.from(await file.arrayBuffer());
        photoPath = await savePrivatePhoto({
          folder: 'improvement',
          userId: user.id,
          fileBuffer: buf,
          mimeType: file.type || 'image/jpeg',
          originalName: file.name,
        });
      }
    } else {
      payloadRaw = await request.json();
    }

    const parsed = trackerJsonSchema.safeParse(payloadRaw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? '입력값을 확인해주세요.' },
        { status: 400 }
      );
    }

    let assessmentId = parsed.data.assessmentId;
    if (assessmentId === 'latest') {
      const assessments = await getUserAssessments(user);
      if (!assessments[0]) {
        return NextResponse.json(
          { error: '먼저 피부 체질 진단을 완료해주세요.' },
          { status: 400 }
        );
      }
      assessmentId = assessments[0].id;
    }

    const log = await createImprovementLog({
      actor: user,
      assessmentId,
      logDate: parsed.data.logDate,
      conditionScores: parsed.data.conditionScores,
      hotFlashScore: parsed.data.hotFlashScore ?? null,
      habitChecks: parsed.data.habitChecks,
      cyclePhaseTag: parsed.data.cyclePhaseTag ?? null,
      memo: parsed.data.memo,
      photoPath,
    });

    return NextResponse.json({ log }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '체크인 저장 중 오류가 발생했습니다.' },
      { status: 400 }
    );
  }
}

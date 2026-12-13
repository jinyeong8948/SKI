import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth/session';
import { getMasterCatalog, updateScoringWeightsForAdmin } from '@/lib/data/repository';

const weightsSchema = z.object({
  version: z.string().optional(),
  constitutionWeight: z.number().min(0.1).max(0.8),
  symptomWeight: z.number().min(0.1).max(0.8),
  lifestyleEnvHormoneWeight: z.number().min(0.1).max(0.8),
  multiTypeThreshold: z.number().min(30).max(90),
  multiTypeGap: z.number().min(5).max(40),
  maxSelectedTypes: z.number().int().min(1).max(3).default(3),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  const catalog = await getMasterCatalog();
  return NextResponse.json({ activeWeights: catalog.activeWeights });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  if (user.role !== 'admin') {
    return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = weightsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '가중치 설정을 확인해주세요.' },
      { status: 400 }
    );
  }

  const { version, ...weights } = parsed.data;
  const activeWeights = await updateScoringWeightsForAdmin(user, weights, version);
  return NextResponse.json({ activeWeights });
}

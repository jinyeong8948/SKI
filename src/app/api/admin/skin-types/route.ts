import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth/session';
import { getMasterCatalog, updateSkinTypeGuideForAdmin } from '@/lib/data/repository';

const updateSkinTypeSchema = z.object({
  code: z.enum(['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']),
  lifestyle_guide: z.string().min(1),
  exfoliation_guide: z.string().min(1),
  diet_guide: z.string().min(1),
  water_guide: z.string().min(1),
  massage_guide: z.string().min(1),
  pregnancy_safe_massage_guide: z.string().min(1),
  pregnancy_safe_exfoliation_guide: z.string().min(1),
  stop_products_guide: z.string().min(1),
  avoid_habits_guide: z.string().min(1),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  const catalog = await getMasterCatalog();
  return NextResponse.json({ skinTypes: catalog.skinTypes });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  if (user.role !== 'admin') {
    return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateSkinTypeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '입력값을 확인해주세요.' },
      { status: 400 }
    );
  }

  const { code, ...updates } = parsed.data;
  const skinType = await updateSkinTypeGuideForAdmin(user, code, updates);
  return NextResponse.json({ skinType });
}

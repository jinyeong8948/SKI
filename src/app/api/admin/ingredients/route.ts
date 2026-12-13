import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth/session';
import {
  deleteIngredientForAdmin,
  getMasterCatalog,
  upsertIngredientForAdmin,
} from '@/lib/data/repository';

const ingredientSchema = z.object({
  id: z.string().optional(),
  name_ko: z.string().min(1, '성분명(국문)을 입력해주세요.'),
  inci_name: z.string().min(1, 'INCI 영문명을 입력해주세요.'),
  aliases_json: z.array(z.string()).default([]),
  category: z.string().min(1, '분류를 입력해주세요.'),
  allergen_group: z.string().nullable().default(null),
  pregnancy_safety_tier: z.enum(['safe', 'caution', 'contraindicated']),
  safety_reason: z.string().default(''),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  const catalog = await getMasterCatalog();
  return NextResponse.json({ ingredients: catalog.ingredients });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  if (user.role !== 'admin') {
    return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = ingredientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '입력값을 확인해주세요.' },
      { status: 400 }
    );
  }

  const ingredient = await upsertIngredientForAdmin(user, parsed.data);
  return NextResponse.json({ ingredient }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  return POST(request);
}

export async function DELETE(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  if (user.role !== 'admin') {
    return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }
  const id = request.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id가 필요합니다.' }, { status: 400 });
  await deleteIngredientForAdmin(user, id);
  return NextResponse.json({ deleted: true });
}

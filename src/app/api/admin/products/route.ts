import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth/session';
import {
  deleteProductForAdmin,
  getMasterCatalog,
  upsertProductForAdmin,
} from '@/lib/data/repository';
import type { SkinTypeCode } from '@/domain/types';

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, '제품명을 입력해주세요.'),
  brand: z.string().min(1, '브랜드/구분을 입력해주세요.'),
  category: z.string().min(1, '카테고리를 입력해주세요.'),
  texture: z.string().min(1, '제형을 입력해주세요.'),
  ingredients_json: z.array(z.string()).default([]),
  target_skin_types_json: z
    .array(z.enum(['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']))
    .default([]),
  is_shop_available: z.boolean().default(false),
  neutral_notes: z.string().default(''),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  const catalog = await getMasterCatalog();
  return NextResponse.json({ products: catalog.products });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  if (user.role !== 'admin') {
    return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '입력값을 확인해주세요.' },
      { status: 400 }
    );
  }

  const product = await upsertProductForAdmin(user, {
    ...parsed.data,
    target_skin_types_json: parsed.data.target_skin_types_json as SkinTypeCode[],
  });
  return NextResponse.json({ product }, { status: 201 });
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
  await deleteProductForAdmin(user, id);
  return NextResponse.json({ deleted: true });
}

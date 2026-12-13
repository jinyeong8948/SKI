import { NextResponse, type NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import { getCustomerDetailForAdmin } from '@/lib/data/repository';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  if (user.role !== 'admin') {
    return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }

  const { id } = await context.params;
  const detail = await getCustomerDetailForAdmin(user, id);
  if (!detail) {
    return NextResponse.json({ error: '고객을 찾을 수 없습니다.' }, { status: 404 });
  }
  return NextResponse.json(detail);
}

import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import { getCustomerListForAdmin } from '@/lib/data/repository';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  if (user.role !== 'admin') {
    return NextResponse.json({ error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }
  const customers = await getCustomerListForAdmin(user);
  return NextResponse.json({ customers });
}

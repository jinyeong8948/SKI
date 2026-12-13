import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import { getConsultationNotesForCustomer } from '@/lib/data/repository';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  const notes = await getConsultationNotesForCustomer(user);
  return NextResponse.json({ notes });
}

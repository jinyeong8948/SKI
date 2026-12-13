import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { setDemoSessionCookie } from '@/lib/auth/session';
import { readLocalDb } from '@/lib/data/local-store';
import { isSupabaseConfigured } from '@/lib/supabase/config';

const demoSwitchSchema = z.object({
  email: z.string().email(),
});

export async function POST(request: NextRequest) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: '운영 Supabase 모드에서는 데모 계정 전환을 사용할 수 없습니다.' },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = demoSwitchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: '잘못된 요청입니다.' }, { status: 400 });
  }

  const db = await readLocalDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === parsed.data.email.trim().toLowerCase()
  );
  if (!user) {
    return NextResponse.json({ error: '데모 계정을 찾을 수 없습니다.' }, { status: 404 });
  }

  await setDemoSessionCookie(user.id);
  return NextResponse.json({ user });
}

import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import { getUserHormonalProfile } from '@/lib/data/repository';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null, hormonalProfile: null }, { status: 401 });
  }
  const hormonalProfile = await getUserHormonalProfile(user);
  return NextResponse.json({ user, hormonalProfile });
}

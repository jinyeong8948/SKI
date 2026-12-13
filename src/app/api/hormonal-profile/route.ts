import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  cyclePhaseSchema,
  menopauseStatusSchema,
  pregnancyStatusSchema,
} from '@/domain/schemas/assessment';
import { getSessionUser } from '@/lib/auth/session';
import {
  getUserHormonalProfile,
  hardDeleteHormonalData,
  upsertMyHormonalProfile,
} from '@/lib/data/repository';

const updateHormonalSchema = z.object({
  consentGranted: z.boolean().optional(),
  shareWithAdmin: z.boolean(),
  pregnancyStatus: pregnancyStatusSchema,
  menopauseStatus: menopauseStatusSchema,
  cyclePhase: cyclePhaseSchema,
  lastPeriodStartDate: z.string().nullable().optional(),
  avgCycleDays: z.number().int().min(18).max(60).nullable().optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  const hormonalProfile = await getUserHormonalProfile(user);
  return NextResponse.json({ hormonalProfile });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = updateHormonalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '입력값을 확인해주세요.' },
      { status: 400 }
    );
  }

  const hormonalProfile = await upsertMyHormonalProfile(user, parsed.data);
  return NextResponse.json({ hormonalProfile });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  await hardDeleteHormonalData(user.id);
  return NextResponse.json({ deleted: true });
}

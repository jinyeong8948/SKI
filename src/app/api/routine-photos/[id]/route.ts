import { NextResponse, type NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import { deleteRoutinePhoto } from '@/lib/data/repository';

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    await deleteRoutinePhoto(user, id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '삭제 실패';
    return NextResponse.json(
      { error: msg },
      { status: msg === 'Forbidden' ? 403 : 404 }
    );
  }
}

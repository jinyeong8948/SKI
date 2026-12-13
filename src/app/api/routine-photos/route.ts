import { NextResponse, type NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import {
  createRoutinePhoto,
  getRoutinePhotosForCustomer,
} from '@/lib/data/repository';
import { savePrivatePhoto } from '@/lib/photos/signed-url';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  const photos = await getRoutinePhotosForCustomer(user);
  return NextResponse.json({ photos });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const category = String(formData.get('category') || '기초 케어');
    const memo = String(formData.get('memo') || '');
    const assessmentIdRaw = formData.get('assessmentId');
    const assessmentId = assessmentIdRaw ? String(assessmentIdRaw) : null;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: '업로드할 사진 파일을 선택해주세요.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const photoPath = await savePrivatePhoto({
      folder: 'routine',
      userId: user.id,
      fileBuffer: Buffer.from(arrayBuffer),
      mimeType: file.type || 'image/jpeg',
      originalName: file.name,
    });

    const photo = await createRoutinePhoto({
      actor: user,
      assessmentId,
      category,
      photoPath,
      memo,
    });

    return NextResponse.json({ photo }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '사진 업로드 중 오류가 발생했습니다.' },
      { status: 400 }
    );
  }
}

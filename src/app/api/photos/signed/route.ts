import { NextResponse, type NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import {
  readLocalPrivatePhotoBytes,
  verifyLocalSignedPhotoToken,
} from '@/lib/photos/signed-url';

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  const token = request.nextUrl.searchParams.get('token');
  if (!token) {
    return NextResponse.json({ error: '토큰이 필요합니다.' }, { status: 400 });
  }

  const payload = verifyLocalSignedPhotoToken(token);
  if (!payload) {
    return NextResponse.json({ error: '만료되었거나 유효하지 않은 URL입니다.' }, { status: 403 });
  }

  // Strict RLS enforcement on private image serving
  if (payload.folder === 'routine' && payload.ownerId !== user.id) {
    return NextResponse.json({ error: '접근 권한이 없습니다.' }, { status: 403 });
  }
  if (
    payload.folder === 'improvement' &&
    payload.ownerId !== user.id &&
    user.role !== 'admin'
  ) {
    return NextResponse.json({ error: '접근 권한이 없습니다.' }, { status: 403 });
  }

  const file = await readLocalPrivatePhotoBytes(payload.path);
  if (!file) {
    return NextResponse.json({ error: '사진 파일을 찾을 수 없습니다.' }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.bytes), {
    status: 200,
    headers: {
      'Content-Type': file.contentType,
      'Cache-Control': 'private, max-age=300',
    },
  });
}

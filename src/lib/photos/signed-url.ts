import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { getLocalDataDir, isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServiceClient } from '@/lib/supabase/server';

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

function getPhotoSecret(): string {
  return process.env.LOCAL_SESSION_SECRET || 'gyeol-on-local-dev-secret-change-me';
}

export interface SignedPhotoPayload {
  path: string;
  ownerId: string;
  folder: 'routine' | 'improvement';
  exp: number;
}

export function createLocalSignedPhotoToken(payload: Omit<SignedPhotoPayload, 'exp'>): string {
  const full: SignedPhotoPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 15, // 15 minutes
  };
  const body = Buffer.from(JSON.stringify(full), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getPhotoSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifyLocalSignedPhotoToken(token: string): SignedPhotoPayload | null {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', getPhotoSecret()).update(body).digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as SignedPhotoPayload;
    if (!parsed.path || !parsed.ownerId || !parsed.folder || !parsed.exp) return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function savePrivatePhoto(params: {
  folder: 'routine' | 'improvement';
  userId: string;
  fileBuffer: Buffer;
  mimeType: string;
  originalName: string;
}): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(params.mimeType)) {
    throw new Error('지원하지 않는 이미지 형식입니다 (JPG, PNG, WEBP 가능).');
  }
  if (params.fileBuffer.byteLength > MAX_PHOTO_BYTES) {
    throw new Error('이미지 용량은 8MB 이하만 업로드할 수 있습니다.');
  }

  const ext =
    params.mimeType === 'image/png'
      ? 'png'
      : params.mimeType === 'image/webp'
        ? 'webp'
        : params.mimeType === 'image/gif'
          ? 'gif'
          : 'jpg';
  const storagePath = `${params.folder}/${params.userId}/${crypto.randomUUID()}.${ext}`;

  if (isSupabaseConfigured()) {
    const adminClient = createSupabaseServiceClient();
    const { error } = await adminClient.storage
      .from('private-user-photos')
      .upload(storagePath, params.fileBuffer, {
        contentType: params.mimeType,
        upsert: false,
      });
    if (error) throw new Error(error.message);
    return storagePath;
  }

  const absPath = path.join(getLocalDataDir(), 'uploads', storagePath);
  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, params.fileBuffer);
  return storagePath;
}

export async function removePrivatePhoto(storagePath: string): Promise<void> {
  if (!storagePath) return;
  if (isSupabaseConfigured()) {
    const adminClient = createSupabaseServiceClient();
    await adminClient.storage.from('private-user-photos').remove([storagePath]);
    return;
  }

  const absPath = path.join(getLocalDataDir(), 'uploads', storagePath);
  try {
    await fs.unlink(absPath);
  } catch {
    // ignore missing file
  }
}

export async function readLocalPrivatePhotoBytes(
  storagePath: string
): Promise<{ bytes: Buffer; contentType: string } | null> {
  const safeRel = path.normalize(storagePath).replace(/^(\.\.(\/|\\|$))+/, '');
  const absPath = path.join(getLocalDataDir(), 'uploads', safeRel);
  try {
    const bytes = await fs.readFile(absPath);
    const ext = path.extname(absPath).toLowerCase();
    const contentType =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : ext === '.gif'
            ? 'image/gif'
            : 'image/jpeg';
    return { bytes, contentType };
  } catch {
    return null;
  }
}

export async function getSignedPhotoUrlForActor(params: {
  storagePath: string;
  actorId: string;
  actorRole: 'customer' | 'admin';
}): Promise<string | null> {
  const parts = params.storagePath.split('/');
  const folder = parts[0] as 'routine' | 'improvement';
  const ownerId = parts[1];

  if (!ownerId || (folder !== 'routine' && folder !== 'improvement')) {
    return null;
  }

  // Strict RLS enforcement: routine photos are strictly customer-only
  if (folder === 'routine' && params.actorId !== ownerId) {
    return null;
  }
  if (folder === 'improvement' && params.actorId !== ownerId && params.actorRole !== 'admin') {
    return null;
  }

  if (isSupabaseConfigured()) {
    const adminClient = createSupabaseServiceClient();
    const { data, error } = await adminClient.storage
      .from('private-user-photos')
      .createSignedUrl(params.storagePath, 60 * 15);
    if (error || !data?.signedUrl) return null;
    return data.signedUrl;
  }

  const token = createLocalSignedPhotoToken({
    path: params.storagePath,
    ownerId,
    folder,
  });
  return `/api/photos/signed?token=${encodeURIComponent(token)}`;
}

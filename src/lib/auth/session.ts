import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { UserProfile } from '@/domain/types';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { readLocalDb } from '@/lib/data/local-store';

export const SESSION_COOKIE_NAME = 'gyeol_demo_session';

function getSessionSecret(): string {
  return process.env.LOCAL_SESSION_SECRET || 'gyeol-on-local-dev-secret-change-me';
}

export function signDemoToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyDemoToken(token: string | undefined): string | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      uid?: string;
    };
    return parsed.uid ?? null;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<UserProfile | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!profile) return null;
    return {
      ...profile,
      email: user.email ?? '',
      allergies_json: Array.isArray(profile.allergies_json) ? profile.allergies_json : [],
    } as UserProfile;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const uid = verifyDemoToken(token);
  if (!uid) return null;

  const db = await readLocalDb();
  return db.users.find((u) => u.id === uid) ?? null;
}

export async function setDemoSessionCookie(userId: string): Promise<void> {
  const cookieStore = await cookies();
  const token = signDemoToken(userId);
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearDemoSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

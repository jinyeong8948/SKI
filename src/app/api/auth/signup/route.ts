import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createLocalCustomerUser } from '@/lib/data/repository';
import { setDemoSessionCookie } from '@/lib/auth/session';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const signupSchema = z.object({
  email: z.string().email('올바른 이메일을 입력해주세요.'),
  password: z.string().min(6, '비밀번호는 6자 이상 입력해주세요.'),
  name: z.string().min(1, '이름을 입력해주세요.').max(40),
  gender: z.enum(['female', 'male', 'other']).default('female'),
  birthYear: z.number().int().min(1930).max(2015).nullable().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? '입력값을 확인해주세요.' },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
      });
      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message ?? '회원가입에 실패했습니다.' },
          { status: 400 }
        );
      }

      const { data: profile, error: profileErr } = await supabase
        .from('users')
        .upsert({
          id: data.user.id,
          role: 'customer',
          name: parsed.data.name,
          gender: parsed.data.gender,
          birth_year: parsed.data.birthYear ?? null,
          allergies_json: [],
        })
        .select()
        .single();

      if (profileErr) {
        return NextResponse.json({ error: profileErr.message }, { status: 400 });
      }
      return NextResponse.json({ user: profile });
    }

    const user = await createLocalCustomerUser(parsed.data);
    await setDemoSessionCookie(user.id);
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '회원가입 중 오류가 발생했습니다.' },
      { status: 400 }
    );
  }
}

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MedicalDisclaimerBanner } from '@/components/shared/MedicalDisclaimerBanner';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState<'female' | 'male' | 'other'>('female');
  const [birthYear, setBirthYear] = useState('1992');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          gender,
          birthYear: birthYear ? Number(birthYear) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '회원가입에 실패했습니다.');
        return;
      }
      router.push('/assessment');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-4 py-10">
      <div className="w-full max-w-[460px] space-y-5">
        <div className="text-center space-y-1">
          <Link href="/" className="font-editorial text-2xl font-bold text-[#1F2421]">
            결온 피부 체질 케어
          </Link>
          <p className="text-xs text-[#5C645E]">맞춤 피부 진단을 위한 고객 프로필 생성</p>
        </div>

        <form onSubmit={handleSubmit} className="hanji-card rounded-2xl p-6 space-y-4">
          <h1 className="font-editorial text-lg font-bold text-[#1F2421]">회원가입</h1>

          {error && (
            <p className="rounded-xl bg-[#FEF3F2] border border-[#FECDCA] px-3.5 py-2.5 text-xs text-[#B42318]">
              {error}
            </p>
          )}

          <div className="space-y-1.5">
            <label htmlFor="signup-name" className="block text-xs font-medium">
              이름
            </label>
            <input
              id="signup-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="홍길동"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-email" className="block text-xs font-medium">
              이메일
            </label>
            <input
              id="signup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-password" className="block text-xs font-medium">
              비밀번호 (6자 이상)
            </label>
            <input
              id="signup-password"
              type="password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="signup-gender" className="block text-xs font-medium">
                성별
              </label>
              <select
                id="signup-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as 'female' | 'male' | 'other')}
                className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2.5 text-sm"
              >
                <option value="female">여성</option>
                <option value="male">남성</option>
                <option value="other">기타</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-birthyear" className="block text-xs font-medium">
                출생연도 (선택)
              </label>
              <input
                id="signup-birthyear"
                type="number"
                min={1930}
                max={2015}
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#2F5D50] text-white py-3 text-sm font-semibold hover:bg-[#24483E] transition-colors disabled:opacity-60"
          >
            {loading ? '가입 중...' : '가입하고 피부 진단 시작하기'}
          </button>

          <p className="text-center text-xs text-[#5C645E]">
            이미 계정이 있으신가요?{' '}
            <Link href="/login" className="font-semibold text-[#2F5D50] underline">
              로그인
            </Link>
          </p>
        </form>

        <MedicalDisclaimerBanner compact />
      </div>
    </div>
  );
}

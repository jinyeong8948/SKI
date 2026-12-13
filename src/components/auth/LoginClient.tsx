'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Sparkles, UserCheck } from 'lucide-react';
import { MedicalDisclaimerBanner } from '@/components/shared/MedicalDisclaimerBanner';

const DEMO_PERSONAS = [
  {
    email: 'customer@hanbang-skin.demo',
    name: '김서연 (일반 고객)',
    desc: '6주 경과 재진단 배너 · 생리주기 오버레이 · 원장 코멘트 체험',
    badge: '재진단 대상',
  },
  {
    email: 'pregnant@hanbang-skin.demo',
    name: '박지민 (임신 중기)',
    desc: '임신 중기 + 향료 알러지 · 원장 공유 ON · 금기 성분 0건 필터링',
    badge: '임신 안전 모드',
  },
  {
    email: 'private-mom@hanbang-skin.demo',
    name: '이수진 (수유 중 · 비공개)',
    desc: '원장 공유 OFF(DB 차단) + 샵 구두 고지 안내 배너 체험',
    badge: '비공개 보호',
  },
  {
    email: 'menopause@hanbang-skin.demo',
    name: '최미경 (갱년기 진행 중)',
    desc: '안면 상열 5점 척도 트래커 + 상열·건조 8대 솔루션 체험',
    badge: '갱년기 상열',
  },
  {
    email: 'admin@hanbang-skin.demo',
    name: '윤지혜 원장 (샵 관리자)',
    desc: '고객 안전 배지 차트 · 시술 상담 발행 · 제품/성분/가중치 관리',
    badge: '원장 대시보드',
  },
];

export function LoginClient({ isDemoMode }: { isDemoMode: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '로그인에 실패했습니다.');
        return;
      }
      if (data.user?.role === 'admin') {
        router.push('/admin/customers');
      } else {
        router.push('/');
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (personaEmail: string) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: personaEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '체험 계정 전환 실패');
        return;
      }
      if (data.user?.role === 'admin') {
        router.push('/admin/customers');
      } else {
        router.push('/');
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-4 py-10">
      <div className="w-full max-w-[460px] space-y-5">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-[#2F5D50] text-white flex items-center justify-center font-editorial font-bold text-lg">
              결
            </span>
            <span className="font-editorial text-2xl font-bold text-[#1F2421]">
              결온 피부 체질 케어
            </span>
          </Link>
          <p className="text-xs text-[#5C645E]">
            한의학 체질과 호르몬·생활환경을 통합 분석하는 맞춤형 홈케어 가이드
          </p>
        </div>

        <form onSubmit={handleLogin} className="hanji-card rounded-2xl p-6 space-y-4">
          <h1 className="font-editorial text-lg font-bold text-[#1F2421]">로그인</h1>

          {error && (
            <p className="rounded-xl bg-[#FEF3F2] border border-[#FECDCA] px-3.5 py-2.5 text-xs text-[#B42318]">
              {error}
            </p>
          )}

          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-medium text-[#1F2421]">
              이메일
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F5D50]/30"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-medium text-[#1F2421]">
              비밀번호
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호 입력"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F5D50]/30"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#2F5D50] text-white py-3 text-sm font-semibold hover:bg-[#24483E] transition-colors disabled:opacity-60"
          >
            {loading ? '확인 중...' : '로그인하기'}
          </button>

          <p className="text-center text-xs text-[#5C645E]">
            처음이신가요?{' '}
            <Link href="/signup" className="font-semibold text-[#2F5D50] underline">
              회원가입
            </Link>
          </p>
        </form>

        {isDemoMode && (
          <section className="hanji-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#2F5D50]">
              <Sparkles className="w-4 h-4" />
              <h2 className="text-sm font-bold">로컬 체험 페르소나 원클릭 로그인</h2>
            </div>
            <p className="text-xs text-[#5C645E]">
              Supabase 키 미설정 상태에서도 5가지 시나리오를 즉시 체험할 수 있습니다 (기본 비밀번호:{' '}
              <code className="bg-[#F2ECE1] px-1 rounded">demo1234!</code>).
            </p>
            <div className="space-y-2">
              {DEMO_PERSONAS.map((p) => (
                <button
                  key={p.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin(p.email)}
                  className="w-full text-left rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#E5EFEA]/50 p-3 transition-colors flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#1F2421]">
                      <UserCheck className="w-3.5 h-3.5 text-[#2F5D50]" />
                      <span>{p.name}</span>
                    </div>
                    <p className="text-[11px] text-[#5C645E]">{p.desc}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white border border-[#E5DEC9] px-2 py-0.5 text-[10px] font-semibold text-[#2F5D50]">
                    {p.badge}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <MedicalDisclaimerBanner compact />
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  ClipboardList,
  FileText,
  Home,
  MessageSquareHeart,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { UserProfile } from '@/domain/types';

export function CustomerShell({
  user,
  children,
}: {
  user: UserProfile | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const navItems = [
    { href: '/', label: '홈', icon: Home, match: (p: string) => p === '/' },
    {
      href: '/assessment',
      label: '진단',
      icon: ClipboardList,
      match: (p: string) => p.startsWith('/assessment'),
    },
    {
      href: '/report',
      label: '리포트',
      icon: FileText,
      match: (p: string) => p.startsWith('/report'),
    },
    {
      href: '/tracker',
      label: '트래커',
      icon: Activity,
      match: (p: string) => p.startsWith('/tracker'),
    },
    {
      href: '/mypage',
      label: '마이',
      icon: User,
      match: (p: string) => p.startsWith('/mypage') || p.startsWith('/consultation'),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 w-full bg-[#FAF7F2]/95 backdrop-blur border-b border-[#E5DEC9]">
        <div className="max-w-[520px] mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#2F5D50] text-[#FAF7F2] flex items-center justify-center font-editorial text-sm font-bold">
              결
            </span>
            <span className="font-editorial font-bold text-base tracking-tight text-[#1F2421]">
              결온 <span className="text-xs font-normal text-[#5C645E]">GYEOL-ON</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {user?.role === 'admin' && (
              <Link
                href="/admin/customers"
                className="inline-flex items-center gap-1 rounded-full bg-[#2F5D50] text-white px-2.5 py-1 text-[11px] font-medium hover:bg-[#24483E]"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                원장 모드
              </Link>
            )}
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/consultation"
                  className="inline-flex items-center gap-1 rounded-full bg-[#F2ECE1] border border-[#E5DEC9] px-2.5 py-1 text-[11px] font-medium text-[#1F2421]"
                >
                  <MessageSquareHeart className="w-3.5 h-3.5 text-[#2F5D50]" />
                  상담
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs text-[#5C645E] hover:text-[#1F2421] px-1.5 py-1"
                >
                  로그아웃
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-[#2F5D50] text-white px-3.5 py-1.5 text-xs font-medium hover:bg-[#24483E]"
              >
                로그인
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Frame */}
      <main className="w-full max-w-[520px] flex-1 px-4 pt-4 pb-24">{children}</main>

      {/* Fixed Bottom Navigation */}
      <nav
        aria-label="고객 주요 메뉴"
        className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-[#E5DEC9]"
      >
        <div className="max-w-[520px] mx-auto grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${
                  active
                    ? 'text-[#2F5D50] font-semibold'
                    : 'text-[#5C645E] hover:text-[#1F2421]'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

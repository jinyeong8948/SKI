'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeftRight,
  FlaskConical,
  LogOut,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import type { UserProfile } from '@/domain/types';

export function AdminShell({
  adminUser,
  children,
}: {
  adminUser: UserProfile;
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
    { href: '/admin/customers', label: '고객 차트', icon: Users },
    { href: '/admin/products', label: '제품·성분 DB', icon: FlaskConical },
    { href: '/admin/settings', label: '가이드·가중치', icon: SlidersHorizontal },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col md:flex-row">
      {/* Sidebar (Desktop/Tablet) & Topbar (Mobile) */}
      <aside className="w-full md:w-64 shrink-0 bg-white border-b md:border-b-0 md:border-r border-[#E5DEC9] flex flex-col justify-between">
        <div>
          <div className="px-5 py-4 border-b border-[#E5DEC9] flex items-center justify-between md:block">
            <Link href="/admin/customers" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#2F5D50] text-white flex items-center justify-center font-editorial font-bold">
                결
              </span>
              <div>
                <p className="font-editorial font-bold text-sm text-[#1F2421]">
                  결온 원장 상담실
                </p>
                <p className="text-[11px] text-[#5C645E]">{adminUser.name}</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="md:hidden text-xs text-[#5C645E] hover:text-[#1F2421]"
            >
              로그아웃
            </button>
          </div>

          <nav className="p-3 flex md:flex-col gap-1.5 overflow-x-auto">
            {navItems.map((item) => {
              const active = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#E5EFEA] text-[#2F5D50]'
                      : 'text-[#5C645E] hover:bg-[#F2ECE1] hover:text-[#1F2421]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex flex-col gap-2 p-4 border-t border-[#E5DEC9]">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-[#E5DEC9] px-3 py-2 text-xs font-medium text-[#1F2421] hover:bg-[#F2ECE1]"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#2F5D50]" />
            고객 앱 화면 보기
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#5C645E] hover:bg-[#FEF3F2] hover:text-[#B42318]"
          >
            <LogOut className="w-3.5 h-3.5" />
            로그아웃
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 md:p-8 max-w-6xl">{children}</main>
    </div>
  );
}

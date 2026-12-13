import type { Metadata, Viewport } from 'next';
import { Gowun_Batang, Noto_Sans_KR } from 'next/font/google';
import { PwaRegister } from '@/components/shared/PwaRegister';
import './globals.css';

const notoSansKr = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-kr',
});

const gowunBatang = Gowun_Batang({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-gowun-batang',
});

export const metadata: Metadata = {
  title: '결온(GYEOL-ON) | 한의학 체질 기반 맞춤형 피부관리 가이드',
  description:
    '사상·8체질, 피부 증상, 호르몬 생애주기, 생활·주거환경을 결합한 개인 피부관리샵 맞춤형 8대 피부관리 및 중립 성분 추천 솔루션',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#2F5D50',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${notoSansKr.variable} ${gowunBatang.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAF7F2] text-[#1F2421] flex flex-col">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}

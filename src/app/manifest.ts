import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '결온(GYEOL-ON) 한방 피부 체질 케어',
    short_name: '결온 피부케어',
    description:
      '한의학 체질과 호르몬·생활환경을 결합한 맞춤형 피부관리 & 중립 성분 가이드',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF7F2',
    theme_color: '#2F5D50',
    lang: 'ko',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}

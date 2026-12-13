import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import {
  getRoutinePhotosForCustomer,
  getUserHormonalProfile,
} from '@/lib/data/repository';
import { MyPageClient } from '@/components/mypage/MyPageClient';

export const dynamic = 'force-dynamic';

export default async function MyPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const [hormonalProfile, routinePhotos] = await Promise.all([
    getUserHormonalProfile(user),
    getRoutinePhotosForCustomer(user),
  ]);

  return (
    <MyPageClient
      user={user}
      initialHormonal={hormonalProfile}
      initialPhotos={routinePhotos}
    />
  );
}

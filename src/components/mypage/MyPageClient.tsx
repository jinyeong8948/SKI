'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Camera,
  Lock,
  ShieldAlert,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  CYCLE_LABELS,
  MENOPAUSE_LABELS,
  PREGNANCY_LABELS,
  isPregnancyOrLactating,
} from '@/domain/scoring/hormonal';
import type {
  CyclePhase,
  MenopauseStatus,
  PregnancyStatus,
  UserHormonalProfile,
  UserProfile,
} from '@/domain/types';
import type { RoutinePhotoWithUrl } from '@/lib/data/repository';
import { VerbalDisclosureBanner } from '@/components/shared/VerbalDisclosureBanner';

export function MyPageClient({
  user,
  initialHormonal,
  initialPhotos,
}: {
  user: UserProfile;
  initialHormonal: UserHormonalProfile | null;
  initialPhotos: RoutinePhotoWithUrl[];
}) {
  const router = useRouter();
  const [hormonal, setHormonal] = useState<UserHormonalProfile | null>(initialHormonal);
  const [pregnancyStatus, setPregnancyStatus] = useState<PregnancyStatus>(
    initialHormonal?.pregnancy_status ?? 'none'
  );
  const [menopauseStatus, setMenopauseStatus] = useState<MenopauseStatus>(
    initialHormonal?.menopause_status ?? 'none'
  );
  const [cyclePhase, setCyclePhase] = useState<CyclePhase>(
    initialHormonal?.cycle_phase ?? 'none'
  );
  const [lastPeriodStartDate, setLastPeriodStartDate] = useState(
    initialHormonal?.last_period_start_date ?? ''
  );
  const [avgCycleDays, setAvgCycleDays] = useState(
    initialHormonal?.avg_cycle_days ?? 28
  );
  const [shareWithAdmin, setShareWithAdmin] = useState(
    Boolean(initialHormonal?.share_with_admin)
  );
  const [hormonalMessage, setHormonalMessage] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [savingHormone, setSavingHormone] = useState(false);

  // Cosmetic/Ingredient Photo Vault state
  const [photos, setPhotos] = useState<RoutinePhotoWithUrl[]>(initialPhotos);
  const [photoCategory, setPhotoCategory] = useState('기초 케어');
  const [photoMemo, setPhotoMemo] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState('');

  const showVerbalDisclosure =
    isPregnancyOrLactating(hormonal?.pregnancy_status ?? pregnancyStatus) &&
    !shareWithAdmin;

  const saveHormonal = async (overrideShare?: boolean) => {
    setSavingHormone(true);
    setHormonalMessage('');
    const nextShare = overrideShare !== undefined ? overrideShare : shareWithAdmin;
    try {
      const res = await fetch('/api/hormonal-profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentGranted: true,
          shareWithAdmin: nextShare,
          pregnancyStatus,
          menopauseStatus,
          cyclePhase,
          lastPeriodStartDate: lastPeriodStartDate || null,
          avgCycleDays,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setHormonalMessage(data.error || '저장 실패');
        return;
      }
      setHormonal(data.hormonalProfile);
      setHormonalMessage(
        '호르몬·생애주기 설정이 저장되었습니다. 상태 변경 시 재진단을 권장합니다.'
      );
      router.refresh();
    } finally {
      setSavingHormone(false);
    }
  };

  const handleToggleShare = async (checked: boolean) => {
    setShareWithAdmin(checked);
    await saveHormonal(checked);
  };

  const handleHardDeleteHormonal = async () => {
    setSavingHormone(true);
    setHormonalMessage('');
    try {
      const res = await fetch('/api/hormonal-profile', { method: 'DELETE' });
      if (!res.ok) {
        setHormonalMessage('삭제 처리 중 오류가 발생했습니다.');
        return;
      }
      setHormonal(null);
      setPregnancyStatus('none');
      setMenopauseStatus('none');
      setCyclePhase('none');
      setLastPeriodStartDate('');
      setShareWithAdmin(false);
      setConfirmDeleteOpen(false);
      setHormonalMessage(
        '민감 호르몬 정보가 3개 테이블(프로필·진단 스냅샷·트래커 주기/상열 기록)에서 영구 삭제 및 익명화되었습니다.'
      );
      router.refresh();
    } finally {
      setSavingHormone(false);
    }
  };

  const handleUploadRoutinePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoFile) {
      setPhotoMessage('업로드할 화장품·전성분 사진을 선택해주세요.');
      return;
    }
    setUploadingPhoto(true);
    setPhotoMessage('');
    try {
      const formData = new FormData();
      formData.append('file', photoFile);
      formData.append('category', photoCategory);
      formData.append('memo', photoMemo);

      const res = await fetch('/api/routine-photos', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setPhotoMessage(data.error || '업로드 실패');
        return;
      }
      setPhotos((prev) => [data.photo, ...prev]);
      setPhotoFile(null);
      setPhotoMemo('');
      setPhotoMessage('화장품 사진이 고객 전용 비공개 보관함에 저장되었습니다.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeleteRoutinePhoto = async (id: string) => {
    const res = await fetch(`/api/routine-photos/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="space-y-4">
      {showVerbalDisclosure && <VerbalDisclosureBanner showManageLink={false} />}

      {/* 기본 프로필 카드 */}
      <section className="hanji-card rounded-2xl p-5 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#2F5D50]" />
            <h1 className="font-editorial text-lg font-bold text-[#1F2421]">
              {user.name} 님의 마이페이지
            </h1>
          </div>
          <Link
            href="/login"
            className="text-xs font-semibold text-[#2F5D50] underline"
          >
            계정 전환
          </Link>
        </div>
        <p className="text-xs text-[#5C645E]">
          {user.email} · 체질: {user.constitution_type ?? '미등록(문진 기반)'}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {user.allergies_json.length > 0 ? (
            user.allergies_json.map((a) => (
              <span
                key={a}
                className="rounded-full bg-[#FEF3F2] border border-[#FECDCA] px-2.5 py-0.5 text-[11px] font-medium text-[#B42318]"
              >
                알러지 배제: {a}
              </span>
            ))
          ) : (
            <span className="text-[11px] text-[#5C645E]">등록된 알러지 없음</span>
          )}
        </div>
      </section>

      {/* 호르몬 민감정보 관리 (수정 / 원장 공유 토글 / 원클릭 Hard Delete) */}
      {user.gender !== 'male' && (
        <section className="hanji-card rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#2F5D50]">
              <Lock className="w-4 h-4" />
              <h2 className="font-editorial text-base font-bold text-[#1F2421]">
                호르몬·생애주기 프라이버시 관리
              </h2>
            </div>
          </div>

          {hormonalMessage && (
            <p className="rounded-xl bg-[#E5EFEA] px-3 py-2 text-xs font-medium text-[#2F5D50]">
              {hormonalMessage}
            </p>
          )}

          {/* 원장 차트 공유 토글 */}
          <label className="rounded-xl border border-[#C6DDD1] bg-[#E5EFEA]/50 p-3.5 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-[#1F2421]">
                원장님 상담 차트에 호르몬 정보 공유하기
              </p>
              <p className="text-[11px] text-[#5C645E]">
                OFF 시 데이터베이스 RLS 정책으로 원장 열람이 즉시 차단됩니다.
              </p>
            </div>
            <input
              id="mypage-share-toggle"
              type="checkbox"
              checked={shareWithAdmin}
              disabled={savingHormone}
              onChange={(e) => handleToggleShare(e.target.checked)}
              className="h-4 w-4 accent-[#2F5D50]"
            />
          </label>

          <div className="grid grid-cols-1 gap-2.5 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-[#1F2421]">임신·수유 상태</label>
              <select
                value={pregnancyStatus}
                onChange={(e) => setPregnancyStatus(e.target.value as PregnancyStatus)}
                className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              >
                {(Object.keys(PREGNANCY_LABELS) as PregnancyStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {PREGNANCY_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[#1F2421]">갱년기 상태</label>
              <select
                value={menopauseStatus}
                onChange={(e) => setMenopauseStatus(e.target.value as MenopauseStatus)}
                className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              >
                {(Object.keys(MENOPAUSE_LABELS) as MenopauseStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {MENOPAUSE_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[#1F2421]">현재 생리/배란 주기</label>
              <select
                value={cyclePhase}
                onChange={(e) => setCyclePhase(e.target.value as CyclePhase)}
                className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              >
                {(Object.keys(CYCLE_LABELS) as CyclePhase[]).map((k) => (
                  <option key={k} value={k}>
                    {CYCLE_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] text-[#5C645E]">최근 생리 시작일</label>
                <input
                  type="date"
                  value={lastPeriodStartDate}
                  onChange={(e) => setLastPeriodStartDate(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-[#5C645E]">평균 주기 일수</label>
                <input
                  type="number"
                  min={18}
                  max={60}
                  value={avgCycleDays}
                  onChange={(e) => setAvgCycleDays(Number(e.target.value) || 28)}
                  className="w-full rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="button"
              disabled={savingHormone}
              onClick={() => saveHormonal()}
              className="flex-1 rounded-xl bg-[#2F5D50] text-white py-2.5 text-xs font-semibold hover:bg-[#24483E]"
            >
              호르몬 정보 저장하기
            </button>
            <button
              type="button"
              disabled={savingHormone}
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] text-[#B42318] px-3.5 py-2.5 text-xs font-semibold hover:bg-[#FEE4E2]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              호르몬 정보 완전 삭제
            </button>
          </div>
        </section>
      )}

      {/* 내 화장품/전성분 사진 보관함 (고객 본인 전용) */}
      <section id="routine-photos" className="hanji-card rounded-2xl p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#2F5D50]">
            <Camera className="w-4 h-4" />
            <h2 className="font-editorial text-base font-bold text-[#1F2421]">
              내 화장품/전성분 사진 보관함
            </h2>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-[#E5EFEA] px-2.5 py-0.5 text-[10px] font-semibold text-[#2F5D50]">
            본인 전용 비공개
          </span>
        </div>
        <p className="text-[11px] text-[#5C645E] leading-relaxed">
          사용 중인 클렌저·기초 제품이나 뒷면 전성분 사진을 보관하세요. 이 사진은{' '}
          <strong>고객 본인만 열람</strong>할 수 있으며 관리자 화면에 노출되지 않습니다.
        </p>

        {photoMessage && (
          <p className="rounded-xl bg-[#E5EFEA] px-3 py-2 text-xs text-[#2F5D50]">
            {photoMessage}
          </p>
        )}

        <form onSubmit={handleUploadRoutinePhoto} className="space-y-2.5 bg-[#FAF7F2] rounded-xl p-3.5 border border-[#E5DEC9]">
          <div className="grid grid-cols-2 gap-2">
            <select
              value={photoCategory}
              onChange={(e) => setPhotoCategory(e.target.value)}
              className="rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2 text-xs"
            >
              <option value="클렌저">클렌저</option>
              <option value="기초 케어">기초 케어</option>
              <option value="기능성/세럼">기능성/세럼</option>
              <option value="자외선차단제">자외선차단제</option>
              <option value="전성분 라벨">전성분 라벨</option>
            </select>
            <input
              type="file"
              accept="image/*"
              aria-label="화장품 사진 파일 선택"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              className="text-[11px] text-[#5C645E] file:mr-2 file:rounded-lg file:border file:border-[#E5DEC9] file:bg-white file:px-2 file:py-1 file:text-[11px]"
            />
          </div>
          <input
            type="text"
            value={photoMemo}
            onChange={(e) => setPhotoMemo(e.target.value)}
            placeholder="제품 메모 또는 사용감 (예: 세안 후 당김 있음)"
            className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={uploadingPhoto}
            className="w-full rounded-xl bg-[#2F5D50] text-white py-2.5 text-xs font-semibold hover:bg-[#24483E] disabled:opacity-60"
          >
            {uploadingPhoto ? '업로드 중...' : '화장품 사진 보관함에 추가'}
          </button>
        </form>

        {photos.length === 0 ? (
          <p className="text-center py-3 text-xs text-[#5C645E]">
            아직 보관된 화장품 사진이 없습니다.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {photos.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-[#E5DEC9] bg-white overflow-hidden flex flex-col"
              >
                {p.signedUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.signedUrl}
                    alt={`${p.category} 사진`}
                    className="h-32 w-full object-cover bg-[#F2ECE1]"
                  />
                )}
                <div className="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-[#2F5D50]">{p.category}</span>
                    <p className="text-[11px] text-[#1F2421] line-clamp-2">
                      {p.memo || '메모 없음'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteRoutinePhoto(p.id)}
                    className="text-left text-[11px] font-semibold text-[#B42318] pt-1"
                  >
                    사진 삭제
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 원클릭 완전 삭제 확인 모달 */}
      {confirmDeleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1F2421]/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 border border-[#E5DEC9]">
            <div className="flex items-start gap-2.5 text-[#B42318]">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold">호르몬 정보 영구 삭제</h3>
                <p className="text-xs text-[#5C645E] mt-1 leading-relaxed">
                  실행 시 호르몬 프로필이 즉시 완전 삭제(Hard Delete)되며, 과거 진단의 호르몬
                  스냅샷과 트래커 주기/상열 기록도 모두 일괄 익명화(NULL)됩니다.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="flex-1 rounded-xl border border-[#E5DEC9] py-2.5 text-xs font-semibold"
              >
                취소
              </button>
              <button
                type="button"
                disabled={savingHormone}
                onClick={handleHardDeleteHormonal}
                className="flex-1 rounded-xl bg-[#B42318] text-white py-2.5 text-xs font-semibold"
              >
                완전 삭제 실행
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

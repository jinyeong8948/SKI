import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readLocalDb, resetLocalDbForTests } from '@/lib/data/local-store';
import {
  createRoutinePhoto,
  getCustomerDetailForAdmin,
  getCustomerListForAdmin,
  getRoutinePhotosForCustomer,
  getUserHormonalProfile,
  hardDeleteHormonalData,
} from '@/lib/data/repository';
import { getSignedPhotoUrlForActor } from '@/lib/photos/signed-url';
import type { UserProfile } from '@/domain/types';

let tempDir: string;

const ADMIN_ID = '00000000-0000-4000-8000-000000000099';
const SHARED_PREGNANT_ID = '00000000-0000-4000-8000-000000000002';
const PRIVATE_MOM_ID = '00000000-0000-4000-8000-000000000003';
const CUSTOMER_A_ID = '00000000-0000-4000-8000-000000000001';

let adminActor: UserProfile;
let customerA: UserProfile;
let privateMom: UserProfile;

describe('Privacy, RLS Parity & Hard Delete (PRD v2 Section 9 & 10.2)', () => {
  beforeAll(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ski-rls-test-'));
    process.env.SKI_DATA_DIR = tempDir;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  beforeEach(async () => {
    await resetLocalDbForTests();
    const db = await readLocalDb();
    adminActor = db.users.find((u) => u.id === ADMIN_ID)!;
    customerA = db.users.find((u) => u.id === CUSTOMER_A_ID)!;
    privateMom = db.users.find((u) => u.id === PRIVATE_MOM_ID)!;
  });

  afterAll(async () => {
    delete process.env.SKI_DATA_DIR;
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('blocks admin from viewing hormonal profile and safety badges when share_with_admin=false', async () => {
    // Private lactating mom has share_with_admin = false
    const hiddenProfile = await getUserHormonalProfile(adminActor, PRIVATE_MOM_ID);
    expect(hiddenProfile).toBeNull();

    // Shared pregnant mom has share_with_admin = true
    const visibleProfile = await getUserHormonalProfile(adminActor, SHARED_PREGNANT_ID);
    expect(visibleProfile).not.toBeNull();
    expect(visibleProfile?.pregnancy_status).toBe('trimester_2');

    // Customer list for admin shows badge for shared pregnant, 0 badges for private mom
    const list = await getCustomerListForAdmin(adminActor);
    const sharedSummary = list.find((c) => c.user.id === SHARED_PREGNANT_ID)!;
    const privateSummary = list.find((c) => c.user.id === PRIVATE_MOM_ID)!;

    expect(sharedSummary.hormonalShared).toBe(true);
    expect(sharedSummary.safetyBadges.some((b) => b.label === '[임신 중]')).toBe(true);
    expect(privateSummary.hormonalShared).toBe(false);
    expect(privateSummary.safetyBadges).toEqual([]);

    // Customer detail for admin strips hormonalProfile, hormonal_snapshot_json, and answers hormonal fields
    const detail = await getCustomerDetailForAdmin(adminActor, PRIVATE_MOM_ID);
    expect(detail).not.toBeNull();
    expect(detail!.hormonalProfile).toBeNull();
    expect(detail!.safetyBadges).toEqual([]);
    for (const a of detail!.assessments) {
      expect(a.hormonal_snapshot_json).toBeNull();
      expect(a.answers_json.pregnancyStatus).toBe('declined');
    }

    // Customer herself can still see her own hormonal profile
    const ownProfile = await getUserHormonalProfile(privateMom, PRIVATE_MOM_ID);
    expect(ownProfile?.pregnancy_status).toBe('postpartum_lactating');
  });

  it('hard-deletes user_hormonal_profiles and anonymizes assessments + improvement_logs across all 3 tables', async () => {
    await hardDeleteHormonalData(CUSTOMER_A_ID);

    const db = await readLocalDb();
    const remainingProfiles = db.user_hormonal_profiles.filter(
      (h) => h.user_id === CUSTOMER_A_ID
    );
    expect(remainingProfiles).toHaveLength(0);

    const customerAssessments = db.assessments.filter((a) => a.user_id === CUSTOMER_A_ID);
    expect(customerAssessments.length).toBeGreaterThan(0);
    for (const a of customerAssessments) {
      expect(a.hormonal_snapshot_json).toBeNull();
      expect(a.answers_json.hormonalConsent).toBe(false);
    }

    const customerLogs = db.improvement_logs.filter((l) => l.user_id === CUSTOMER_A_ID);
    expect(customerLogs.length).toBeGreaterThan(0);
    for (const l of customerLogs) {
      expect(l.cycle_phase_tag).toBeNull();
      expect(l.hot_flash_score).toBeNull();
    }
  });

  it('restricts user_routine_photos strictly to owner (blocks other customers AND admin)', async () => {
    const photo = await createRoutinePhoto({
      actor: customerA,
      category: '토너',
      photoPath: `routine/${customerA.id}/sample.jpg`,
      memo: '화장품 전성분 사진',
    });

    // Owner sees photo and receives signed URL
    const ownPhotos = await getRoutinePhotosForCustomer(customerA);
    expect(ownPhotos).toHaveLength(1);
    expect(ownPhotos[0].signedUrl).toContain('/api/photos/signed?token=');

    // Other customer cannot list or generate signed URL
    const otherPhotos = await getRoutinePhotosForCustomer(privateMom);
    expect(otherPhotos).toHaveLength(0);
    const otherSignedUrl = await getSignedPhotoUrlForActor({
      storagePath: photo.photo_path,
      actorId: privateMom.id,
      actorRole: privateMom.role,
    });
    expect(otherSignedUrl).toBeNull();

    // Admin ALSO cannot view or sign customer's routine photo (PRD Section 9.2)
    const adminSignedUrl = await getSignedPhotoUrlForActor({
      storagePath: photo.photo_path,
      actorId: adminActor.id,
      actorRole: adminActor.role,
    });
    expect(adminSignedUrl).toBeNull();
  });
});

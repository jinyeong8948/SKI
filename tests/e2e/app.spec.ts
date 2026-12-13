import fs from 'fs';
import path from 'path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = '/tmp/e2e-screenshots';
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

// Minimal valid 1x1 PNG buffer for photo upload tests
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

test.describe('GYEOL-ON PRD v2 End-to-End Verification', () => {
  test('Customer mobile flow: onboarding, privacy banners, 4-step wizard skip, 8-tab report, tracker, compare, and mypage hard delete', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chrome', 'Mobile viewport customer test');

    // 1. Public Onboarding Home
    await page.goto('/');
    await expect(page.getByText('의료 행위 오인 방지 안내')).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    // 2. Private lactating mom -> Verbal disclosure banner
    await page.goto('/login');
    await page.getByRole('button', { name: /이수진 \(수유 중/ }).click();
    await page.waitForURL('/');
    await expect(
      page.getByText('샵 방문 시 원장님께 구두로 꼭 알려주세요')
    ).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-private-home.png') });

    // 3. Pregnant mom -> 8-tab report & Dual Hard Blacklist
    await page.goto('/login');
    await page.getByRole('button', { name: /박지민 \(임신 중기/ }).click();
    await page.waitForURL('/');
    await page.getByRole('link', { name: /8대 솔루션 리포트/ }).click();
    await page.waitForURL(/\/report\//);
    await expect(page.getByText('임신 준비·임신·수유 안전 최우선 모드')).toBeVisible();

    // Check ingredients & matched products tab (Hard Blacklist)
    await page.getByRole('tab', { name: '성분·제품' }).click();
    await expect(page.getByText(/2중 Hard Blacklist 차단 현황/)).toBeVisible();
    // Contraindicated Retinol product must NEVER appear in matched cards
    await expect(page.getByText('레티놀 인텐시브 나이트 세럼')).toHaveCount(0);

    // Open product modal
    await page.getByRole('button', { name: /순수 무기자차 톤밸런스 선크림|마데카 판테놀 장벽 세럼/ }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: '확인', exact: true }).click();

    // Check Stop Products & Avoid Habits tabs
    await page.getByRole('tab', { name: '중단할 제품' }).click();
    await expect(page.getByText('내 화장품/전성분 사진 보관하기 (선택)')).toBeVisible();
    await page.getByRole('tab', { name: '조심할 습관' }).click();
    await expect(page.getByText("8. 조심할 생활습관 (Don't List)")).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-report.png') });

    // 4. Menopause customer -> Tracker hot flash 5-point scale & cycle overlay
    await page.goto('/login');
    await page.getByRole('button', { name: /최미경 \(갱년기/ }).click();
    await page.waitForURL('/');
    await page.goto('/tracker');
    await expect(page.getByTestId('menopause-hot-flash-scale')).toBeVisible();
    await page.getByPlaceholder('오늘 피부 반응이나 특이사항을 기록하세요').fill('E2E 상열 체크인 테스트');
    await page.getByRole('button', { name: '오늘 체크인 저장하기' }).click();
    await expect(page.getByText('오늘 피부 컨디션 체크인이 기록되었습니다.')).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-tracker.png') });

    // 5. General customer (김서연) -> 6-week reassessment banner -> 4-step wizard with unknownProducts skip -> Compare -> MyPage photo & hard delete
    await page.goto('/login');
    await page.getByRole('button', { name: /김서연 \(일반 고객\)/ }).click();
    await page.waitForURL('/');
    await expect(page.getByText('피부 컨디션 재진단 시점이 도래했습니다')).toBeVisible();

    await page.goto('/assessment');
    // Step 1: check hormonal opt-in + pregnancy hides cycle input, then reset to none
    await expect(page.getByTestId('hormonal-section')).toBeVisible();
    await page.getByRole('button', { name: '임신 초기 (1~12주)' }).click();
    await expect(page.getByText('③ 생리 / 배란 주기')).toHaveCount(0);
    await page.getByRole('button', { name: '해당 없음' }).first().click();
    await expect(page.getByText('③ 생리 / 배란 주기')).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-wizard-step1.png') });
    await page.getByRole('button', { name: '다음 단계' }).click();

    // Step 2: both unknown -> 7-question mini quiz visible
    await expect(page.getByText("체질 '모름' 자동 문진")).toBeVisible();
    await page.getByRole('button', { name: '다음 단계' }).click();

    // Step 3: pick concern + unknownProducts skip
    await page.getByRole('button', { name: '속당김' }).click();
    await page.locator('#unknown-products-toggle').check();
    await expect(page.getByText('4. 주요 사용 제품군 및 제형')).toHaveCount(0);
    await page.getByRole('button', { name: '다음 단계' }).click();

    // Step 4: submit
    await page.getByRole('button', { name: '8시간 이상(장시간 좌식)' }).click();
    await page.getByRole('button', { name: /진단 완료 및 8대 리포트 보기/ }).click();
    await page.waitForURL(/\/report\/[0-9a-f-]+/);
    await expect(page.getByText('의료 행위 오인 방지 안내').first()).toBeVisible();

    // 1:1 Compare Report
    await page.goto('/report/compare');
    await expect(page.getByText('과거 vs 현재 1:1 비교 리포트')).toBeVisible();
    await expect(page.getByText('도출 피부 타입 변화')).toBeVisible();

    // MyPage: Upload & delete routine photo + One-click Hormonal Hard Delete
    await page.goto('/mypage');
    const tmpPhotoPath = path.join(SCREENSHOT_DIR, 'test-cosmetic.png');
    fs.writeFileSync(tmpPhotoPath, TINY_PNG);
    await page.getByLabel('화장품 사진 파일 선택').setInputFiles(tmpPhotoPath);
    await page.getByPlaceholder(/제품 메모/).fill('테스트 수분 토너 전성분');
    await page.getByRole('button', { name: '화장품 사진 보관함에 추가' }).click();
    await expect(page.getByText('테스트 수분 토너 전성분')).toBeVisible();
    await page.getByRole('button', { name: '사진 삭제' }).first().click();

    // One-click hard delete
    await page.getByRole('button', { name: '호르몬 정보 완전 삭제' }).click();
    await page.getByRole('button', { name: '완전 삭제 실행' }).click();
    await expect(
      page.getByText(/3개 테이블.*영구 삭제 및 익명화되었습니다/)
    ).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-mypage.png') });
  });

  test('Admin desktop flow: RLS safety badge isolation, consultation publishing, and master DB CRUD', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'Desktop viewport admin test');

    await page.goto('/login');
    await page.getByRole('button', { name: /윤지혜 원장 \(샵 관리자\)/ }).click();
    await page.waitForURL('/admin/customers');

    // Verify 박지민 (shared=true) shows [임신 중], while 이수진 (shared=false) does NOT expose [수유 중]
    const jiminCard = page.locator('a', { hasText: '박지민' });
    await expect(jiminCard.getByText('[임신 중]')).toBeVisible();

    const sujinCard = page.locator('a', { hasText: '이수진' });
    await expect(sujinCard.getByText('[수유 중]')).toHaveCount(0);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-admin-customers.png') });

    // Open private lactating mom detail -> must show non-shared notice and 0 pregnancy/lactating alerts
    await sujinCard.click();
    await page.waitForURL(/\/admin\/customers\//);
    await expect(page.getByText('비공유(또는 미등록)')).toBeVisible();
    await expect(page.getByText('내 화장품/전성분 사진 보관함')).toHaveCount(0);

    // Open shared pregnant mom detail -> top fixed [임신 중] warning & publish consultation note
    await page.goto('/admin/customers');
    await page.locator('a', { hasText: '박지민' }).click();
    await page.waitForURL(/\/admin\/customers\//);
    await expect(page.getByText('[임신 중] 시술 안전 주의')).toBeVisible();
    await page
      .getByPlaceholder(/저자극 세라마이드 수분 팩/)
      .fill('임신 중기 무향 진정 팩 관리');
    await page
      .getByPlaceholder(/고객 앱 상담 화면에 즉시 전송됩니다/)
      .fill('레티놀·BHA 배제하고 판테놀 세럼 위주로 사용해주세요.');
    await page.getByRole('button', { name: '고객 화면으로 상담 코멘트 발행' }).click();
    await expect(
      page.getByText('시술 요약 및 고객 홈케어 코멘트가 발행되었습니다.')
    ).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-admin-detail.png') });

    // Products & Ingredients DB
    await page.goto('/admin/products');
    await expect(page.getByText('중립 제품 & 성분 안전 마스터 DB')).toBeVisible();
    await page.getByRole('button', { name: /성분 안전 등급/ }).click();
    await expect(page.getByText('레티놀', { exact: true })).toBeVisible();

    // Settings (8 guides & weights)
    await page.goto('/admin/settings');
    await expect(page.getByText('8대 피부 타입 가이드 & 판별 가중치 설정')).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-admin-settings.png') });
  });
});

import { buildUserBlacklist, matchProducts } from '../matching/engine';
import {
  CYCLE_LABELS,
  MENOPAUSE_LABELS,
  PREGNANCY_LABELS,
  detectAcuteMedicalSigns,
  isMenopauseActive,
  isPregnancyOrLactating,
} from '../scoring/hormonal';
import type {
  AssessmentAnswers,
  AssessmentRecord,
  AvoidHabitItem,
  EightTabReport,
  IngredientMaster,
  ProductMaster,
  SkinTypeCode,
  SkinTypeMaster,
  StopProductItem,
  UserProductIssueRecord,
} from '../types';

function computeWaterTargetMl(answers: AssessmentAnswers): number {
  let baseMl = 1600;
  if (answers.waterIntake === 'under_500' || answers.waterIntake === '500_1000') {
    baseMl += 150;
  } else if (answers.waterIntake === 'over_2000') {
    baseMl = 2000;
  }

  if (answers.season === 'summer') baseMl += 200;
  if (
    answers.indoorEnvironments.includes('dry_no_humidifier') ||
    answers.indoorEnvironments.includes('hvac_exposure') ||
    answers.indoorEnvironments.includes('high_rise')
  ) {
    baseMl += 150;
  }
  if (answers.sittingHours === 'over_8') baseMl += 100;
  if (isPregnancyOrLactating(answers.pregnancyStatus)) baseMl += 200;
  if (isMenopauseActive(answers.menopauseStatus)) baseMl += 150;

  return Math.min(2400, Math.max(1500, Math.round(baseMl / 50) * 50));
}

function buildStopProductsList(
  selectedCodes: SkinTypeCode[],
  isPregnantMode: boolean
): StopProductItem[] {
  const items: StopProductItem[] = [];
  const codeSet = new Set(selectedCodes);

  if (isPregnantMode) {
    items.push({
      category: '기능성 안티에이징 / 트러블 케어',
      textureOrFeel: '고농축 앰플·나이트 크림·스팟 젤',
      labelKeywords: ['레티놀(Retinol)', '레티닐팔미테이트', '아다팔렌', '살리실산(BHA)', '하이드로퀴논'],
      reason: '임신 준비·임신·수유 중에는 비타민A 유도체 및 고농도 BHA 성분이 포함된 제품 사용을 중단해야 합니다.',
      priority: 'critical',
    });
    items.push({
      category: '아로마 오일 / 자외선차단제',
      textureOrFeel: '향이 강한 아로마 페이스 오일·일부 유기자차',
      labelKeywords: ['로즈마리·클라리세이지 오일', '옥시벤존(Benzophenone-3)'],
      reason: '고농축 에센셜 오일과 내분비 교란 우려 유기자차 대신 무향 보습막 및 무기자차(징크옥사이드)로 전환하세요.',
      priority: 'critical',
    });
  }

  if (codeSet.has('T5') || isPregnantMode) {
    items.push({
      category: '클렌저',
      textureOrFeel: '세안 직후 뽀드득하게 당기는 거품형 강알칼리 폼클렌저',
      labelKeywords: ['라우릴설페이트', '미리스틱애씨드/포타슘하이드록사이드 고함량'],
      reason: '표피 지질막을 과도하게 벗겨 따가움과 붉음증을 악화시킵니다.',
      priority: 'critical',
    });
    items.push({
      category: '토너 / 에센스',
      textureOrFeel: '화한 쿨링감·강한 꽃/허브 향이 나는 워터 토너',
      labelKeywords: ['멘톨(Menthol)', '변성알코올(Alcohol Denat.)', '인공향료(Fragrance/Parfum)'],
      reason: '자극성 휘발·착향 성분이 약해진 장벽에 즉각적인 홍조와 따가움을 유발합니다.',
      priority: 'critical',
    });
    items.push({
      category: '각질제거 제품',
      textureOrFeel: '거친 알갱이 스크럽·따가운 필링 패드',
      labelKeywords: ['호두껍질가루', '글리콜산(AHA) 고함량', '살리실산(BHA)'],
      reason: '장벽 회복 전까지 물리적·화학적 각질 탈락 제품을 일시 중단해야 합니다.',
      priority: 'recommended',
    });
  }

  if (codeSet.has('T2')) {
    items.push({
      category: '클렌저 / 밤',
      textureOrFeel: '유화가 덜 되어 미끈거리는 무거운 클렌징 오일·밤',
      labelKeywords: ['미네랄오일', '아이소프로필미리스테이트', '고유분 멀티밤'],
      reason: '잔여 유분막이 모공을 막아 열성 피지·면포 트러블을 유발할 수 있습니다.',
      priority: 'recommended',
    });
  }

  if (codeSet.has('T1') || codeSet.has('T3')) {
    items.push({
      category: '토너 / 오일 루틴',
      textureOrFeel: '화장솜으로 닦아내는 알코올 토너 또는 수분 크림 없는 오일 단독 도포',
      labelKeywords: ['에탄올', '변성알코올', '단독 오일 레이어링'],
      reason: '속수분 공급 없이 유분만 덮거나 마찰을 반복하면 속건조가 심화됩니다.',
      priority: 'recommended',
    });
  }

  if (codeSet.has('T4') || codeSet.has('T6')) {
    items.push({
      category: '마무리 크림 / 베이스',
      textureOrFeel: '밀리거나 겉도는 두꺼운 실리콘·왁스 겹바름 제품',
      labelKeywords: ['고점도 디메치콘 과다', '매트 프라이머'],
      reason: '턴오버가 정체된 각질 위에 두꺼운 막이 겹치면 유효 성분 흡수 및 배출을 저해합니다.',
      priority: 'recommended',
    });
  }

  if (items.length === 0) {
    items.push({
      category: '고강도 기능성 중복 사용',
      textureOrFeel: '고함량 비타민C·필링·레티놀 2종 이상 동시 레이어링',
      labelKeywords: ['AHA/BHA 고함량', '인공향료'],
      reason: '현재 균형 상태를 깨뜨리는 불필요한 과잉 자극 제품 조합을 줄여주세요.',
      priority: 'recommended',
    });
  }

  return items;
}

function buildAvoidHabitsList(
  answers: AssessmentAnswers,
  selectedCodes: SkinTypeCode[],
  primaryMaster: SkinTypeMaster
): AvoidHabitItem[] {
  const items: AvoidHabitItem[] = [];
  const indoor = new Set(answers.indoorEnvironments);
  const diets = new Set(answers.dietPatterns);

  if (
    indoor.has('high_rise') ||
    indoor.has('dry_no_humidifier') ||
    indoor.has('hvac_exposure') ||
    indoor.has('poor_ventilation')
  ) {
    items.push({
      title: '난방·에어컨 직풍 및 건조 실내 장시간 체류 금지',
      detail:
        '가습기나 젖은 수건 없이 건조한 고층·냉난방 환경에서 장시간 체류하거나 취침하면 경피 수분 손실이 급증합니다.',
      sourceTag: '주거·실내 환경',
    });
  }

  if (answers.sittingHours === 'over_8' || answers.sittingHours === '6_to_8') {
    items.push({
      title: '2시간 이상 미동 없이 앉아있기 & 다리 꼬기 금지',
      detail:
        '장시간 좌식은 하체 기혈·림프 순환을 막아 안면 붓기, 냉증, 상열하한을 악화시킵니다. 1시간마다 일어나 종아리를 풀어주세요.',
      sourceTag: '하루 좌식 시간',
    });
  }

  if (
    answers.bowelPattern === 'constipation_under_2_week' ||
    answers.bowelPattern === 'every_2_3_days_hard'
  ) {
    items.push({
      title: '기상 직후 물 대신 아이스 커피 마시기 & 야식 금지',
      detail:
        '변비·잔변감은 한의학 폐–대장 표리 관계상 안면 열감과 염증성 트러블을 유발합니다. 기상 후 미온수 1컵부터 섭취하세요.',
      sourceTag: '배변 주기',
    });
  } else if (answers.bowelPattern === 'loose_frequent') {
    items.push({
      title: '공복 찬 음료·생채소 과다 섭취 금지',
      detail:
        '잦은 묽은 변은 비위 허한 신호로 수분 흡수력이 떨어집니다. 따뜻한 음식과 미온수 위주로 드세요.',
      sourceTag: '배변 주기',
    });
  }

  if (answers.washTemp === 'hot' || selectedCodes.includes('T1') || isMenopauseActive(answers.menopauseStatus)) {
    items.push({
      title: '샤워기 뜨거운 물로 직접 세안 & 사우나 장시간 노출 금지',
      detail:
        '고온수 직수와 사우나는 모세혈관 확장·홍조·상열감을 즉각 악화시킵니다.',
      sourceTag: isMenopauseActive(answers.menopauseStatus) ? '상열·세안 수온' : '피부 열감',
    });
  }

  if (answers.bedtime === 'late_night' || answers.sleepHours < 6) {
    items.push({
      title: '자정 이후 취침 및 취침 직전 스마트폰 과다 사용',
      detail:
        '피부 재생 골든타임(23시~02시) 수면 부족은 장벽 회복과 호르몬 밸런스를 무너뜨립니다.',
      sourceTag: '수면 지표',
    });
  }

  if (diets.has('spicy_stimulating') || diets.has('sugar_refined') || diets.has('late_snack_alcohol')) {
    items.push({
      title: '자극적 매운 음식·당류·늦은 야식과 음주 연달아 섭취하기',
      detail:
        '체내 습열과 혈당 스파이크를 유발해 피지 분비, 부종, 염증 반응을 키웁니다.',
      sourceTag: '식습관 패턴',
    });
  }

  if (items.length === 0) {
    items.push({
      title: `${primaryMaster.name} 주의 습관 점검`,
      detail: primaryMaster.avoid_habits_guide,
      sourceTag: primaryMaster.code,
    });
  }

  return items;
}

export function buildEightTabReport(params: {
  assessment: AssessmentRecord;
  skinTypes: SkinTypeMaster[];
  products: ProductMaster[];
  ingredientsMaster: IngredientMaster[];
  userAllergies: string[];
  productIssues: Array<Pick<UserProductIssueRecord, 'suspected_ingredients_json'>>;
}): EightTabReport {
  const { assessment, skinTypes, products, ingredientsMaster, userAllergies, productIssues } = params;
  const answers = assessment.answers_json;
  const selectedCodes = assessment.result_skin_types_json;
  const selectedTypes = selectedCodes
    .map((c) => skinTypes.find((s) => s.code === c))
    .filter((s): s is SkinTypeMaster => Boolean(s));

  const primaryType = selectedTypes[0] ?? skinTypes[0];
  const secondaryTypes = selectedTypes.slice(1);

  const pregnancyStatus =
    assessment.hormonal_snapshot_json?.pregnancyStatus ??
    (answers.hormonalConsent ? answers.pregnancyStatus : 'none');
  const menopauseStatus =
    assessment.hormonal_snapshot_json?.menopauseStatus ??
    (answers.hormonalConsent ? answers.menopauseStatus : 'none');
  const cyclePhase =
    assessment.hormonal_snapshot_json?.cyclePhase ??
    (answers.hormonalConsent ? answers.cyclePhase : 'none');

  // 1순위: 임신/준비/수유 안전 규칙
  const isPregnancySafeMode = isPregnancyOrLactating(pregnancyStatus);
  // 2순위: T5 풍민감형 장벽 보호 규칙
  const isT5BarrierPriorityMode = selectedCodes.includes('T5');
  const t5Master = skinTypes.find((s) => s.code === 'T5');

  const hormonalNotes: string[] = [];
  if (isPregnancySafeMode) {
    hormonalNotes.push(`${PREGNANCY_LABELS[pregnancyStatus]} 안전 필터링 적용 중`);
  }
  if (menopauseStatus !== 'none' && menopauseStatus !== 'declined') {
    hormonalNotes.push(MENOPAUSE_LABELS[menopauseStatus]);
  }
  if (cyclePhase !== 'none') {
    hormonalNotes.push(`현재 주기: ${CYCLE_LABELS[cyclePhase]}`);
  }

  const hormonalOverlaySummary = hormonalNotes.length > 0 ? hormonalNotes.join(' · ') : null;

  let safetyAlertMessage: string | null = null;
  if (isPregnancySafeMode) {
    safetyAlertMessage =
      '임신 준비·임신·수유 안전 최우선 모드가 적용되었습니다. 레티노이드·살리실산(BHA)·하이드로퀴논·고농축 에센셜 오일이 포함된 제품은 추천에서 100% 배제되며, 마사지·각질 케어는 안전 대체 가이드로 전환되었습니다.';
  } else if (isT5BarrierPriorityMode && selectedCodes.includes('T6')) {
    safetyAlertMessage =
      'T5(풍민감형) 장벽 보호 우선 규칙이 적용되어 T6(조각질형)의 각질 제거 권장 대신 장벽 회복·저자극 관리 지침으로 자동 전환되었습니다.';
  }

  // 탭 1. 생활습관
  const lifestyleBullets: string[] = [primaryType.lifestyle_guide];
  for (const sec of secondaryTypes) {
    lifestyleBullets.push(`[보조 · ${sec.name}] ${sec.lifestyle_guide}`);
  }
  if (
    answers.indoorEnvironments.includes('dry_no_humidifier') ||
    answers.indoorEnvironments.includes('high_rise') ||
    answers.indoorEnvironments.includes('hvac_exposure')
  ) {
    lifestyleBullets.push(
      '[주거·환경 맞춤] 건조한 실내·고층·냉난방 노출이 확인되어 가습기 가동(45~55%) 및 취침 전 수분 레이어링을 권장합니다.'
    );
  }
  if (answers.sittingHours === 'over_8') {
    lifestyleBullets.push(
      '[좌식 습관 맞춤] 하루 8시간 이상 좌식 생활로 하체·림프 순환이 저하되기 쉬우므로 50분마다 2분 기립 스트레칭을 병행하세요.'
    );
  }

  // 탭 2. 각질제거 (1순위 임신안전 > 2순위 T5 장벽보호 > 3순위 주타입)
  let exfoliationSummary = primaryType.exfoliation_guide;
  let exfoliationReplaced = false;
  let exfoliationBadgeText: string | undefined;
  const avoidExfoliationMethods = ['거친 알갱이 물리 스크럽', '매일 반복하는 필링 패드'];

  if (isPregnancySafeMode) {
    exfoliationSummary = primaryType.pregnancy_safe_exfoliation_guide;
    exfoliationReplaced = true;
    exfoliationBadgeText = '임신·수유 안전 각질 대체 가이드 적용';
    avoidExfoliationMethods.push('고함량 AHA/BHA(살리실산) 화학적 필링', '레티놀/레티노이드 각질 턴오버 제품');
  } else if (isT5BarrierPriorityMode && t5Master) {
    exfoliationSummary = t5Master.exfoliation_guide;
    exfoliationReplaced = primaryType.code !== 'T5';
    if (exfoliationReplaced) {
      exfoliationBadgeText = 'T5 풍민감형 장벽 보호 우선 규칙 적용';
    }
    avoidExfoliationMethods.push('고농도 산성 토너', '강한 고마주 마찰');
  } else if (cyclePhase === 'menstrual' || cyclePhase === 'luteal') {
    exfoliationSummary = `${primaryType.exfoliation_guide} (현재 ${CYCLE_LABELS[cyclePhase]} 구간이므로 각질 케어 주기를 평소의 절반으로 늦추고 저자극 진정에 집중하세요.)`;
  }

  // 탭 3. 식습관
  const dietExtra: string[] = [];
  if (answers.bowelPattern === 'constipation_under_2_week' || answers.bowelPattern === 'every_2_3_days_hard') {
    dietExtra.push(
      '배변 정체(장–피부 축) 개선을 위해 아침 공복 미온수 1컵, 수용성 식이섬유(해조류·귀리·양배추), 발효 식품을 우선 배치하세요.'
    );
  } else if (answers.bowelPattern === 'loose_frequent') {
    dietExtra.push(
      '잦은 묽은 변 경향이 있어 찬 샐러드·생과일 공복 섭취를 피하고 익힌 채소·부드러운 미음·생강차를 권장합니다.'
    );
  }
  if (isMenopauseActive(menopauseStatus)) {
    dietExtra.push(
      '갱년기 상열·홍조 완화를 위해 고추·마라·진한 커피·알코올을 줄이고 검은콩·석류·두부·서늘한 채소를 자주 섭취하세요.'
    );
  }

  // 탭 4. 수분 섭취
  const dailyTargetMl = computeWaterTargetMl(answers);
  const dailyCups = Math.round(dailyTargetMl / 200);
  const waterExtra: string[] = [];
  if (answers.sittingHours === 'over_8') {
    waterExtra.push('장시간 좌식 근무자는 1시간마다 미온수 반 컵을 마시고 자리에서 일어나는 습관을 연결하세요.');
  }
  if (answers.indoorEnvironments.includes('hvac_exposure')) {
    waterExtra.push('냉난방 바람이 닿는 실내에서는 목이 마르기 전 30~40분 간격으로 소량씩 수분을 보충하세요.');
  }

  // 탭 5. 셀프 마사지 (1순위 임신안전 > 2순위 T5 프레싱 > 3순위 주타입)
  let massageSummary = primaryType.massage_guide;
  let massageReplaced = false;
  let massageBadgeText: string | undefined;
  let massageSteps: string[] = [
    '1단계: 세안 후 미지근한 손바닥을 5초간 비벼 온기를 맞춥니다.',
    '2단계: 보습 크림 또는 수분 젤을 충분히 바른 뒤 피부 마찰 없이 진행합니다.',
    '3단계: 얼굴 중심에서 바깥쪽, 귀 뒤에서 쇄골 방향으로 부드럽게 순환을 마무리합니다.',
  ];

  if (isPregnancySafeMode) {
    massageSummary = primaryType.pregnancy_safe_massage_guide;
    massageReplaced = true;
    massageBadgeText = '임신·수유 안전 마사지 대체 (금기 혈자리 배제)';
    massageSteps = [
      '1단계 (안전 자세): 허리와 다리가 편안한 자세로 앉아 어깨 힘을 뺍니다.',
      '2단계 (금기 혈자리 배제): 합곡(손)·삼음교(발목)·복부 강압 자극을 절대 시행하지 않습니다.',
      '3단계 (상부 이완): 승모근과 목 측면, 귀 뒤에서 쇄골 상단까지만 손가락 지문 면으로 가볍게 쓸어내립니다.',
    ];
  } else if (isT5BarrierPriorityMode && t5Master) {
    massageSummary = t5Master.massage_guide;
    massageReplaced = primaryType.code !== 'T5';
    if (massageReplaced) {
      massageBadgeText = 'T5 풍민감형 무마찰 프레싱 케어 우선 적용';
    }
    massageSteps = [
      '1단계: 문지르거나 괄사를 사용하는 마찰 자극을 중단합니다.',
      '2단계: 진정 장벽 크림을 넉넉히 도포합니다.',
      '3단계: 양 손바닥으로 볼과 이마를 5초씩 지그시 감싸 체온 흡수만 도와줍니다.',
    ];
  }

  // 탭 6. 필요 성분 & 중립 DB 제품 매칭 (2중 Hard Blacklist)
  const allAllergies = Array.from(
    new Set([
      ...userAllergies,
      ...answers.allergies.filter((a) => a !== 'none'),
      ...(answers.allergyDetailIngredients ?? []),
    ])
  );
  const allIssues = [
    ...productIssues,
    ...(answers.unknownProducts
      ? []
      : (answers.productIssues ?? []).map((p) => ({
          suspected_ingredients_json: p.suspectedIngredients,
        }))),
  ];

  const blacklist = buildUserBlacklist({
    allergies: allAllergies,
    productIssues: allIssues,
    pregnancyStatus,
    ingredientsMaster,
  });

  const { matched, excludedCount } = matchProducts({
    selectedTypeCodes: selectedCodes,
    skinTypes,
    products,
    ingredientsMaster,
    blacklist,
  });

  const recommendedIngredients = Array.from(
    new Set(selectedTypes.flatMap((t) => t.recommended_ingredients))
  );
  const avoidIngredients = Array.from(
    new Set([
      ...selectedTypes.flatMap((t) => t.avoid_ingredients),
      ...blacklist.map((b) => b.ingredientName),
    ])
  );

  // 탭 7. 중단할 제품 체크리스트
  const stopItems = buildStopProductsList(selectedCodes, isPregnancySafeMode);

  // 탭 8. 조심할 생활습관
  const avoidHabitItems = buildAvoidHabitsList(answers, selectedCodes, primaryType);

  return {
    primaryType,
    selectedTypes,
    isPregnancySafeMode,
    isT5BarrierPriorityMode,
    hormonalOverlaySummary,
    safetyAlertMessage,
    acuteMedicalAlert: detectAcuteMedicalSigns(answers),
    tabs: {
      lifestyle: {
        summary: primaryType.lifestyle_guide,
        bullets: lifestyleBullets,
        washTemp:
          primaryType.code === 'T1'
            ? '미온수(28~32℃) 시작 · 시원한 마무리'
            : '체온과 비슷한 미온수(32~35℃)',
        humidityTarget: '실내 적정 습도 45~55%',
      },
      exfoliation: {
        summary: exfoliationSummary,
        recommendedCycle: isPregnancySafeMode || isT5BarrierPriorityMode
          ? '산성·스크럽 중단 / 주 1회 이내 초저자극 물·효소 세안'
          : primaryType.code === 'T6'
            ? '주 1회 순한 효소/PHA 정돈'
            : '격주 1회 저자극 결 정돈',
        avoidMethods: Array.from(new Set(avoidExfoliationMethods)),
        safetyReplaced: exfoliationReplaced,
        safetyBadgeText: exfoliationBadgeText,
      },
      diet: {
        summary: primaryType.diet_guide,
        beneficialFoods:
          primaryType.code === 'T1' || primaryType.code === 'T2'
            ? ['오이', '배', '연근', '미나리', '녹두', '브로콜리', '보리차']
            : ['생강', '대추', '단호박', '미역·다시마', '검은콩', '발효식품'],
        limitFoods: ['고추·마라·강한 향신료', '정제 당류·과자', '늦은 야식 및 음주', '과도한 카페인'],
        extraNotes: dietExtra,
      },
      water: {
        dailyTargetMl,
        dailyCups,
        drinkingMethod: primaryType.water_guide,
        extraNotes: waterExtra,
      },
      massage: {
        summary: massageSummary,
        steps: massageSteps,
        safetyReplaced: massageReplaced,
        safetyBadgeText: massageBadgeText,
      },
      ingredientsProducts: {
        recommendedIngredients,
        avoidIngredients,
        blacklist,
        matchedProducts: matched,
        excludedProductCount: excludedCount,
      },
      stopProducts: {
        summary: primaryType.stop_products_guide,
        items: stopItems,
        unknownProductsHint: Boolean(answers.unknownProducts),
      },
      avoidHabits: {
        summary: primaryType.avoid_habits_guide,
        items: avoidHabitItems,
      },
    },
  };
}

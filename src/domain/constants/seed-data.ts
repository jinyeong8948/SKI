import type {
  IngredientMaster,
  ProductMaster,
  ScoringWeightsConfig,
  SkinTypeCode,
  SkinTypeMaster,
} from '../types';

export const SKIN_TYPE_CODES: SkinTypeCode[] = [
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
  'T6',
  'T7',
  'T8',
];

export const DEFAULT_SCORING_WEIGHTS: ScoringWeightsConfig = {
  constitutionWeight: 0.3,
  symptomWeight: 0.4,
  lifestyleEnvHormoneWeight: 0.3,
  multiTypeThreshold: 60,
  multiTypeGap: 20,
  maxSelectedTypes: 3,
};

export const SEED_SKIN_TYPES: SkinTypeMaster[] = [
  {
    code: 'T1',
    name: '화속건형',
    subtitle: '열감 속건조',
    description:
      '체표와 안면 상부로 열감이 쉽게 오르고 수분이 빠르게 증발하여 겉은 달아오르거나 번들거리지만 속은 당기는 상태입니다.',
    constitution_affinity: '소양인 / 토양·토음체질',
    lifestyle_guide:
      '세안 시 미온수(28~32℃)로 시작해 마지막 1~2회만 가볍게 시원한 물로 마무리하고, 실내 습도는 45~55%를 유지하세요. 자정 이전 취침과 취침 전 스마트폰 블루라이트 차단이 안면 상열 진정에 핵심입니다.',
    exfoliation_guide:
      '열감이 있는 상태에서의 물리적 스크럽은 홍조를 악화시킵니다. 주 1회 이내로 PHA 또는 약산성 효소 클렌저로만 가볍게 정돈하고, 붉음증이 심한 주간에는 각질 케어를 쉬어주세요.',
    diet_guide:
      '오이, 배, 연근, 녹두, 알로에, 보리차 등 성질이 서늘하고 수분을 보충하는 식재료를 권장합니다. 고추·마라·생강 다량 섭취, 과도한 카페인, 음주는 안면 열감을 가중하므로 제한하세요.',
    water_guide:
      '시원한 물보다는 실온의 생수나 미온수를 하루 1.6~2.0L(8~10컵) 기준으로 1시간마다 소량씩 나누어 마셔 열 순환과 속수분 충전을 동시에 돕습니다.',
    massage_guide:
      '귀 뒤 예풍혈에서 목 옆 흉쇄유돌근을 따라 쇄골 방향으로 부드럽게 쓸어내려 상부 열감을 배출하고, 쿨링된 세라믹 괄사나 손바닥으로 볼 중심에서 바깥으로 가볍게 압을 빼주세요.',
    pregnancy_safe_massage_guide:
      '[임신·수유 안전 마사지] 복부·하체 경혈 자극을 배제하고, 앉은 자세에서 귀 뒤에서 쇄골 상단까지 손가락 지문 면으로 천천히 쓸어내리는 순한 림프 이완 및 미지근한 수분 팩 진정만 시행합니다.',
    pregnancy_safe_exfoliation_guide:
      '[임신·수유 안전 각질 케어] 산성 필링(고함량 AHA/BHA)과 스크럽을 중단하고, 미온수 젖은 거즈나 저자극 효소 파우더 세안으로만 주 1회 30초 이내로 마찰 없이 정돈합니다.',
    stop_products_guide:
      '알코올 함량이 높은 닦아내는 토너(화장솜 잦은 마찰), 화한 쿨링감을 주는 멘톨·페퍼민트 고함량 제품, 수분 레이어링 없이 오일만 단독으로 덮는 루틴을 점검·중단하세요.',
    avoid_habits_guide:
      '뜨거운 샤워기 물로 직접 세안하기, 사우나·반신욕 장시간 노출, 에어컨·난방 직풍 아래 장시간 체류, 공복 아이스 커피 다량 섭취를 피하세요.',
    recommended_ingredients: ['판테놀', '히알루론산', '병풀추출물', '마데카소사이드', '어성초추출물', '베타글루칸', '알란토인'],
    avoid_ingredients: ['변성알코올', '멘톨', '글리콜산(AHA)', '인공향료'],
  },
  {
    code: 'T2',
    name: '온유막형',
    subtitle: '열성 피지과다',
    description:
      '체내 열기와 습기가 겹쳐 피지 분비가 왕성하고 모공 확장, 면포 및 열성 트러블이 쉽게 올라오는 상태입니다.',
    constitution_affinity: '태음인 습열 / 목양체질',
    lifestyle_guide:
      '과도한 2차 세안 대신 약산성 젤 클렌저로 유분막만 깔끔히 정돈하고, 베개 커버를 주 2회 이상 교체하세요. 실내 환기를 하루 3회 이상 실시해 습열 정체를 막는 것이 중요합니다.',
    exfoliation_guide:
      '주 1~2회 피지 조절에 도움을 주는 저자극 각질 케어(임신·수유 시 BHA 제외) 또는 LHA·효소 클렌저로 T존과 턱선 중심으로만 정돈하고, 압출 후에는 진정 케어만 진행하세요.',
    diet_guide:
      '미나리, 율무, 브로콜리, 녹차, 두부 등 담백하고 습열을 비우는 식단을 권장합니다. 당류·정제 탄수화물·튀김류·야식·음주는 피지선 자극의 직접적 원인이므로 절제하세요.',
    water_guide:
      '하루 1.8~2.2L(9~11컵)의 미온수 또는 옅은 보리·율무차를 규칙적으로 섭취해 노폐물 배출과 장내 수분 순환을 촉진하세요.',
    massage_guide:
      '광대뼈 아래에서 귀 앞쪽으로 가볍게 밀어주고, 턱 끝에서 귀 밑까지 가볍게 쓸어 올린 뒤 목 측면을 따라 쇄골 림프절로 배출하여 정체된 피지·노폐물 순환을 돕습니다.',
    pregnancy_safe_massage_guide:
      '[임신·수유 안전 마사지] 강압 경혈 지압 없이 턱선과 귀 앞 림프 라인을 손끝으로 가볍게 두드려 순환시키고, 차가운 알로에·병풀 젤로 유분 없는 수분 진정만 진행합니다.',
    pregnancy_safe_exfoliation_guide:
      '[임신·수유 안전 각질 케어] 살리실산(BHA) 및 레티노이드 계열 제품 사용을 즉시 중단하고, 점토·카올린 순한 워시오프 팩 또는 파파인 효소 세안으로 주 1회 T존만 부드럽게 관리합니다.',
    stop_products_guide:
      '유화가 불완전해 모공을 막는 무거운 클렌징 오일·밤, 시어버터·미네랄오일 위주의 고유분 멀티밤 과다 레이어링을 중단 점검하세요.',
    avoid_habits_guide:
      '손으로 트러블 습관적 만지기, 늦은 밤 기름진 야식과 음주, 세안 후 뽀드득거릴 때까지 반복 세안하여 보상 피지를 유발하는 습관을 피하세요.',
    recommended_ingredients: ['나이아신아마이드', '어성초추출물', '징크PCA', '병풀추출물', '녹차추출물', '판테놀'],
    avoid_ingredients: ['미네랄오일', '인공향료', '살리실산(BHA)'],
  },
  {
    code: 'T3',
    name: '냉메마름형',
    subtitle: '냉성 극건조',
    description:
      '말초 혈액 순환 저하와 체내 냉기로 피지선 및 수분 보유력이 모두 약화되어 잔주름·하얀 각질이 쉽게 생기는 상태입니다.',
    constitution_affinity: '소음인 / 수음·수양체질',
    lifestyle_guide:
      '찬물 세안을 피하고 체온과 비슷한 미온수 세안 후 물기가 마르기 전 3분 이내 보습제를 도포하세요. 실내 가습기를 가동(50~55%)하고 하체·복부 보온을 유지하세요.',
    exfoliation_guide:
      '지질 장벽이 얇은 상태이므로 알갱이 스크럽이나 잦은 각질 제거를 삼갑니다. 보습 크림 도포 후 월 2회 이내로 부드러운 밀크·로션 타입 필링만 최소한으로 적용하세요.',
    diet_guide:
      '생강, 대추, 계피, 부추, 단호박, 양파 등 비위(소화기)를 따뜻하게 데우고 기혈을 보충하는 온성 식단이 유리합니다. 생채소 과다·아이스 음료·찬 음식은 냉기를 심화시킵니다.',
    water_guide:
      '찬물 대신 따뜻한 미온수나 대추·생강 옅은 차를 하루 1.4~1.7L(7~8컵) 정도 소량씩 천천히 마셔 말초 순환과 세포 수분 흡수를 돕습니다.',
    massage_guide:
      '손바닥을 비벼 따뜻하게 만든 뒤 볼과 턱을 감싸 온기를 전달하고, 입가에서 관자놀이 방향으로 부드럽게 끌어올리며 스쿠알란·세라마이드 크림 흡수를 돕습니다.',
    pregnancy_safe_massage_guide:
      '[임신·수유 안전 마사지] 복부·발목 안쪽 지압을 피하고, 따뜻한 손바닥으로 얼굴 양 볼과 승모근을 10초간 지그시 감싸 체온을 높여주는 보온 마사지만 시행합니다.',
    pregnancy_safe_exfoliation_guide:
      '[임신·수유 안전 각질 케어] 물리적·화학적 각질 제거를 중단하고, 스팀 타월(미온)로 각질을 유연하게 한 뒤 세라마이드·스쿠알란 보습막을 충분히 덮어 자연 탈락을 유도합니다.',
    stop_products_guide:
      '세안 후 얼굴이 당기는 거품형 강알칼리 폼클렌저, 수분 크림 없이 오일만 단독 도포하는 습관, 알코올 기반 수렴 토너를 점검·중단하세요.',
    avoid_habits_guide:
      '차가운 물 세안, 찬 음료·아이스 아메리카노 상시 섭취, 젖은 머리로 찬 바람 쐬기, 난방 직풍 아래 가습 없이 수면하는 습관을 피하세요.',
    recommended_ingredients: ['세라마이드NP', '스쿠알란', '시어버터', '판테놀', '히알루론산', '인삼추출물', '마데카소사이드'],
    avoid_ingredients: ['변성알코올', '멘톨', '살리실산(BHA)', '호두껍질가루'],
  },
  {
    code: 'T4',
    name: '냉부종형',
    subtitle: '냉성 순환저하',
    description:
      '기초 체온과 수분 대사 속도가 낮아 아침 안면 부종, 칙칙한 안색, 탄력 저하가 함께 나타나기 쉬운 상태입니다.',
    constitution_affinity: '소음인·태음인 한습 / 수음·목음체질',
    lifestyle_guide:
      '기상 직후 가벼운 스트레칭과 미온수 1컵으로 수분 대사를 깨우고, 장시간 좌식 시 1시간마다 일어나 종아리·골반 순환을 돕는 움직임을 배치하세요.',
    exfoliation_guide:
      '혈행이 둔화되어 묵은 각질이 칙칙하게 쌓이기 쉬우므로 주 1회 따뜻한 스팀 타월 후 순한 고마주 또는 효소 세안으로 피부결을 정돈하세요.',
    diet_guide:
      '미역·다시마·검은콩·호박·생강·양배추 등 수분 대사와 혈행을 돕는 식품을 권장합니다. 짠 국물, 늦은 야식, 밀가루·찬 유제품은 부종을 심화시킵니다.',
    water_guide:
      '체온과 유사한 미온수를 하루 1.5~1.8L(7~9컵) 기준으로 낮 시간대 집중 섭취하고, 취침 2시간 전에는 과도한 수분 섭취를 줄여 아침 부종을 예방하세요.',
    massage_guide:
      '눈 앞머리 정명혈에서 관자놀이로 가볍게 훑어주고, 귀 뒤에서 쇄골 패인 곳(결분혈)까지 5회 이상 림프 드레니쥐를 시행해 정체된 수분과 노폐물을 배출하세요.',
    pregnancy_safe_massage_guide:
      '[임신·수유 안전 마사지] 자궁 수축 우려가 있는 합곡·삼음교 지압과 강한 복부 압박을 완전히 배제하고, 앉은 자세에서 목 측면과 쇄골 라인·승모근을 가볍게 쓸어내리는 순환 케어로 대체합니다.',
    pregnancy_safe_exfoliation_guide:
      '[임신·수유 안전 각질 케어] 자극적인 필링 패드 대신 미지근한 물 세안과 부드러운 타월 온찜질, 판테놀·베타글루칸 수분 젤 마사지로 안색 맑힘을 대체합니다.',
    stop_products_guide:
      '실리콘·무거운 왁스 성분이 과도하게 겹쳐 피부 호흡과 흡수를 막는 두꺼운 나이트 마스크와 유분이 과다한 리치 밤을 점검하세요.',
    avoid_habits_guide:
      '2시간 이상 미동 없이 앉아있기, 다리 꼬기, 취침 직전 짠 음식·국물 섭취, 하체 보온 소홀을 피하세요.',
    recommended_ingredients: ['인삼추출물', '나이아신아마이드', '펩타이드복합체', '쑥추출물', '스쿠알란', '히알루론산'],
    avoid_ingredients: ['미네랄오일', '인공향료'],
  },
  {
    code: 'T5',
    name: '풍민감형',
    subtitle: '장벽약화 예민',
    description:
      '계절 변화, 온도 차, 미세먼지, 화장품 성분 변화에 피부 장벽이 즉각 반응하여 따가움·붉어짐·가려움이 잦은 상태입니다.',
    constitution_affinity: '태양인 / 금양·금음체질 / 알러지 이력',
    lifestyle_guide:
      '스킨케어 단계를 3단계 이내(저자극 세안-진정 보습-자외선 차단)로 단순화하고, 새 제품 도입 시 반드시 귀 뒤나 팔 안쪽에 48시간 패치 테스트 후 사용하세요.',
    exfoliation_guide:
      '장벽이 회복될 때까지 모든 물리적·화학적 각질 제거를 일시 중단합니다. 피부가 안정된 후에도 월 1~2회 약산성 밀크·효소 세안 수준만 허용하세요.',
    diet_guide:
      '모과, 메밀, 브로콜리, 청경채, 베리류, 들기름 등 항염·항산화 식단을 중심으로 드시고, 히스타민 반응을 높일 수 있는 매운 음식·갑각류·인스턴트 가공식품을 주의하세요.',
    water_guide:
      '자극이 없는 상온 생수를 하루 1.5~1.8L(7~9컵) 꾸준히 마셔 점막과 피부 장벽의 자연 보습 인자 생성을 지원하세요.',
    massage_guide:
      '마찰 자체가 자극이 되므로 문지르는 마사지를 중단하고, 세라마이드·판테놀 크림을 도포한 뒤 손바닥 체온으로 5초씩 지그시 눌러 흡수시키는 프레싱 케어만 진행하세요.',
    pregnancy_safe_massage_guide:
      '[임신·수유 안전 마사지] 마찰 없는 손바닥 온열 프레싱과 승모근 가벼운 이완만 허용하며, 에센셜 오일 블렌딩 마사지 및 모든 혈자리 강압 지압을 금지합니다.',
    pregnancy_safe_exfoliation_guide:
      '[임신·수유 안전 각질 케어] 각질 제거를 전면 중단하고 미온수 물 세안 또는 비이온성 밀크 클렌저만 사용하여 각질층 보호막을 최우선으로 보존합니다.',
    stop_products_guide:
      '멘톨·유칼립투스·강한 에센셜 오일·인공향료·변성알코올이 포함된 화장품, 알갱이 스크럽·필링 패드, 세안 후 당기는 강알칼리 폼클렌저를 즉시 중단하세요.',
    avoid_habits_guide:
      '화장솜으로 얼굴을 세게 닦아내는 마찰 습관, 하루 3회 이상 잦은 세안, 성분 확인 없는 신제품 동시 교체, 급격한 냉온풍 노출을 피하세요.',
    recommended_ingredients: ['세라마이드NP', '판테놀', '마데카소사이드', '병풀추출물', '베타글루칸', '스쿠알란', '알란토인'],
    avoid_ingredients: ['인공향료', '고농축 로즈마리·클라리세이지 오일', '레티놀', '글리콜산(AHA)', '변성알코올', '멘톨'],
  },
  {
    code: 'T6',
    name: '조각질형',
    subtitle: '턴오버 정체',
    description:
      '각질 탈락 주기가 지연되어 피부결이 거칠고 들뜨며, 좋은 보습제를 발라도 겉돌고 흡수가 더딘 상태입니다.',
    constitution_affinity: '순환 저하·건조 복합',
    lifestyle_guide:
      '세안 직후 1분 이내 첫 수분 에센스를 2회 레이어링하여 각질층을 유연하게 불린 뒤 보습제를 바르세요. 실내 습도가 낮으면 각질이 더 단단해지므로 50% 내외를 유지하세요.',
    exfoliation_guide:
      '주 1회 순한 효소 파우더나 저농도 PHA·고마주 필링으로 묵은 각질만 부드럽게 정돈하고, 당일 밤에는 시트 마스크나 수분·장벽 크림으로 충분히 진정시키세요.',
    diet_guide:
      '당근, 시금치, 토마토, 현미, 발효식품(된장·청국장), 아보카도 등 비타민·식이섬유·발효 영양이 풍부한 식단으로 장–피부 턴오버 대사를 도우세요.',
    water_guide:
      '기상 후 미온수 1컵을 포함해 하루 1.6~1.9L(8~9컵)의 수분을 고르게 섭취해 표피 세포 교체에 필요한 수분 환경을 유지하세요.',
    massage_guide:
      '스팀 타월로 각질을 1분간 유연하게 만든 뒤, 로션이나 수분 젤을 넉넉히 바르고 턱에서 볼, 이마 방향으로 작은 원을 그리며 1분 이내로 부드럽게 순환시킵니다.',
    pregnancy_safe_massage_guide:
      '[임신·수유 안전 마사지] 고함량 산성 필링 제품 대신 보습 로션을 도포한 뒤 미온의 손으로 가볍게 원을 그리며 혈행을 돕는 순한 보습 마사지로 대체합니다.',
    pregnancy_safe_exfoliation_guide:
      '[임신·수유 안전 각질 케어] 레티놀·AHA/BHA 박피 제품을 배제하고, 미지근한 물 세안 시 파파인 효소 등 저자극 효소 세안만 주 1회 20초 이내로 가볍게 시행합니다.',
    stop_products_guide:
      '건조를 유발하는 매트 피니쉬 프라이머, 유수분 밸런스를 깨는 알코올 토너, 각질 위에 두껍게 덮어 모공을 막는 고점도 파운데이션을 점검하세요.',
    avoid_habits_guide:
      '손으로 각질 뜯어내기, 건조한 상태에서 때밀이식 각질 제거, 매일 반복하는 필링 패드 사용, 장시간 좌식으로 인한 대사 저하를 피하세요.',
    recommended_ingredients: ['글루코노락톤(PHA)', '파파인효소', '히알루론산', '세라마이드NP', '나이아신아마이드', '판테놀', '바쿠치올'],
    avoid_ingredients: ['호두껍질가루', '레티놀', '변성알코올'],
  },
  {
    code: 'T7',
    name: '수분균형형',
    subtitle: '이슬균형',
    description:
      '피부 유수분과 기혈 순환이 조화롭게 유지되고 있는 건강한 상태로, 계절 변화와 광노화 예방 중심의 관리가 적합합니다.',
    constitution_affinity: '균형 상태',
    lifestyle_guide:
      '현재의 안정적인 세안·보습·자외선 차단 루틴을 유지하면서 계절 교체기에만 크림 제형의 유분감을 미세 조정하세요.',
    exfoliation_guide:
      '피부결이 거칠다고 느껴질 때만 격주 1회 정도로 순한 효소 또는 PHA 정돈을 진행해 과잉 관리를 피하세요.',
    diet_guide:
      '제철 채소와 양질의 단백질, 견과류, 녹차 등 항산화 중심의 규칙적 균형식을 유지하여 현재의 대사 리듬을 이어가세요.',
    water_guide:
      '체중과 활동량에 맞춘 하루 1.5~1.8L(7~9컵)의 생수를 규칙적으로 섭취해 세포 탄력을 유지하세요.',
    massage_guide:
      '주 2~3회 세안 후 크림을 바르며 얼굴 중심에서 바깥쪽, 아래에서 위쪽으로 1분간 가볍게 리프팅 터치를 해주는 것만으로 충분합니다.',
    pregnancy_safe_massage_guide:
      '[임신·수유 안전 마사지] 현재의 부드러운 보습 도포 루틴을 유지하되, 임신 중에는 향료·에센셜 오일이 없는 순한 크림으로만 가볍게 쓸어올려 주세요.',
    pregnancy_safe_exfoliation_guide:
      '[임신·수유 안전 각질 케어] 격주 1회 이내 순한 약산성 클렌징 정돈만 유지하며 새로운 산성 기능성 제품 도입은 출산·수유 종료 후로 미룹니다.',
    stop_products_guide:
      '피부가 건강할 때 불필요하게 고함량 기능성(고농도 비타민C·레티놀·필링) 제품을 한꺼번에 여러 개 겹쳐 바르는 과잉 스킨케어를 점검하세요.',
    avoid_habits_guide:
      '자외선 차단제 생략하고 외출하기, 수면 부족이 누적되도록 방치하기, 계절이 바뀌었는데도 여름/겨울 동일 제형만 고수하는 습관을 피하세요.',
    recommended_ingredients: ['히알루론산', '나이아신아마이드', '세라마이드NP', '녹차추출물', '판테놀', '스쿠알란', '티타늄디옥사이드'],
    avoid_ingredients: ['인공향료', '옥시벤존'],
  },
  {
    code: 'T8',
    name: '복합변동형',
    subtitle: '물결변동',
    description:
      'T존/U존 부위별 격차나 실내외 환경, 생리·호르몬 주기, 스트레스에 따라 피부 상태가 크게 출렁이는 변동형 상태입니다.',
    constitution_affinity: '복합/생활습관·호르몬 영향 큼',
    lifestyle_guide:
      '전 얼굴에 동일한 제품을 두껍게 바르기보다 T존은 가벼운 젤·로션, U존과 볼은 세라마이드 크림으로 부위별 분리 레이어링하는 유연한 루틴을 적용하세요.',
    exfoliation_guide:
      '피지가 올라오는 T존과 황체기에는 주 1회 순한 T존 중심 정돈을, 생리 중이거나 U존이 당길 때는 각질 케어를 멈추고 진정 보습으로 전환하세요.',
    diet_guide:
      '혈당 스파이크가 호르몬·피지 변동을 키우므로 통곡물·채소·단백질을 먼저 먹는 식사 순서를 지키고, 주기 전후 카페인·단 음식 섭취를 조절하세요.',
    water_guide:
      '환경 변화가 크거나 호르몬 변동이 심한 날에는 하루 1.7~2.0L(8~10컵)의 미온수를 일정 간격으로 마셔 컨디션 낙폭을 완충하세요.',
    massage_guide:
      '황체기·피곤한 날에는 귀 밑과 턱선 림프 배출에 집중하고, 건조한 날에는 볼과 입가 온열 프레싱을 적용하는 컨디션 맞춤형 마사지를 권장합니다.',
    pregnancy_safe_massage_guide:
      '[임신·수유 안전 마사지] 부위별 자극 차이를 두지 않고 목과 승모근 이완 후, 건조 부위(U존) 위주로 손바닥 온열 보습 프레싱만 안전하게 진행합니다.',
    pregnancy_safe_exfoliation_guide:
      '[임신·수유 안전 각질 케어] 주기별 강한 필링 전환 대신 매일 순한 약산성 클렌저로 거품 세안만 유지하고, 유분이 올라오는 부위는 수분 젤로 가볍게 정돈합니다.',
    stop_products_guide:
      '계절과 주기 변화를 무시한 채 사계절 내내 고보습 밤 또는 강한 피지 억제 토너를 전 얼굴에 동일하게 사용하는 루틴을 점검하세요.',
    avoid_habits_guide:
      '수면 시간 불규칙, 실내외 급격한 냉난방 온도 차 직풍 노출, 피부 상태가 변할 때마다 화장품 전체를 한꺼번에 교체하는 습관을 피하세요.',
    recommended_ingredients: ['판테놀', '히알루론산', '나이아신아마이드', '세라마이드NP', '병풀추출물', '베타글루칸'],
    avoid_ingredients: ['변성알코올', '인공향료', '살리실산(BHA)'],
  },
];

export const SEED_INGREDIENTS: IngredientMaster[] = [
  { id: '11111111-1111-4111-8111-000000000001', name_ko: '세라마이드NP', inci_name: 'Ceramide NP', aliases_json: ['세라마이드', 'Ceramide', '세라마이드3'], category: '장벽보습', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '피부 지질 장벽을 구성하는 생체 유사 성분으로 임신·수유 중에도 안전합니다.' },
  { id: '11111111-1111-4111-8111-000000000002', name_ko: '판테놀', inci_name: 'Panthenol', aliases_json: ['비타민B5', 'D-Panthenol', '덱스판테놀'], category: '보습진정', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '피부 보습 및 장벽 회복을 돕는 안전한 프로비타민 B5 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000003', name_ko: '히알루론산', inci_name: 'Sodium Hyaluronate', aliases_json: ['소듐하이알루로네이트', 'Hyaluronic Acid', '저분자히알루론산'], category: '수분공급', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '피부 내 수분 결합력을 높이는 생체 적합 보습 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000004', name_ko: '마데카소사이드', inci_name: 'Madecassoside', aliases_json: ['병풀정량추출물', 'TECA'], category: '진정회복', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '민감해진 피부의 홍조·자극 진정에 도움을 주는 안전 식물 유래 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000005', name_ko: '병풀추출물', inci_name: 'Centella Asiatica Extract', aliases_json: ['시카', 'Cica', '센텔라'], category: '진정회복', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '자극받은 장벽을 진정시키는 대표적인 안전 보태니컬 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000006', name_ko: '스쿠알란', inci_name: 'Squalane', aliases_json: ['식물성스쿠알란', '올리브스쿠알란'], category: '유분보습', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '피지 성분과 유사해 모공 부담이 적고 임신 중에도 안전합니다.' },
  { id: '11111111-1111-4111-8111-000000000007', name_ko: '나이아신아마이드', inci_name: 'Niacinamide', aliases_json: ['비타민B3', 'Nicotinamide'], category: '밸런스미백', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '유수분 균형, 장벽 강화, 안색 개선에 안전한 비타민 B3 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000008', name_ko: '베타글루칸', inci_name: 'Beta-Glucan', aliases_json: ['귀리베타글루칸'], category: '수분진정', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '고보습·면역 진정 효과가 뛰어난 안전한 다당류 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000009', name_ko: '어성초추출물', inci_name: 'Houttuynia Cordata Extract', aliases_json: ['어성초', '약모밀추출물'], category: '열감피지진정', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '피부 열감과 피지 트러블 진정에 유익한 한방 유래 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000010', name_ko: '쑥추출물', inci_name: 'Artemisia Princeps Leaf Extract', aliases_json: ['인진쑥', '사자발쑥', '쑥'], category: '보온진정', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '피부 순환과 민감 피부 진정을 돕는 한방 유래 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000011', name_ko: '알란토인', inci_name: 'Allantoin', aliases_json: ['컴프리유래진정'], category: '진정회복', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '예민한 피부의 자극 완화 및 각질 유연화에 안전한 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000012', name_ko: '글리세린', inci_name: 'Glycerin', aliases_json: ['식물성글리세린'], category: '수분공급', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '가장 기본적이고 자극이 적은 안전 보습제입니다.' },
  { id: '11111111-1111-4111-8111-000000000013', name_ko: '녹차추출물', inci_name: 'Camellia Sinensis Leaf Extract', aliases_json: ['카테킨', '녹차'], category: '항산화피지', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '피지 산화 방지와 열감 완화를 돕는 안전한 항산화 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000014', name_ko: '인삼추출물', inci_name: 'Panax Ginseng Root Extract', aliases_json: ['진세노사이드', '인삼'], category: '순환탄력', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '외용 화장품 내 저농도 배합 시 미세 순환과 탄력 케어에 도움을 줍니다.' },
  { id: '11111111-1111-4111-8111-000000000015', name_ko: '펩타이드복합체', inci_name: 'Palmitoyl Tripeptide-1', aliases_json: ['펩타이드', '아세틸헥사펩타이드'], category: '탄력회복', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '레티놀을 대체할 수 있는 임신·수유 중 안전한 탄력 케어 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000016', name_ko: '글루코노락톤(PHA)', inci_name: 'Gluconolactone', aliases_json: ['PHA', '파하'], category: '저자극각질', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '분자 크기가 커서 자극이 적고 수분을 끌어당기는 순한 각질 정돈 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000017', name_ko: '징크PCA', inci_name: 'Zinc PCA', aliases_json: ['아연PCA'], category: '피지조절', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '과다 피지를 자극 없이 조절해 주는 안전 미네랄 유도체입니다.' },
  { id: '11111111-1111-4111-8111-000000000018', name_ko: '징크옥사이드', inci_name: 'Zinc Oxide', aliases_json: ['산화아연', '무기자차'], category: '자외선차단', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '임산부·민감 피부에 가장 안전하게 권장되는 무기 자외선 차단 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000019', name_ko: '티타늄디옥사이드', inci_name: 'Titanium Dioxide', aliases_json: ['이산화티타늄', '무기자차'], category: '자외선차단', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '피부 표면에 물리적 보호막을 형성하는 안전한 무기 자외선 차단 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000020', name_ko: '파파인효소', inci_name: 'Papain', aliases_json: ['효소', '파파야효소'], category: '저자극각질', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '단백질 분해 작용으로 묵은 각질만 부드럽게 정돈하는 효소 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000021', name_ko: '시어버터', inci_name: 'Butyrospermum Parkii Butter', aliases_json: ['쉐어버터'], category: '고보습막', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '극건조 피부에 안전한 보호막을 형성하나 지성 피부는 모공 막힘 주의가 필요합니다.' },
  { id: '11111111-1111-4111-8111-000000000022', name_ko: '바쿠치올', inci_name: 'Bakuchiol', aliases_json: ['식물성레티놀대체'], category: '탄력대체', allergen_group: null, pregnancy_safety_tier: 'safe', safety_reason: '레티놀과 유사한 탄력·결 케어 효과를 내지만 자극이 적은 식물성 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000023', name_ko: '티트리잎오일(저농도)', inci_name: 'Melaleuca Alternifolia Leaf Oil', aliases_json: ['티트리', 'Tea Tree'], category: '트러블국소', allergen_group: '에센셜오일', pregnancy_safety_tier: 'caution', safety_reason: '피지 진정에 유익하나 민감 피부나 임신 초기에는 저농도 스팟 사용만 주의가 필요합니다.' },
  { id: '11111111-1111-4111-8111-000000000024', name_ko: '글리콜산(AHA)', inci_name: 'Glycolic Acid', aliases_json: ['AHA', '아하'], category: '화학적각질', allergen_group: '산성필링', pregnancy_safety_tier: 'caution', safety_reason: '고함량 사용 시 민감 피부 자극 및 자외선 민감도를 높일 수 있습니다.' },
  { id: '11111111-1111-4111-8111-000000000025', name_ko: '인공향료', inci_name: 'Fragrance', aliases_json: ['향료', 'Parfum', '리날룰', '리모넨'], category: '첨가제', allergen_group: '특정 화장품 성분', pregnancy_safety_tier: 'caution', safety_reason: '접촉성 알러지와 따가움 유발 빈도가 높아 민감 피부 및 임신 중 회피를 권장합니다.' },
  { id: '11111111-1111-4111-8111-000000000026', name_ko: '변성알코올', inci_name: 'Alcohol Denat.', aliases_json: ['에탄올', 'Ethanol'], category: '용제', allergen_group: '특정 화장품 성분', pregnancy_safety_tier: 'caution', safety_reason: '수분 증발과 장벽 건조·열감 자극을 유발할 수 있습니다.' },
  { id: '11111111-1111-4111-8111-000000000027', name_ko: '멘톨', inci_name: 'Menthol', aliases_json: ['페퍼민트오일'], category: '청량제', allergen_group: '특정 화장품 성분', pregnancy_safety_tier: 'caution', safety_reason: '일시적 시원함 이후 피부 자극과 반동 홍조를 유발할 수 있습니다.' },
  { id: '11111111-1111-4111-8111-000000000028', name_ko: '미네랄오일', inci_name: 'Mineral Oil', aliases_json: ['유동파라핀'], category: '폐쇄보습', allergen_group: null, pregnancy_safety_tier: 'caution', safety_reason: '피지 과다(T2)·여드름 피부에서는 모공 정체를 악화시킬 수 있습니다.' },
  { id: '11111111-1111-4111-8111-000000000029', name_ko: '호두껍질가루', inci_name: 'Juglans Regia Shell Powder', aliases_json: ['물리적스크럽알갱이'], category: '물리각질', allergen_group: null, pregnancy_safety_tier: 'caution', safety_reason: '표피 미세 스크래치를 유발해 장벽 손상 피부(T5)에 부적합합니다.' },
  { id: '11111111-1111-4111-8111-000000000030', name_ko: '레티놀', inci_name: 'Retinol', aliases_json: ['비타민A', 'Vitamin A', '레티놀크림'], category: '고기능성항노화', allergen_group: '레티노이드', pregnancy_safety_tier: 'contraindicated', safety_reason: '비타민A 유도체는 임신 준비·임신 중·수유 중 사용이 금기시되는 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000031', name_ko: '레티닐팔미테이트', inci_name: 'Retinyl Palmitate', aliases_json: ['비타민A팔미테이트', '레티놀유도체'], category: '고기능성항노화', allergen_group: '레티노이드', pregnancy_safety_tier: 'contraindicated', safety_reason: '체내 레티놀 전환 가능성으로 인해 임신 준비·임신·수유 중 배제해야 합니다.' },
  { id: '11111111-1111-4111-8111-000000000032', name_ko: '아다팔렌·레티노이드', inci_name: 'Adapalene', aliases_json: ['트레티노인', 'Tretinoin', 'Retinoid'], category: '고기능성트러블', allergen_group: '레티노이드', pregnancy_safety_tier: 'contraindicated', safety_reason: '임신 중 절대 금기(기형 유발 위험 우려)에 해당하는 레티노이드 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000033', name_ko: '살리실산(BHA)', inci_name: 'Salicylic Acid', aliases_json: ['BHA', '바하', '고농도 살리실산'], category: '화학적각질', allergen_group: '살리실산', pregnancy_safety_tier: 'contraindicated', safety_reason: '고농도·광범위 BHA 사용은 임신·준비·수유 중 안전 필터링 대상입니다.' },
  { id: '11111111-1111-4111-8111-000000000034', name_ko: '하이드로퀴논', inci_name: 'Hydroquinone', aliases_json: ['고강도미백제'], category: '고기능성미백', allergen_group: '하이드로퀴논', pregnancy_safety_tier: 'contraindicated', safety_reason: '경피 흡수율이 높아 임신·수유 중 사용이 금기되는 미백 성분입니다.' },
  { id: '11111111-1111-4111-8111-000000000035', name_ko: '고농축 로즈마리·클라리세이지 오일', inci_name: 'Rosmarinus Officinalis Oil', aliases_json: ['로즈마리오일', '클라리세이지오일', '고농축 에센셜 오일'], category: '아로마오일', allergen_group: '에센셜오일', pregnancy_safety_tier: 'contraindicated', safety_reason: '고농축 에센셜 오일은 자궁 자극 및 민감 반응 우려로 임신·준비 중 배제합니다.' },
  { id: '11111111-1111-4111-8111-000000000036', name_ko: '옥시벤존', inci_name: 'Oxybenzone', aliases_json: ['벤조페논-3', 'Benzophenone-3'], category: '유기자차', allergen_group: '특정 화장품 성분', pregnancy_safety_tier: 'contraindicated', safety_reason: '내분비 교란 우려가 보고된 유기자차 필터로 임신·수유 중 무기자차로 대체합니다.' },
];

export const SEED_PRODUCTS: ProductMaster[] = [
  { id: '22222222-2222-4222-8222-000000000001', name: '약산성 아미노 젤 클렌저', brand: '중립 처방 A', category: '클렌저', texture: '약산성 젤', ingredients_json: ['글리세린', '판테놀', '병풀추출물', '어성초추출물'], target_skin_types_json: ['T1', 'T2', 'T5', 'T7', 'T8'], is_shop_available: true, neutral_notes: '계면활성 자극을 줄여 세안 후 당김과 열감을 완화합니다.' },
  { id: '22222222-2222-4222-8222-000000000002', name: '미온 리퀴드 밀크 클렌저', brand: '중립 처방 B', category: '클렌저', texture: '부드러운 밀크', ingredients_json: ['세라마이드NP', '스쿠알란', '글리세린', '알란토인'], target_skin_types_json: ['T3', 'T4', 'T5', 'T6'], is_shop_available: true, neutral_notes: '지질 손실 없이 메이크업과 노폐물을 닦아내는 저자극 밀크 제형입니다.' },
  { id: '22222222-2222-4222-8222-000000000003', name: '어성초 쿨링 수분 토너', brand: '중립 처방 C', category: '토너', texture: '워터 에센스', ingredients_json: ['어성초추출물', '히알루론산', '판테놀', '알란토인'], target_skin_types_json: ['T1', 'T2', 'T5', 'T8'], is_shop_available: true, neutral_notes: '상열로 달아오른 피부 온도를 낮추고 속수분을 즉각 보충합니다.' },
  { id: '22222222-2222-4222-8222-000000000004', name: '마데카 판테놀 장벽 세럼', brand: '중립 처방 D', category: '세럼', texture: '수분 앰플', ingredients_json: ['마데카소사이드', '판테놀', '베타글루칸', '히알루론산', '병풀추출물'], target_skin_types_json: ['T1', 'T5', 'T6', 'T8'], is_shop_available: true, neutral_notes: '무향료·무알코올 처방으로 예민하고 속건조가 심한 피부의 장벽을 회복합니다.' },
  { id: '22222222-2222-4222-8222-000000000005', name: '인진쑥 림프 에센스 세럼', brand: '중립 처방 E', category: '세럼', texture: '실키 세럼', ingredients_json: ['쑥추출물', '인삼추출물', '나이아신아마이드', '히알루론산'], target_skin_types_json: ['T3', 'T4', 'T6', 'T7'], is_shop_available: true, neutral_notes: '냉기로 칙칙해진 안색과 정체된 순환 케어에 적합한 한방 보태니컬 세럼입니다.' },
  { id: '22222222-2222-4222-8222-000000000006', name: '세라마이드 3중 보습 크림', brand: '중립 처방 F', category: '크림', texture: '리치 크림', ingredients_json: ['세라마이드NP', '스쿠알란', '시어버터', '판테놀', '글리세린'], target_skin_types_json: ['T3', 'T5', 'T6'], is_shop_available: true, neutral_notes: '극건조 및 장벽 손상 피부의 경피 수분 손실을 막아줍니다.' },
  { id: '22222222-2222-4222-8222-000000000007', name: '오일프리 병풀 진정 수딩 젤', brand: '중립 처방 G', category: '로션/크림', texture: '산뜻한 수딩 젤', ingredients_json: ['병풀추출물', '나이아신아마이드', '징크PCA', '녹차추출물', '히알루론산'], target_skin_types_json: ['T1', 'T2', 'T8'], is_shop_available: true, neutral_notes: '유분기 없이 피지 밸런스와 수분을 채워 열성 트러블을 예방합니다.' },
  { id: '22222222-2222-4222-8222-000000000008', name: '순수 무기자차 톤밸런스 선크림', brand: '중립 처방 H', category: '자외선차단제', texture: '소프트 크림', ingredients_json: ['징크옥사이드', '티타늄디옥사이드', '판테놀', '마데카소사이드'], target_skin_types_json: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8'], is_shop_available: true, neutral_notes: '임산부와 민감성 피부도 안심하고 사용할 수 있는 100% 논나노 무기자차 포뮬러입니다.' },
  { id: '22222222-2222-4222-8222-000000000009', name: '저자극 파파인 효소 세안 파우더', brand: '중립 처방 I', category: '각질케어', texture: '미세 효소 파우더', ingredients_json: ['파파인효소', '알란토인', '베타글루칸', '글리세린'], target_skin_types_json: ['T2', 'T4', 'T6'], is_shop_available: true, neutral_notes: '알갱이 마찰이나 산성 자극 없이 묵은 각질을 선택적으로 정돈합니다.' },
  { id: '22222222-2222-4222-8222-000000000010', name: 'PHA 마일드 결 정돈 토너', brand: '중립 처방 J', category: '토너', texture: '촉촉한 토너', ingredients_json: ['글루코노락톤(PHA)', '히알루론산', '판테놀', '베타글루칸'], target_skin_types_json: ['T1', 'T6', 'T7', 'T8'], is_shop_available: false, neutral_notes: '수분을 당기며 각질 턴오버를 부드럽게 돕는 저자극 PHA 토너입니다.' },
  { id: '22222222-2222-4222-8222-000000000011', name: '바쿠치올 펩타이드 탄력 세럼', brand: '중립 처방 K', category: '세럼', texture: '에멀전 세럼', ingredients_json: ['바쿠치올', '펩타이드복합체', '스쿠알란', '나이아신아마이드'], target_skin_types_json: ['T3', 'T4', 'T6', 'T7'], is_shop_available: true, neutral_notes: '레티놀 대신 식물성 바쿠치올과 펩타이드로 탄력을 채우는 안전 포뮬러입니다.' },
  { id: '22222222-2222-4222-8222-000000000012', name: '올리브 스쿠알란 퓨어 페이셜 오일', brand: '중립 처방 L', category: '오일', texture: '가벼운 단일 오일', ingredients_json: ['스쿠알란'], target_skin_types_json: ['T3', 'T5', 'T6'], is_shop_available: false, neutral_notes: '단일 성분 스쿠알란 100%로 수분 크림 직후 보습막 마무리용으로 적합합니다.' },
  { id: '22222222-2222-4222-8222-000000000013', name: '녹차 징크 피지 밸런스 로션', brand: '중립 처방 M', category: '로션', texture: '플루이드 로션', ingredients_json: ['녹차추출물', '징크PCA', '나이아신아마이드', '글리세린'], target_skin_types_json: ['T2', 'T7', 'T8'], is_shop_available: false, neutral_notes: 'T존 번들거림은 잡고 수분은 남겨주는 산뜻한 에멀전입니다.' },
  { id: '22222222-2222-4222-8222-000000000014', name: '베타글루칸 수분 락 에센스', brand: '중립 처방 N', category: '세럼', texture: '워터리 젤', ingredients_json: ['베타글루칸', '히알루론산', '알란토인', '판테놀'], target_skin_types_json: ['T1', 'T5', 'T7', 'T8'], is_shop_available: false, neutral_notes: '건조한 고층 실내 환경에서 수분 증발을 지연시키는 수분 앰플입니다.' },
  { id: '22222222-2222-4222-8222-000000000015', name: '인삼 펩타이드 넥·페이스 크림', brand: '중립 처방 O', category: '크림', texture: '탄력 크림', ingredients_json: ['인삼추출물', '펩타이드복합체', '세라마이드NP', '스쿠알란'], target_skin_types_json: ['T3', 'T4', 'T6', 'T7'], is_shop_available: true, neutral_notes: '냉성 순환 저하로 탄력이 떨어지는 부위의 보온·영양 케어에 적합합니다.' },
  { id: '22222222-2222-4222-8222-000000000016', name: '어성초·병풀 카밍 미스트 토너', brand: '중립 처방 P', category: '토너', texture: '안개 미스트', ingredients_json: ['어성초추출물', '병풀추출물', '글리세린', '판테놀'], target_skin_types_json: ['T1', 'T5', 'T8'], is_shop_available: false, neutral_notes: '갱년기 상열감이나 실내 냉난방 건조 시 수시로 수분을 보충할 수 있습니다.' },
  { id: '22222222-2222-4222-8222-000000000017', name: '무향료 세라마이드 데일리 로션', brand: '중립 처방 Q', category: '로션', texture: '소프트 로션', ingredients_json: ['세라마이드NP', '글리세린', '스쿠알란', '마데카소사이드'], target_skin_types_json: ['T1', 'T3', 'T5', 'T7', 'T8'], is_shop_available: false, neutral_notes: '전성분 자극 요소를 배제해 부위별 레이어링에 활용하기 좋습니다.' },
  { id: '22222222-2222-4222-8222-000000000018', name: '쑥·판테놀 진정 수면 크림', brand: '중립 처방 R', category: '크림', texture: '수분 밤', ingredients_json: ['쑥추출물', '판테놀', '세라마이드NP', '베타글루칸'], target_skin_types_json: ['T3', 'T4', 'T5', 'T6'], is_shop_available: false, neutral_notes: '야간 수분 손실이 큰 건성·냉부종형 피부에 편안한 보호막을 형성합니다.' },
  { id: '22222222-2222-4222-8222-000000000019', name: '시카 나이아신 데일리 에센스', brand: '중립 처방 S', category: '세럼', texture: '에센스', ingredients_json: ['병풀추출물', '나이아신아마이드', '히알루론산', '알란토인'], target_skin_types_json: ['T1', 'T2', 'T7', 'T8'], is_shop_available: false, neutral_notes: '홍조 후 색소 침착과 유수분 균형을 동시에 관리하는 데일리 에센스입니다.' },
  { id: '22222222-2222-4222-8222-000000000020', name: '티타늄 마일드 선 플루이드', brand: '중립 처방 T', category: '자외선차단제', texture: '밀키 플루이드', ingredients_json: ['티타늄디옥사이드', '히알루론산', '녹차추출물', '글리세린'], target_skin_types_json: ['T1', 'T2', 'T7', 'T8'], is_shop_available: false, neutral_notes: '백탁과 답답함을 줄인 순한 무기 자외선 차단 플루이드입니다.' },
  { id: '22222222-2222-4222-8222-000000000021', name: '레티놀 인텐시브 나이트 세럼', brand: '시판 비교 U', category: '세럼', texture: '농축 세럼', ingredients_json: ['레티놀', '레티닐팔미테이트', '스쿠알란', '인공향료'], target_skin_types_json: ['T6', 'T4', 'T3'], is_shop_available: false, neutral_notes: '고기능성 비타민A 유도체 함유 제품으로 임신·준비·수유 중 사용을 배제합니다.' },
  { id: '22222222-2222-4222-8222-000000000022', name: 'BHA 모공 클리어 필링 토너', brand: '시판 비교 V', category: '토너', texture: '산성 워터', ingredients_json: ['살리실산(BHA)', '변성알코올', '녹차추출물'], target_skin_types_json: ['T2', 'T6'], is_shop_available: false, neutral_notes: '살리실산 및 알코올 포함 제품으로 임신 중이거나 민감 피부에는 필터링됩니다.' },
  { id: '22222222-2222-4222-8222-000000000023', name: '플로럴 퍼퓸 리치 크림', brand: '시판 비교 W', category: '크림', texture: '퍼퓸 크림', ingredients_json: ['시어버터', '세라마이드NP', '인공향료', '미네랄오일'], target_skin_types_json: ['T3', 'T7'], is_shop_available: false, neutral_notes: '인공향료와 미네랄오일이 포함되어 알러지·여드름 고객에게 배제될 수 있습니다.' },
  { id: '22222222-2222-4222-8222-000000000024', name: '아로마 로즈마리 페이스 오일', brand: '시판 비교 X', category: '오일', texture: '아로마 오일', ingredients_json: ['고농축 로즈마리·클라리세이지 오일', '스쿠알란'], target_skin_types_json: ['T4', 'T3'], is_shop_available: false, neutral_notes: '고농축 에센셜 오일이 함유되어 임신·준비 중에는 자동 차단됩니다.' },
  { id: '22222222-2222-4222-8222-000000000025', name: '쿨링 멘톨 포어 젤', brand: '시판 비교 Y', category: '젤', texture: '쿨링 젤', ingredients_json: ['멘톨', '변성알코올', '글리세린'], target_skin_types_json: ['T1', 'T2'], is_shop_available: false, neutral_notes: '청량감을 주나 민감 피부와 열감 피부에서 자극을 유발할 수 있습니다.' },
  { id: '22222222-2222-4222-8222-000000000026', name: '고보습 유기자차 데일리 선', brand: '시판 비교 Z', category: '자외선차단제', texture: '크림', ingredients_json: ['옥시벤존', '글리세린', '인공향료'], target_skin_types_json: ['T3', 'T7'], is_shop_available: false, neutral_notes: '유기자차 필터 및 향료가 포함되어 안전 필터 대상입니다.' },
];

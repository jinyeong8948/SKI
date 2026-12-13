import type {
  BlacklistEntry,
  IngredientMaster,
  MatchedProduct,
  PregnancyStatus,
  ProductMaster,
  SkinTypeCode,
  SkinTypeMaster,
  UserProductIssueRecord,
} from '../types';
import { isPregnancyOrLactating } from '../scoring/hormonal';

export function normalizeIngredientName(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9가-힣]/g, '')
    .trim();
}

export function resolveIngredientMaster(
  rawName: string,
  ingredientsMaster: IngredientMaster[]
): IngredientMaster | undefined {
  const norm = normalizeIngredientName(rawName);
  if (!norm) return undefined;

  return ingredientsMaster.find((ing) => {
    if (normalizeIngredientName(ing.name_ko) === norm) return true;
    if (normalizeIngredientName(ing.inci_name) === norm) return true;
    return ing.aliases_json.some((alias) => normalizeIngredientName(alias) === norm);
  });
}

// Broad allergy category mapping to ingredient allergen groups or names
const ALLERGY_CATEGORY_TO_INGREDIENTS: Record<string, string[]> = {
  cosmetic_ingredient: ['인공향료', '변성알코올', '멘톨'],
  특정화장품성분: ['인공향료', '변성알코올', '멘톨'],
  향료: ['인공향료'],
  fragrance: ['인공향료'],
  에센셜오일: ['고농축 로즈마리·클라리세이지 오일', '티트리잎오일(저농도)'],
  살리실산: ['살리실산(BHA)'],
  레티노이드: ['레티놀', '레티닐팔미테이트', '아다팔렌·레티노이드'],
};

export function buildUserBlacklist(params: {
  allergies: string[];
  productIssues: Array<Pick<UserProductIssueRecord, 'suspected_ingredients_json'>>;
  pregnancyStatus: PregnancyStatus;
  ingredientsMaster: IngredientMaster[];
}): BlacklistEntry[] {
  const map = new Map<string, BlacklistEntry>();

  const register = (
    name: string,
    source: BlacklistEntry['source'],
    reason: string
  ) => {
    const master = resolveIngredientMaster(name, params.ingredientsMaster);
    const canonicalName = master ? master.name_ko : name.trim();
    const key = normalizeIngredientName(canonicalName);
    if (!key) return;

    // Prioritize pregnancy_contraindicated > allergy > product_issue if already registered
    if (!map.has(key) || source === 'pregnancy_contraindicated') {
      map.set(key, {
        ingredientName: canonicalName,
        normalizedKey: key,
        source,
        reason,
      });
    }
  };

  // 1. User allergies
  for (const allergy of params.allergies) {
    if (!allergy || allergy === 'none') continue;
    const normAllergy = normalizeIngredientName(allergy);
    const mappedNames = ALLERGY_CATEGORY_TO_INGREDIENTS[allergy] ??
      ALLERGY_CATEGORY_TO_INGREDIENTS[normAllergy];

    if (mappedNames) {
      for (const m of mappedNames) {
        register(m, 'allergy', `등록된 알러지(${allergy}) 기반 배제`);
      }
    } else {
      // Check if matches any allergen_group or direct ingredient name
      const groupMatches = params.ingredientsMaster.filter(
        (i) =>
          (i.allergen_group && normalizeIngredientName(i.allergen_group) === normAllergy) ||
          normalizeIngredientName(i.name_ko) === normAllergy ||
          normalizeIngredientName(i.inci_name) === normAllergy ||
          i.aliases_json.some((a) => normalizeIngredientName(a) === normAllergy)
      );
      if (groupMatches.length > 0) {
        for (const gm of groupMatches) {
          register(gm.name_ko, 'allergy', `등록된 알러지(${allergy}) 성분 배제`);
        }
      } else {
        register(allergy, 'allergy', `고객 등록 알러지 성분 배제`);
      }
    }
  }

  // 2. Past product issues suspected ingredients
  for (const issue of params.productIssues) {
    for (const ing of issue.suspected_ingredients_json) {
      if (!ing || !ing.trim()) continue;
      register(ing, 'product_issue', `과거 부작용 유발 의심 성분(${ing}) 배제`);
    }
  }

  // 3. Pregnancy / preparing / lactating Hard Blacklist
  if (isPregnancyOrLactating(params.pregnancyStatus)) {
    for (const ing of params.ingredientsMaster) {
      if (ing.pregnancy_safety_tier === 'contraindicated') {
        register(
          ing.name_ko,
          'pregnancy_contraindicated',
          ing.safety_reason || '임신 준비·임신·수유 중 절대 금기 성분'
        );
      }
    }
  }

  return Array.from(map.values());
}

export function productContainsBlacklistedIngredient(
  product: ProductMaster,
  blacklist: BlacklistEntry[],
  ingredientsMaster: IngredientMaster[]
): BlacklistEntry | null {
  const blacklistMap = new Map(blacklist.map((b) => [b.normalizedKey, b]));

  for (const rawIng of product.ingredients_json) {
    const master = resolveIngredientMaster(rawIng, ingredientsMaster);
    const candidates = [
      normalizeIngredientName(rawIng),
      ...(master
        ? [
            normalizeIngredientName(master.name_ko),
            normalizeIngredientName(master.inci_name),
            ...master.aliases_json.map(normalizeIngredientName),
          ]
        : []),
    ];

    for (const key of candidates) {
      if (key && blacklistMap.has(key)) {
        return blacklistMap.get(key) ?? null;
      }
    }
  }
  return null;
}

export function matchProducts(params: {
  selectedTypeCodes: SkinTypeCode[];
  skinTypes: SkinTypeMaster[];
  products: ProductMaster[];
  ingredientsMaster: IngredientMaster[];
  blacklist: BlacklistEntry[];
}): {
  matched: MatchedProduct[];
  excludedCount: number;
} {
  const selectedMasters = params.skinTypes.filter((st) =>
    params.selectedTypeCodes.includes(st.code)
  );
  const recommendedNormSet = new Set<string>();
  const avoidNormSet = new Set<string>();

  for (const st of selectedMasters) {
    for (const rec of st.recommended_ingredients) {
      const m = resolveIngredientMaster(rec, params.ingredientsMaster);
      recommendedNormSet.add(normalizeIngredientName(m ? m.name_ko : rec));
    }
    for (const av of st.avoid_ingredients) {
      const m = resolveIngredientMaster(av, params.ingredientsMaster);
      avoidNormSet.add(normalizeIngredientName(m ? m.name_ko : av));
    }
  }

  const matched: MatchedProduct[] = [];
  let excludedCount = 0;

  for (const product of params.products) {
    const blocked = productContainsBlacklistedIngredient(
      product,
      params.blacklist,
      params.ingredientsMaster
    );
    if (blocked) {
      excludedCount += 1;
      continue;
    }

    const matchedRecommended: string[] = [];
    let cautionCount = 0;

    for (const rawIng of product.ingredients_json) {
      const master = resolveIngredientMaster(rawIng, params.ingredientsMaster);
      const canonical = master ? master.name_ko : rawIng;
      const normKey = normalizeIngredientName(canonical);

      if (recommendedNormSet.has(normKey)) {
        if (!matchedRecommended.includes(canonical)) {
          matchedRecommended.push(canonical);
        }
      }
      if (avoidNormSet.has(normKey) || master?.pregnancy_safety_tier === 'caution') {
        cautionCount += 1;
      }
    }

    const typeOverlapCount = product.target_skin_types_json.filter((t) =>
      params.selectedTypeCodes.includes(t)
    ).length;

    // Primary type match gets an extra bonus
    const hasPrimaryMatch =
      params.selectedTypeCodes[0] &&
      product.target_skin_types_json.includes(params.selectedTypeCodes[0]);

    const rawScore =
      38 +
      (hasPrimaryMatch ? 20 : 0) +
      typeOverlapCount * 8 +
      matchedRecommended.length * 14 -
      cautionCount * 15;

    const matchScore = Math.max(0, Math.min(100, Math.round(rawScore)));
    const reasons: string[] = [];
    if (hasPrimaryMatch) {
      reasons.push(`주 피부 타입(${params.selectedTypeCodes[0]}) 적합 포뮬러`);
    } else if (typeOverlapCount > 0) {
      reasons.push(`복합 피부 타입(${product.target_skin_types_json.filter((t) => params.selectedTypeCodes.includes(t)).join(', ')}) 맞춤`);
    }
    if (matchedRecommended.length > 0) {
      reasons.push(`권장 핵심 성분 포함: ${matchedRecommended.join(', ')}`);
    }
    if (product.is_shop_available) {
      reasons.push('샵 비치 제품(원장 확인 가능)');
    }
    if (cautionCount === 0) {
      reasons.push('주의/자극 성분 미포함');
    }

    matched.push({
      product,
      matchScore,
      matchedRecommended,
      cautionCount,
      reasons,
      safetyVerified: true,
    });
  }

  matched.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    if (a.product.is_shop_available !== b.product.is_shop_available) {
      return a.product.is_shop_available ? -1 : 1;
    }
    return a.product.name.localeCompare(b.product.name, 'ko');
  });

  return { matched, excludedCount };
}

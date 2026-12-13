'use client';

import { useState } from 'react';
import { FlaskConical, PackagePlus, Plus, Trash2 } from 'lucide-react';
import { SKIN_TYPE_CODES } from '@/domain/constants/seed-data';
import type {
  IngredientMaster,
  PregnancySafetyTier,
  ProductMaster,
  SkinTypeCode,
} from '@/domain/types';

export function AdminProductsClient({
  initialProducts,
  initialIngredients,
}: {
  initialProducts: ProductMaster[];
  initialIngredients: IngredientMaster[];
}) {
  const [tab, setTab] = useState<'products' | 'ingredients'>('products');
  const [products, setProducts] = useState<ProductMaster[]>(initialProducts);
  const [ingredients, setIngredients] = useState<IngredientMaster[]>(initialIngredients);
  const [message, setMessage] = useState('');

  // Product form
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('샵 추천 중립 처방');
  const [pCategory, setPCategory] = useState('세럼');
  const [pTexture, setPTexture] = useState('수분 세럼');
  const [pIngredientsText, setPIngredientsText] = useState('판테놀, 히알루론산, 세라마이드NP');
  const [pTargetTypes, setPTargetTypes] = useState<SkinTypeCode[]>(['T1', 'T5']);
  const [pShopAvailable, setPShopAvailable] = useState(true);
  const [pNotes, setPNotes] = useState('');

  // Ingredient form
  const [iNameKo, setINameKo] = useState('');
  const [iInci, setIInci] = useState('');
  const [iAliases, setIAliases] = useState('');
  const [iCategory, setICategory] = useState('장벽보습');
  const [iTier, setITier] = useState<PregnancySafetyTier>('safe');
  const [iReason, setIReason] = useState('');

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: pName,
        brand: pBrand,
        category: pCategory,
        texture: pTexture,
        ingredients_json: pIngredientsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        target_skin_types_json: pTargetTypes,
        is_shop_available: pShopAvailable,
        neutral_notes: pNotes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || '제품 등록 실패');
      return;
    }
    setProducts((prev) => [data.product, ...prev]);
    setPName('');
    setPNotes('');
    setMessage('중립 제품이 등록되었습니다.');
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleAddIngredient = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch('/api/admin/ingredients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name_ko: iNameKo,
        inci_name: iInci,
        aliases_json: iAliases
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        category: iCategory,
        allergen_group: null,
        pregnancy_safety_tier: iTier,
        safety_reason: iReason,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || '성분 등록 실패');
      return;
    }
    setIngredients((prev) => [data.ingredient, ...prev]);
    setINameKo('');
    setIInci('');
    setIAliases('');
    setIReason('');
    setMessage('성분이 등록되었습니다.');
  };

  const handleChangeTier = async (ing: IngredientMaster, nextTier: PregnancySafetyTier) => {
    const res = await fetch('/api/admin/ingredients', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...ing,
        pregnancy_safety_tier: nextTier,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setIngredients((prev) => prev.map((x) => (x.id === ing.id ? data.ingredient : x)));
      setMessage(`${ing.name_ko} 안전 등급이 ${nextTier}로 변경되었습니다.`);
    }
  };

  const handleDeleteIngredient = async (id: string) => {
    const res = await fetch(`/api/admin/ingredients?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setIngredients((prev) => prev.filter((i) => i.id !== id));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-editorial text-2xl font-bold text-[#1F2421]">
          중립 제품 & 성분 안전 마스터 DB
        </h1>
        <p className="text-xs text-[#5C645E] mt-0.5">
          전성분 중심의 중립 제품 등록 및 임신·수유 안전 등급(safe / caution / contraindicated)을 관리합니다.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold ${
            tab === 'products'
              ? 'border-[#2F5D50] bg-[#2F5D50] text-white'
              : 'border-[#E5DEC9] bg-white text-[#5C645E]'
          }`}
        >
          <PackagePlus className="w-4 h-4" />
          제품 DB ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('ingredients')}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold ${
            tab === 'ingredients'
              ? 'border-[#2F5D50] bg-[#2F5D50] text-white'
              : 'border-[#E5DEC9] bg-white text-[#5C645E]'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          성분 안전 등급 ({ingredients.length})
        </button>
      </div>

      {message && (
        <p className="rounded-xl bg-[#E5EFEA] px-3.5 py-2.5 text-xs font-medium text-[#2F5D50]">
          {message}
        </p>
      )}

      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form
            onSubmit={handleAddProduct}
            className="hanji-card rounded-2xl p-4 space-y-3 text-xs h-fit"
          >
            <h2 className="font-editorial text-base font-bold flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#2F5D50]" />
              새 중립 제품 추가
            </h2>
            <input
              type="text"
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="제품명 (예: 병풀 판테놀 수분 앰플)"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={pBrand}
                onChange={(e) => setPBrand(e.target.value)}
                placeholder="구분/브랜드"
                className="rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              />
              <input
                type="text"
                required
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value)}
                placeholder="카테고리"
                className="rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              />
            </div>
            <input
              type="text"
              required
              value={pTexture}
              onChange={(e) => setPTexture(e.target.value)}
              placeholder="제형 (예: 수분 젤)"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
            <textarea
              rows={2}
              value={pIngredientsText}
              onChange={(e) => setPIngredientsText(e.target.value)}
              placeholder="전성분 (쉼표 구분)"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
            <div className="space-y-1">
              <p className="font-semibold text-[#5C645E]">추천 대상 피부 타입</p>
              <div className="flex flex-wrap gap-1">
                {SKIN_TYPE_CODES.map((c) => {
                  const active = pTargetTypes.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        setPTargetTypes((curr) =>
                          active ? curr.filter((x) => x !== c) : [...curr, c]
                        )
                      }
                      className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                        active
                          ? 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50]'
                          : 'border-[#E5DEC9] bg-white'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={pShopAvailable}
                onChange={(e) => setPShopAvailable(e.target.checked)}
                className="accent-[#2F5D50]"
              />
              <span>샵 내 비치 제품</span>
            </label>
            <textarea
              rows={2}
              value={pNotes}
              onChange={(e) => setPNotes(e.target.value)}
              placeholder="중립 설명 노트"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#2F5D50] text-white py-2.5 font-semibold"
            >
              제품 등록
            </button>
          </form>

          <div className="lg:col-span-2 space-y-2.5">
            {products.map((p) => (
              <div
                key={p.id}
                className="hanji-card rounded-2xl p-4 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-sm text-[#1F2421]">{p.name}</span>
                    <span className="rounded-full bg-[#FAF7F2] border border-[#E5DEC9] px-2 py-0.5 text-[10px]">
                      {p.category} · {p.texture}
                    </span>
                    {p.is_shop_available && (
                      <span className="rounded-full bg-[#E5EFEA] text-[#2F5D50] px-2 py-0.5 text-[10px] font-semibold">
                        샵 비치
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5C645E]">
                    전성분: {p.ingredients_json.join(', ')}
                  </p>
                  <p className="text-[11px] text-[#2F5D50]">
                    대상: {p.target_skin_types_json.join(', ')} · {p.neutral_notes}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`${p.name} 삭제`}
                  onClick={() => handleDeleteProduct(p.id)}
                  className="text-[#B42318] p-1.5 hover:bg-[#FEF3F2] rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'ingredients' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form
            onSubmit={handleAddIngredient}
            className="hanji-card rounded-2xl p-4 space-y-3 text-xs h-fit"
          >
            <h2 className="font-editorial text-base font-bold">새 성분 등록</h2>
            <input
              type="text"
              required
              value={iNameKo}
              onChange={(e) => setINameKo(e.target.value)}
              placeholder="국문 성분명 (예: 레티놀)"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
            <input
              type="text"
              required
              value={iInci}
              onChange={(e) => setIInci(e.target.value)}
              placeholder="INCI 영문명 (예: Retinol)"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
            <input
              type="text"
              value={iAliases}
              onChange={(e) => setIAliases(e.target.value)}
              placeholder="동의어 (쉼표 구분)"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={iCategory}
                onChange={(e) => setICategory(e.target.value)}
                placeholder="분류"
                className="rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
              />
              <select
                value={iTier}
                onChange={(e) => setITier(e.target.value as PregnancySafetyTier)}
                className="rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-2"
              >
                <option value="safe">safe (안전)</option>
                <option value="caution">caution (주의)</option>
                <option value="contraindicated">contraindicated (임신 금기)</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={iReason}
              onChange={(e) => setIReason(e.target.value)}
              placeholder="안전 등급 사유"
              className="w-full rounded-xl border border-[#E5DEC9] bg-white px-3 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#2F5D50] text-white py-2.5 font-semibold"
            >
              성분 등록
            </button>
          </form>

          <div className="lg:col-span-2 space-y-2">
            {ingredients.map((ing) => (
              <div
                key={ing.id}
                className="hanji-card rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#1F2421]">{ing.name_ko}</span>
                    <span className="text-[11px] text-[#5C645E]">({ing.inci_name})</span>
                  </div>
                  <p className="text-[11px] text-[#5C645E]">{ing.safety_reason}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`${ing.name_ko} 임신 안전 등급`}
                    value={ing.pregnancy_safety_tier}
                    onChange={(e) =>
                      handleChangeTier(ing, e.target.value as PregnancySafetyTier)
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      ing.pregnancy_safety_tier === 'contraindicated'
                        ? 'border-[#B42318] bg-[#FEF3F2] text-[#B42318]'
                        : ing.pregnancy_safety_tier === 'caution'
                          ? 'border-[#B85D3B] bg-[#F9EAE4] text-[#8E3F22]'
                          : 'border-[#2F5D50] bg-[#E5EFEA] text-[#2F5D50]'
                    }`}
                  >
                    <option value="safe">safe</option>
                    <option value="caution">caution</option>
                    <option value="contraindicated">contraindicated</option>
                  </select>
                  <button
                    type="button"
                    aria-label={`${ing.name_ko} 삭제`}
                    onClick={() => handleDeleteIngredient(ing.id)}
                    className="text-[#B42318] p-1 hover:bg-[#FEF3F2] rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

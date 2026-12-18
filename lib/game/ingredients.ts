/** 품질별 재료 가격(원). 재료비는 만들 때 한 번만 낸다. */
export const INGREDIENT_PRICE = { 1: 500, 2: 1000, 3: 2000, 4: 4000, 5: 8000 } as const;

/** 상점에서 재료를 처음 살 때 한 번 내는 금액(원). 사고 나면 계속 쓸 수 있다. */
export const UNLOCK_PRICE = { 4: 10000, 5: 30000 } as const;

export type Quality = 1 | 2 | 3 | 4 | 5;
export type Ingredient = { id: string; name: string; quality: Quality };
export type IngredientGroup = {
  id: string;
  title: string;
  /** 처음부터 쓸 수 있는 재료(★1~3) */
  items: readonly Ingredient[];
  /** 상점에서 사야 쓸 수 있는 재료(★4~5) */
  premium: readonly Ingredient[];
};

export const INGREDIENT_GROUPS: readonly IngredientGroup[] = [
  {
    id: "base",
    title: "① 베이스",
    items: [
      { id: "milk", name: "우유", quality: 1 },
      { id: "cream", name: "생크림", quality: 2 },
      { id: "vanilla", name: "바닐라빈", quality: 3 },
    ],
    premium: [
      { id: "mascarpone", name: "마스카포네", quality: 4 },
      { id: "golden-cream", name: "골든 크림", quality: 5 },
    ],
  },
  {
    id: "ingredient",
    title: "② 재료",
    items: [
      { id: "jam", name: "딸기잼", quality: 1 },
      { id: "choco", name: "다크초코", quality: 2 },
      { id: "matcha", name: "제주 말차", quality: 3 },
    ],
    premium: [
      { id: "strawberry", name: "생딸기", quality: 4 },
      { id: "uji", name: "우지 말차", quality: 5 },
    ],
  },
  {
    id: "topping",
    title: "③ 토핑",
    items: [
      { id: "sprinkle", name: "스프링클", quality: 1 },
      { id: "cookie", name: "쿠키 조각", quality: 2 },
      { id: "gold", name: "금박", quality: 3 },
    ],
    premium: [
      { id: "macadamia", name: "마카다미아", quality: 4 },
      { id: "crystal", name: "크리스탈 슈가", quality: 5 },
    ],
  },
];

/** 그룹에서 지금 고를 수 있는 재료: 기본 재료 + 산 재료. */
export function availableItems(group: IngredientGroup, owned: readonly string[]): Ingredient[] {
  return [...group.items, ...group.premium.filter((p) => owned.includes(p.id))];
}

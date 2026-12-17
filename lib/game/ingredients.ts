/** 품질별 재료 가격(원). 재료비는 만들 때 한 번만 낸다. */
export const INGREDIENT_PRICE = { 1: 500, 2: 1000, 3: 2000 } as const;

export type Ingredient = { name: string; quality: 1 | 2 | 3 };
export type IngredientGroup = { id: string; title: string; items: readonly Ingredient[] };

/** 재료는 처음부터 정해진 3종류 × 3개다. 구매와 투자는 이번 범위 밖이다. */
export const INGREDIENT_GROUPS: readonly IngredientGroup[] = [
  {
    id: "base",
    title: "① 베이스",
    items: [
      { name: "우유", quality: 1 },
      { name: "생크림", quality: 2 },
      { name: "바닐라빈", quality: 3 },
    ],
  },
  {
    id: "ingredient",
    title: "② 재료",
    items: [
      { name: "딸기잼", quality: 1 },
      { name: "다크초코", quality: 2 },
      { name: "제주 말차", quality: 3 },
    ],
  },
  {
    id: "topping",
    title: "③ 토핑",
    items: [
      { name: "스프링클", quality: 1 },
      { name: "쿠키 조각", quality: 2 },
      { name: "금박", quality: 3 },
    ],
  },
];

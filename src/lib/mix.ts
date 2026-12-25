import type { ProductView, SkuView } from "@/lib/commerce";
import type { StorefrontView } from "@/lib/storefront";

/** 한 벌을 섞을 때 쓰는 전체 상품. 홈, 목록, 상세, 섞기 화면이 같은 캐시를 쓴다. */
export const ALL_PRODUCTS = {
  filter: { search: "", status: "" },
  pageable: { page: 1, limit: 100 },
};

/** 침대에 놓는 셋. 이불, 베개, 시트 순서로 보여 준다. */
export const PARTS = ["duvet", "pillow", "sheet"] as const;
export type Part = (typeof PARTS)[number];
export type MixView = StorefrontView["mix"];
export type BedSize = MixView["sizes"][number];
/** 고른 상품의 id 셋과 침대 크기의 이름. */
export type MixPick = Record<Part, string> & { size: string };
/** 침대 사진에 입히는 색. `stripe` 가 비면 민무늬다. */
export type Cloth = { cloth: string; stripe?: string };

export const partCategory = (mix: MixView, part: Part) =>
  ({
    duvet: mix.duvetCategoryId,
    pillow: mix.pillowCategoryId,
    sheet: mix.sheetCategoryId,
  })[part];

/** 침대 색을 아는 상품만 섞을 수 있다. 관리자에서 천 색을 비운 상품은 나오지 않는다. */
export const partProducts = (
  mix: MixView,
  products: ProductView[],
  part: Part,
) =>
  products.filter(
    ({ categoryId, detail }) =>
      Boolean(categoryId) &&
      categoryId === partCategory(mix, part) &&
      Boolean(detail.cloth),
  );

/** 베개는 침대에 맞는 개수만큼, 이불과 시트는 하나씩 담는다. */
export const partCount = (size: BedSize, part: Part) =>
  part === "pillow" ? size.pillows : 1;

/** 침대 크기에 맞는 옵션 가운데 지금 살 수 있는 것. 없으면 품절이다. */
export const fittingSku = (
  product: ProductView,
  part: Part,
  size: BedSize,
): SkuView | undefined =>
  product.skus.find(
    (sku) =>
      sku.active &&
      sku.available >= partCount(size, part) &&
      sku.options.some(({ value }) => value === size[part]),
  );

export const canMix = (mix: MixView, products: ProductView[]) =>
  mix.sizes.length > 0 &&
  PARTS.every((part) => partProducts(mix, products, part).length > 0);

/**
 * 주소에 없거나 지운 상품, 품절된 치수가 들어와도 담을 수 있는 한 벌로 맞춘다.
 * 크기를 골랐으면 크기를 지키고, 고르지 않았으면 고른 상품을 가장 많이 지키는 크기로 연다.
 */
export function resolveMix(
  mix: MixView,
  products: ProductView[],
  wanted: Partial<MixPick>,
): MixPick {
  const pickAt = (size: BedSize): MixPick => {
    const id = (part: Part) => {
      const all = partProducts(mix, products, part);
      const open = all.filter((product) => fittingSku(product, part, size));
      return (open.find(({ id }) => id === wanted[part]) ?? open[0] ?? all[0])
        ?.id;
    };
    return {
      duvet: id("duvet"),
      pillow: id("pillow"),
      sheet: id("sheet"),
      size: size.name,
    };
  };
  const score = (pick: MixPick) =>
    (soldOutIn(mix, products, pick, pick.size).length ? 0 : 1000) +
    (pick.size === wanted.size ? 100 : 0) +
    PARTS.filter((part) => pick[part] === wanted[part]).length * 10 +
    (pick.size === mix.defaultSize ? 1 : 0);
  return mix.sizes.map(pickAt).toSorted((a, b) => score(b) - score(a))[0];
}

/** 고른 셋 가운데 이 크기가 품절인 상품. 비어 있어야 그 크기를 고를 수 있다. */
export function soldOutIn(
  mix: MixView,
  products: ProductView[],
  pick: MixPick,
  sizeName: string,
): ProductView[] {
  const size = mix.sizes.find(({ name }) => name === sizeName);
  if (!size) return [];
  return PARTS.flatMap((part) => {
    const product = products.find(({ id }) => id === pick[part]);
    return product && !fittingSku(product, part, size) ? [product] : [];
  });
}

export type MixLine = {
  part: Part;
  product: ProductView;
  sku?: SkuView;
  count: number;
  /** 개수까지 곱한 값. */
  price: number;
};

export function mixLines(
  mix: MixView,
  products: ProductView[],
  pick: MixPick,
): MixLine[] {
  const size = mix.sizes.find(({ name }) => name === pick.size);
  if (!size) return [];
  return PARTS.flatMap((part) => {
    const product = products.find(({ id }) => id === pick[part]);
    if (!product) return [];
    const sku = fittingSku(product, part, size);
    const count = partCount(size, part);
    return { part, product, sku, count, price: (sku?.price ?? 0) * count };
  });
}

/** 지금과 다른 한 벌을 아무렇게나 고른다. 크기는 그대로 두고 그 크기로 살 수 있는 것만 섞는다. */
export function shuffleMix(
  mix: MixView,
  products: ProductView[],
  pick: MixPick,
  random: () => number = Math.random,
): MixPick {
  const size = mix.sizes.find(({ name }) => name === pick.size);
  if (!size) return pick;
  const next = { ...pick };
  for (const part of PARTS) {
    const others = partProducts(mix, products, part).filter(
      (product) => product.id !== pick[part] && fittingSku(product, part, size),
    );
    if (others.length)
      next[part] = others[Math.floor(random() * others.length)].id;
  }
  return next;
}

export const mixHref = (pick: Partial<MixPick>) =>
  `/mix?${new URLSearchParams(pick)}`;

/** 가장 싼 것부터, 지금 살 수 있는 옵션. */
export const buyableSku = (product: ProductView): SkuView | undefined =>
  product.skus.find((sku) => sku.active && sku.available > 0);

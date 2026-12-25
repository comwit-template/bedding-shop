import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { ProductView } from "@/lib/commerce";
import type { StorefrontView } from "@/lib/storefront";
const state = vi.hoisted(() => ({
  home: {} as StorefrontView,
  products: [] as ProductView[],
}));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: (select: (state: unknown) => unknown) =>
    select({
      home: { suspend: () => ({ data: state.home }) },
      list: { suspend: () => ({ data: { items: state.products } }) },
    }),
}));
import { sampleData } from "@/lib/sample-shop";
import { emptyStorefront } from "@/lib/storefront";
import { HomeContent } from "@/services/app/page/home/content";
it("puts administrator banners and their five products before the rest, and omits the stage without banners", () => {
  state.products = sampleData.products.slice(0, 6);
  state.home = {
    ...emptyStorefront(),
    name: "Shop",
    banners: [
      {
        image: { url: "/test-banner.webp", width: 2240, height: 1260 },
        alt: "Registered banner",
        href: "/products",
        productIds: state.products.slice(0, 5).map(({ id }) => id),
        enabled: true,
      },
    ],
    collections: [],
    categories: [
      {
        id: "category",
        name: "Registered category",
        slug: "category",
        image: null,
      },
    ],
  };
  const render = () => renderToStaticMarkup(createElement(HomeContent));
  const html = render();
  expect(html.indexOf('aria-label="스토어 배너"')).toBeLessThan(
    html.indexOf('aria-label="상품 카테고리"'),
  );
  expect(html).toContain('alt="Registered banner"');
  const [stage] = html.split('aria-label="상품 카테고리"');
  expect(stage.match(/class="um-card"/g)).toHaveLength(5);
  state.home.banners = [];
  const empty = render();
  expect(empty).not.toContain("um-stage");
  // 진열이 없으면 전체 상품이 그 자리를 채운다.
  expect(empty.match(/class="um-card"/g)).toHaveLength(6);
  expect(empty).toContain("Registered category");
});

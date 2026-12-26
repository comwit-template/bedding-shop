import { existsSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { productDetailSchema } from "@/lib/commerce";
import {
  sampleCart,
  sampleCatalog,
  sampleData,
  sampleOrders,
} from "@/lib/sample-shop";
import {
  canMix,
  fittingSku,
  mixLines,
  PARTS,
  partProducts,
  resolveMix,
  shuffleMix,
  soldOutIn,
} from "@/lib/mix";
import { SETUP_PROMPT } from "@/lib/setup-prompt";
import { samplePhotos } from "../scripts/seed/catalog";

vi.mock("@/server/repository", () => ({}));

function browser(blocked = false) {
  const saved = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem(key: string, value: string) {
      if (blocked) throw new Error("storage is blocked");
      saved.set(key, value);
    },
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
}
beforeEach(() => browser());
afterEach(() => vi.unstubAllGlobals());

const { products, categories, home } = sampleData;

it("links every banner, section, category and swatch to something that exists", async () => {
  const links = [
    "/products",
    ...categories.map((category) => "/products?category=" + category.id),
    ...products.map((product) => "/products/" + product.id),
  ];
  for (const { href, productIds } of home.banners) {
    if (href.startsWith("/mix?")) {
      // 배너의 한 벌은 그대로 담을 수 있어야 한다.
      const set = Object.fromEntries(new URLSearchParams(href.split("?")[1]));
      expect(resolveMix(home.mix, products, set)).toMatchObject(set);
    } else expect(links).toContain(href);
    for (const id of productIds) expect(links).toContain("/products/" + id);
  }
  for (const section of home.collections)
    expect(section.products.length).toBeGreaterThan(0);
  for (const category of categories)
    expect(products.some((p) => p.categoryId === category.id)).toBe(true);
  for (const product of products) {
    const values = product.skus.flatMap((sku) =>
      sku.options.map((option) => option.value),
    );
    for (const { value, image } of product.detail.swatches) {
      expect(values).toContain(value);
      if (image) expect(product.images.map((i) => i.url)).toContain(image);
    }
  }
  expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
});

it("has every picture file and stays inside the limits of the admin form", () => {
  for (const file of Object.values(samplePhotos()))
    expect(existsSync(file), file).toBe(true);
  const absolute = JSON.stringify(products.map((p) => p.detail)).replaceAll(
    '"/sample/',
    '"https://assets.invalid/',
  );
  for (const detail of JSON.parse(absolute))
    expect(productDetailSchema.parse(detail)).toEqual(detail);
});

it("ties every colour and fabric to products that can be bought", async () => {
  const { colors, fabrics } = home;
  for (const { name, detail } of products) {
    if (detail.color)
      expect(
        colors.map((color) => color.name),
        name,
      ).toContain(detail.color);
    if (detail.fabric)
      expect(
        fabrics.map((fabric) => fabric.name),
        name,
      ).toContain(detail.fabric);
  }
  const count = async (filter: object) =>
    (
      await sampleCatalog.findAll(
        { search: "", status: "", ...filter },
        { page: 1, limit: 50 },
      )
    ).items.length;
  for (const { name } of colors)
    expect(await count({ color: name }), name).toBeGreaterThan(0);
  for (const { name } of fabrics)
    expect(await count({ fabric: name }), name).toBeGreaterThan(0);
  // 원단 견본은 조각마다 색과 원단이 있다.
  const swatch = products.find(({ id }) => id === home.swatchProductId);
  for (const sku of swatch?.skus ?? []) {
    const piece = swatch!.detail.swatches.find(
      ({ value }) => value === sku.options[0].value,
    );
    expect(piece?.color, sku.optionLabel).toBeTruthy();
    expect(fabrics.map(({ name }) => name)).toContain(piece?.fabric);
  }
});

it("opens a whole set for every bed size and puts the fitting measures in the cart", () => {
  const { mix } = home;
  expect(canMix(mix, products)).toBe(true);
  for (const size of mix.sizes) {
    // 상품의 옵션 값과 글자가 다르면 그 크기는 영영 담기지 않는다.
    for (const part of PARTS)
      expect(
        partProducts(mix, products, part).some((p) =>
          p.skus.some((sku) => sku.options.some((o) => o.value === size[part])),
        ),
        `${size.name} ${part}`,
      ).toBe(true);
    const pick = resolveMix(mix, products, { size: size.name });
    expect(pick.size).toBe(size.name);
    const lines = mixLines(mix, products, pick);
    expect(lines.map(({ part }) => part)).toEqual([...PARTS]);
    for (const { part, sku, count, price } of lines) {
      expect(sku?.options.map(({ value }) => value)).toContain(size[part]);
      expect(count).toBe(part === "pillow" ? size.pillows : 1);
      expect(price).toBe(sku!.price * count);
    }
  }
  expect(resolveMix(mix, products, {}).size).toBe(mix.defaultSize);
});

it("never offers a sold-out measure and keeps the chosen product when only the size is open", () => {
  const { mix } = home;
  const [size] = mix.sizes;
  const pick = resolveMix(mix, products, { size: size.name });
  // 고른 이불의 이 크기만 품절로 만든다.
  const gone = fittingSku(
    products.find(({ id }) => id === pick.duvet)!,
    "duvet",
    size,
  )!;
  const left = products.map((product) => ({
    ...product,
    skus: product.skus.map((sku) =>
      sku.id === gone.id ? { ...sku, available: 0 } : sku,
    ),
  }));
  expect(soldOutIn(mix, left, pick, size.name).map(({ id }) => id)).toEqual([
    pick.duvet,
  ]);
  expect(resolveMix(mix, left, pick).size).toBe(size.name);
  expect(resolveMix(mix, left, pick).duvet).not.toBe(pick.duvet);
  // 크기를 고르지 않았으면 그 이불을 살 수 있는 크기로 연다.
  const kept = resolveMix(mix, left, { duvet: pick.duvet });
  expect(kept.duvet).toBe(pick.duvet);
  expect(soldOutIn(mix, left, kept, kept.size)).toEqual([]);
});

it("shuffles into another set that can be bought in the same size", () => {
  const { mix } = home;
  for (const { name } of mix.sizes) {
    const pick = resolveMix(mix, products, { size: name });
    for (const roll of [0, 0.5, 0.999]) {
      const next = shuffleMix(mix, products, pick, () => roll);
      expect(next.size).toBe(name);
      expect(next).not.toEqual(pick);
      expect(soldOutIn(mix, products, next, name)).toEqual([]);
    }
  }
});

it("makes no claim about sleep, allergy or mites", () => {
  expect(JSON.stringify(sampleData)).not.toMatch(
    /숙면|불면|알레르기|진드기|항균|살균|치료|완화|무독성/,
  );
});

it("uses each photo at the ratio of its place", async () => {
  for (const [url, file] of Object.entries(samplePhotos())) {
    const { width, height } = await sharp(file).metadata();
    const ratio = url.includes("banner")
      ? url.includes("-m.")
        ? 4 / 5
        : 16 / 9
      : url.includes("fabric")
        ? 1
        : 4 / 5;
    expect(width! / height!, url).toBeCloseTo(ratio, 1);
  }
});

it("has every layer of the mixing bed at one size", async () => {
  for (const layer of ["room", "sheet", "pillow", "duvet", "stripe", "shade"]) {
    const { width, height } = await sharp(
      `public/bed/${layer}.webp`,
    ).metadata();
    expect([width, height], layer).toEqual([1600, 1280]);
  }
});

it("filters by category and searches names without spaces", async () => {
  const find = async (search: string, categoryId?: string) =>
    (
      await sampleCatalog.findAll(
        { search, categoryId, status: "" },
        { page: 1, limit: 50 },
      )
    ).items;
  const [first] = products;
  expect(
    (await find(first.name.replaceAll(" ", ""))).map((p) => p.id),
  ).toContain(first.id);
  expect(await find("", first.categoryId!)).toEqual(
    products.filter((p) => p.categoryId === first.categoryId),
  );
  expect(await sampleCatalog.find("없는 상품")).toBeNull();
});

it.each([
  ["saved", false],
  ["blocked", true],
])(
  "keeps the cart and orders in the browser when storage is %s",
  async (_name, blocked) => {
    browser(blocked);
    await sampleCart.setQuantity(products[0].skus[0].id, 2);
    const cart = await sampleCart.find();
    expect(cart.items).toMatchObject([
      { productId: products[0].id, quantity: 2, purchasable: true },
    ]);
    expect(cart.total).toBe(cart.subtotal + cart.shippingFee);
    await expect(
      sampleCart.setQuantity(products[0].skus[0].id, 1000),
    ).rejects.toThrow("까지 담을 수 있습니다");

    const id = await sampleOrders.place();
    expect((await sampleCart.find()).items).toEqual([]);
    expect(await sampleOrders.find(id)).toMatchObject({
      total: cart.total,
      paymentLabel: "결제 없음",
      items: [{ name: products[0].name, quantity: 2 }],
    });
    await expect(sampleOrders.place()).rejects.toThrow("장바구니");
  },
);

it("shows the same setup message in the admin guide, README and AGENTS", () => {
  for (const file of ["README.md", "AGENTS.md"]) {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    const text = readFileSync(file, "utf8").replaceAll(/^ *> ?/gm, "");
    expect(text, file).toContain(SETUP_PROMPT);
  }
  // 작업 화면의 입력칸에 그대로 들어간다. 채울 빈칸이 줄마다 하나씩 있어야 한다.
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000);
  const blanks = SETUP_PROMPT.split("\n").filter((line) => line.endsWith(":"));
  expect(blanks.length).toBeGreaterThanOrEqual(5);
  expect(blanks.length).toBeLessThanOrEqual(8);
});

it("keeps the queen covers and their quantities when the sheet is omitted", async () => {
  const banner = home.banners.find(({ title }) => title === "6:40")!;
  const pick = resolveMix(home.mix, products, {
    ...Object.fromEntries(new URLSearchParams(banner.href.split("?")[1])),
    size: "퀸",
  });
  for (const { part, sku, count } of mixLines(home.mix, products, pick)) {
    if (part !== "sheet") await sampleCart.setQuantity(sku!.id, count);
  }
  expect(await sampleCart.find()).toMatchObject({
    total: 160000,
    shippingFee: 0,
  });
  const order = await sampleOrders.find(await sampleOrders.place());
  expect(order).toMatchObject({
    statusLabel: "체험 주문",
    paymentLabel: "결제 없음",
    fulfillmentLabel: "배송 없음",
    total: 160000,
    items: [
      { name: "토마토 줄 이불 커버", quantity: 1, unitPrice: 112000 },
      { name: "하늘 베개 커버", quantity: 2, unitPrice: 24000 },
    ],
  });
});

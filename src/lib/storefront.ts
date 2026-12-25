import { z } from "zod";
import type { ImageAsset } from "@/lib/image";
import {
  imageSchema,
  entityId,
  type ProductView,
  type CategoryView,
} from "@/lib/commerce";
// Keep links inside this shop; reject protocol-relative and script URLs.
export const storefrontHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value),
    "쇼핑몰 내부 주소를 입력해주세요.",
  );
const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i);
const optionalId = entityId.or(z.literal("")).default("");
const mixSchema = z.object({
  duvetCategoryId: optionalId,
  pillowCategoryId: optionalId,
  sheetCategoryId: optionalId,
  /** 처음 열었을 때 골라 두는 침대 크기의 이름. */
  defaultSize: z.string().trim().max(20).default(""),
  /** 침대 크기마다 맞는 옵션 값. 상품의 옵션 값과 글자까지 같아야 담긴다. */
  sizes: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(20),
        duvet: z.string().trim().max(60).default(""),
        pillow: z.string().trim().max(60).default(""),
        sheet: z.string().trim().max(60).default(""),
        pillows: z.number().int().min(1).max(4).default(1),
      }),
    )
    .max(8)
    .default([]),
});
const emptyMix = () => mixSchema.parse({});
export const storefrontSchema = z.object({
  banners: z
    .array(
      z.object({
        image: imageSchema,
        /** 휴대폰에서 보여 줄 세로 사진(4:5). 비우면 가로 사진을 쓴다. */
        mobileImage: imageSchema.optional(),
        alt: z.string().trim().min(1).max(160),
        href: storefrontHref,
        enabled: z.boolean(),
        /** 사진을 넘기는 단추의 이름. 아침 시각처럼 짧게 적는다. */
        title: z.string().trim().max(20).optional(),
        /** 침대에 놓인 한 벌을 한 줄로. */
        text: z.string().trim().max(60).optional(),
        /** 배너 아래 끝에 걸쳐 놓는 상품 다섯 개. */
        productIds: z.array(entityId).max(5).default([]),
        /** 벽 색. 사진이 뜨기 전에 보인다. */
        color: hexColor.optional(),
      }),
    )
    .max(12)
    .default([]),
  collections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        productIds: z.array(entityId).max(24),
        /** 상품과 함께 놓는 큰 사진. 비우면 상품만 나온다. */
        image: imageSchema.optional(),
      }),
    )
    .max(24)
    .default([]),
  /** 색 이름. 상품과 이름으로 잇고 목록의 거르기에 나온다. */
  colors: z
    .array(
      z.object({ name: z.string().trim().min(1).max(20), color: hexColor }),
    )
    .max(12)
    .default([]),
  /** 원단 이름, 가까이서 찍은 흰 천 사진, 손에 닿는 느낌. 상품의 원단과 이름으로 잇는다. */
  fabrics: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(20),
        text: z.string().trim().max(80).default(""),
        image: imageSchema,
      }),
    )
    .max(12)
    .default([]),
  /** 원단 견본 화면에서 고르는 상품. 비우면 그 화면과 링크가 나오지 않는다. */
  swatchProductId: optionalId,
  /** 이불, 베개, 시트를 따로 골라 침대 크기에 맞게 한 번에 담는다. */
  mix: mixSchema.default(emptyMix),
});
export type StorefrontInput = z.infer<typeof storefrontSchema>;
export type StorefrontView = {
  name: string;
  banners: StorefrontInput["banners"];
  collections: {
    title: string;
    image?: ImageAsset;
    products: ProductView[];
  }[];
  categories: CategoryView[];
  colors: StorefrontInput["colors"];
  fabrics: StorefrontInput["fabrics"];
  swatchProductId: string;
  mix: StorefrontInput["mix"];
};
export const emptyStorefront = (): StorefrontInput => ({
  banners: [],
  collections: [],
  colors: [],
  fabrics: [],
  swatchProductId: "",
  mix: emptyMix(),
});

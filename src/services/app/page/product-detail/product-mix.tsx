"use client";
import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import {
  ALL_PRODUCTS,
  canMix,
  mixHref,
  mixLines,
  PARTS,
  partCategory,
  resolveMix,
  type Cloth,
  type MixView,
  type Part,
} from "@/lib/mix";
import { storefrontText as text } from "@/lib/ui-text";
import { BedPicture } from "@/services/app/_components/bed-picture";
import { useCatalog } from "@/services/app/state/catalog";

/** 이 상품을 놓은 침대. 섞을 수 없는 상품이면 나오지 않는다. */
export function ProductMix({ product }: { product: ProductView }) {
  const mix = useCatalog((s) => s.home.suspend()).data?.mix;
  if (!mix || !product.detail.cloth) return null;
  return <OnBed product={product} mix={mix} />;
}

function OnBed({ product, mix }: { product: ProductView; mix: MixView }) {
  const products = useCatalog((s) => s.list.suspend(ALL_PRODUCTS)).data.items;
  const part = PARTS.find((p) => partCategory(mix, p) === product.categoryId);
  if (!part || !canMix(mix, products)) return null;
  const pick = resolveMix(mix, products, { [part]: product.id });
  const lines = mixLines(mix, products, { ...pick, [part]: product.id });
  const color = (name: Part): Cloth =>
    lines.find((line) => line.part === name)?.product.detail ?? { cloth: "" };
  return (
    <section className="um-on-bed">
      <Link href={mixHref({ [part]: product.id })}>
        <BedPicture
          colors={{
            duvet: color("duvet"),
            pillow: color("pillow"),
            sheet: color("sheet"),
          }}
        />
        <span>
          <b>침대에 놓아 보기</b>
          <span className="um-more">{text.pages.mix}</span>
        </span>
      </Link>
    </section>
  );
}

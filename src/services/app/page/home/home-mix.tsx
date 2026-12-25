"use client";
import Link from "next/link";
import { useState } from "react";
import type { ProductView } from "@/lib/commerce";
import { mixHref, resolveMix, type MixView } from "@/lib/mix";
import { storefrontText as text } from "@/lib/ui-text";
import { MixBoard } from "@/services/app/_components/mix-board";

/** 홈에서 바로 섞어 보는 침대. 고른 것은 이 화면에만 남고, 제목을 누르면 섞기 화면으로 이어진다. */
export function HomeMix({
  mix,
  products,
}: {
  mix: MixView;
  products: ProductView[];
}) {
  const [pick, setPick] = useState(() => resolveMix(mix, products, {}));
  return (
    <section className="um-home-mix">
      <h2>
        <Link href={mixHref(pick)}>{text.pages.mix}</Link>
      </h2>
      <MixBoard mix={mix} products={products} pick={pick} onPick={setPick} />
    </section>
  );
}

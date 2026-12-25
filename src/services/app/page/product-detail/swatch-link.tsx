"use client";
import Link from "next/link";
import { storefrontText as text } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";

/** 색을 고르기 전에 천 조각을 먼저 받는 길. 견본을 팔지 않는 가게에서는 나오지 않는다. */
export function SwatchLink({ productId }: { productId: string }) {
  const id = useCatalog((s) => s.home.suspend()).data?.swatchProductId;
  if (!id || id === productId) return null;
  return (
    <p>
      {text.swatchNote} <Link href="/swatches">{text.swatches} 먼저 받기</Link>
    </p>
  );
}

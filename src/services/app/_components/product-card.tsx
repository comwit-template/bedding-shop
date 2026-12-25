"use client";

import Link from "next/link";
import { formatPriceFrom, type ProductView } from "@/lib/commerce";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { Shot } from "./shot";

/**
 * 상품 카드(목록·홈 공용). 정식 상세 주소로 가는 평범한 `<Link>` 다 — 클릭 액션이 없다. 상세는 detail 모델의 `seed` 가
 * list 캐시에서 이 항목을 찾아 바로 그린다(state.ai.md → Detail seed).
 */
export function ProductCard({
  product,
  eager,
}: {
  product: ProductView;
  eager?: boolean;
}) {
  const soldOut = product.skus.every((item) => !item.active || !item.available);
  const { fabric } = product.detail;
  return (
    <Link href={`/products/${product.id}`} className="um-card">
      <Shot image={product.images[0]} over={product.images[1]} eager={eager} />
      <span className="um-card-text">
        <b>{product.name}</b>
        {fabric && <small>{fabric}</small>}
        <span>
          {soldOut
            ? "품절"
            : formatPriceFrom(product.skus.map((item) => item.price))}
        </span>
      </span>
    </Link>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden className="um-card">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <span className="um-card-text">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-2 h-4 w-16" />
      </span>
    </div>
  );
}

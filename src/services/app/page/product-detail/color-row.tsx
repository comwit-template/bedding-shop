"use client";
import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { ALL_PRODUCTS } from "@/lib/mix";
import { ProductCard } from "@/services/app/_components/product-card";
import { useCatalog } from "@/services/app/state/catalog";

/** 같은 색으로 만든 다른 상품. */
export function ColorRow({ product }: { product: ProductView }) {
  const items = useCatalog((s) => s.list.suspend(ALL_PRODUCTS)).data.items;
  const { color } = product.detail;
  const others = items
    .filter((item) => color && item.detail.color === color)
    .filter((item) => item.id !== product.id)
    .slice(0, 5);
  if (!others.length) return null;
  return (
    <section className="um-same">
      <h2>
        <Link href={`/products?color=${encodeURIComponent(color)}`}>
          {color} 더 보기
        </Link>
      </h2>
      <ul className="um-grid">
        {others.map((item) => (
          <li key={item.id}>
            <ProductCard product={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";
import type { StorefrontView } from "@/lib/storefront";
import { ProductCard } from "@/services/app/_components/product-card";

/** 상품 진열. 사진이 있으면 사진 옆에 두 칸씩 붙는다. */
export function Collection({
  collection: { title, image, products },
}: {
  collection: StorefrontView["collections"][number];
}) {
  return (
    <section className="um-collection" data-photo={image ? true : undefined}>
      <h2>{title}</h2>
      {image && (
        <img
          className="um-collection-photo"
          src={image.url}
          width={image.width}
          height={image.height}
          alt=""
          loading="lazy"
        />
      )}
      <ul className="um-grid" data-count={image ? undefined : products.length}>
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}

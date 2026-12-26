"use client";
import Link from "next/link";
import { ALL_PRODUCTS, canMix } from "@/lib/mix";
import { storefrontText as text } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { Collection } from "./collection";
import { HomeMix } from "./home-mix";
import { MorningStage } from "./morning-stage";

export function HomeContent() {
  const { home, products } = useCatalog((s) => ({
    home: s.home.suspend().data,
    products: s.list.suspend(ALL_PRODUCTS).data.items,
  }));
  if (!home) return null;
  const { banners, categories, collections, fabrics, mix } = home;
  // 진열을 아직 정하지 않은 가게도 첫 화면에 상품이 나온다.
  const [first, ...rest] =
    collections.length || !products.length
      ? collections
      : [{ title: text.allProducts, products: products.slice(0, 12) }];
  return (
    <main className="shop-home">
      {banners.length > 0 && (
        <MorningStage banners={banners} products={products} />
      )}
      {categories.length > 0 && (
        <nav aria-label={text.categories} className="shop-categories">
          <Link href="/products">{text.allCategories}</Link>
          {categories.map((category) => (
            <Link key={category.id} href={`/products?category=${category.id}`}>
              {category.name}
            </Link>
          ))}
          {home.swatchProductId && (
            <Link href="/swatches">{text.pages.swatches}</Link>
          )}
        </nav>
      )}
      {first && <Collection collection={first} />}
      {canMix(mix, products) && <HomeMix mix={mix} products={products} />}
      {rest.map((collection, index) => (
        <Collection key={collection.title + index} collection={collection} />
      ))}
      {fabrics.length > 0 && (
        <section className="um-fabrics">
          <h2>{text.fabrics}</h2>
          {home.swatchProductId && (
            <Link href="/swatches" className="um-more">
              {text.swatches} 고르기
            </Link>
          )}
          <ul>
            {fabrics.map(({ name, text, image }) => (
              <li key={name}>
                <Link href={"/products?fabric=" + encodeURIComponent(name)}>
                  <img
                    src={image.thumb ?? image.url}
                    width={image.width}
                    height={image.height}
                    alt=""
                    loading="lazy"
                  />
                  <b>{name}</b>
                  <span>{text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ShopFooter />
    </main>
  );
}

"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import type { ProductView } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";
import { shopInfo } from "@/lib/shop-info";
import type { StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";
import { ProductCard } from "@/services/app/_components/product-card";

/** 배너 아래 끝에 걸쳐 놓는 상품의 수. */
const ROW = 5;
/** 자고 일어난 이불처럼 글자마다 조금씩 흐트러진다. [위아래(em), 기울기(도)] */
const RUFFLE: [y: number, turn: number][][] = [
  [
    [0, -0.6],
    [0.022, 0.8],
    [-0.016, -0.7],
    [0.03, 1.4],
    [-0.01, -0.5],
    [0.014, 1.1],
  ],
  [
    [0.02, 0.9],
    [-0.014, -1.2],
    [0.026, 0.6],
    [0, -0.8],
    [0.02, 1.5],
    [-0.02, -0.6],
  ],
  [
    [-0.012, -1],
    [0.016, 0.5],
    [0.006, 1.3],
    [-0.018, -0.9],
    [0.028, 0.4],
    [0, -1.3],
  ],
];

/**
 * 방금 일어난 침대의 첫 화면. 시각을 누르거나 옆으로 밀면 같은 침대가 다른 빛, 다른 한 벌로 바뀌고 아래 상품 다섯 개도
 * 그 한 벌로 바뀐다.
 */
export function MorningStage({
  banners,
  products,
}: {
  banners: StorefrontView["banners"];
  products: ProductView[];
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const current = Math.min(index, banners.length - 1);
  const banner = banners[current];
  const row = banner.productIds
    .flatMap((id) => products.find((product) => product.id === id) ?? [])
    .slice(0, ROW);
  const ruffle = RUFFLE[current % RUFFLE.length];

  const choose = (next: number) => {
    setIndex((next + banners.length) % banners.length);
  };
  const mixLink = /^\/mix(?:\?|$)/.test(banner.href);
  const caption = (banner.text || mixLink) && (
    <p className="um-combination">
      {mixLink ? (
        <>
          <span>{banner.text}</span>
          <Link href={banner.href}>이 침구 색상 바꾸기</Link>
        </>
      ) : (
        <Link href={banner.href}>{banner.text}</Link>
      )}
    </p>
  );

  return (
    <section aria-label={text.banners} className="um-stage">
      <div
        className="um-room"
        onTouchStart={({ touches }) => {
          start.current = { x: touches[0].clientX, y: touches[0].clientY };
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!start.current || banners.length < 2) return;
          const x = changedTouches[0].clientX - start.current.x;
          const y = changedTouches[0].clientY - start.current.y;
          if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5)
            choose(current + (x < 0 ? 1 : -1));
        }}
      >
        {banners.map((item, i) => (
          <Link
            key={item.image.url + i}
            href={item.href}
            className="shop-banner"
            data-current={i === current || undefined}
            aria-hidden={i === current ? undefined : true}
            tabIndex={i === current ? undefined : -1}
            style={{ background: item.color }}
          >
            <picture>
              {item.mobileImage && (
                <source
                  media="(max-width: 768px)"
                  srcSet={item.mobileImage.url}
                  width={item.mobileImage.width}
                  height={item.mobileImage.height}
                />
              )}
              <img
                src={item.image.url}
                width={item.image.width}
                height={item.image.height}
                alt={item.alt}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
              />
            </picture>
          </Link>
        ))}
        <div className="um-wall">
          <h1 aria-label={shopInfo.wordmark}>
            {[...shopInfo.wordmark].map((letter, i) => {
              const [y, turn] = ruffle[i % ruffle.length];
              return (
                <span
                  key={i}
                  aria-hidden="true"
                  style={
                    { "--y": `${y}em`, "--turn": `${turn}deg` } as CSSProperties
                  }
                >
                  {letter}
                </span>
              );
            })}
          </h1>
          {banners.length > 1 && (
            <div className="um-times" role="group" aria-label="아침 고르기">
              {banners.map((item, i) => (
                <Button
                  key={item.image.url + i}
                  variant="plain"
                  size="none"
                  aria-label={item.title || item.alt}
                  aria-pressed={i === current}
                  onClick={() => choose(i)}
                >
                  {item.title || i + 1}
                </Button>
              ))}
            </div>
          )}
          {caption}
        </div>
      </div>
      {caption}
      {row.length > 0 && (
        <ul
          className="um-row"
          key={current}
          aria-label={banner.text || text.allProducts}
        >
          {row.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} eager />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

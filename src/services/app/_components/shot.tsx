"use client";
import type { CSSProperties } from "react";
import type { ImageAsset } from "@/lib/image";
import { cn } from "@/lib/utils/cn";

/** 4:5 상품 사진. `over` 를 주면 마우스를 올렸을 때 침대에 놓인 사진으로 바뀐다. */
export function Shot({
  image,
  over,
  eager,
  className,
}: {
  image: ImageAsset | null | undefined;
  over?: ImageAsset;
  eager?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("um-shot", className)} aria-hidden="true">
      {image && (
        <img
          src={image.thumb ?? image.url}
          width={image.width}
          height={image.height}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      )}
      {over && (
        <img
          className="um-shot-over"
          src={over.thumb ?? over.url}
          width={over.width}
          height={over.height}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
    </span>
  );
}

/** 천 조각. 원단 사진을 주면 결이 비치고, 주지 않으면 색과 줄만 나온다. */
export function ClothPiece({
  cloth,
  stripe,
  image,
  className,
}: {
  cloth: string;
  stripe?: string;
  image?: ImageAsset;
  className?: string;
}) {
  return (
    <i
      aria-hidden="true"
      className={cn("um-cloth", className)}
      data-stripe={stripe ? true : undefined}
      style={{ "--cloth": cloth, "--stripe": stripe } as CSSProperties}
    >
      {image && (
        <img
          src={image.thumb ?? image.url}
          width={image.width}
          height={image.height}
          alt=""
          loading="lazy"
        />
      )}
    </i>
  );
}

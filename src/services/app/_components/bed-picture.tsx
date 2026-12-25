"use client";
import type { CSSProperties } from "react";
import type { Cloth, Part } from "@/lib/mix";
import { cn } from "@/lib/utils/cn";

/** `pnpm bed:cut` 이 만드는 층. 아래에서부터 시트, 베개, 이불 순서로 덮는다. */
const LAYERS = ["sheet", "pillow", "duvet"] as const;

/**
 * 사진 한 장을 천마다 나눈 침대. 색은 화면에서 입힌다: 색을 뺀 방 → 천마다 색 면 → 이불의 줄 → 주름과 그늘.
 * 층의 크기와 자리가 모두 같아 경계가 어긋나지 않고, 상품을 새로 등록해도 사진을 다시 찍지 않는다.
 */
export function BedPicture({
  colors,
  label,
  eager,
  className,
}: {
  colors: Record<Part, Cloth>;
  /** 화면을 읽어 주는 글. 비우면 장식으로 본다. */
  label?: string;
  eager?: boolean;
  className?: string;
}) {
  const fill = (layer: string, color: string | undefined) => (
    <span
      key={layer}
      className="um-bed-cloth"
      style={
        {
          "--layer": `url(/bed/${layer}.webp)`,
          backgroundColor: color || "transparent",
        } as CSSProperties
      }
    />
  );
  return (
    <div
      className={cn("um-bed", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <img
        src="/bed/room.webp"
        width={1600}
        height={1280}
        alt=""
        loading={eager ? "eager" : "lazy"}
      />
      {LAYERS.map((part) => fill(part, colors[part].cloth))}
      {fill("stripe", colors.duvet.stripe)}
      <img
        className="um-bed-shade"
        src="/bed/shade.webp"
        width={1600}
        height={1280}
        alt=""
        loading={eager ? "eager" : "lazy"}
      />
    </div>
  );
}

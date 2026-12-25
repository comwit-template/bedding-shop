"use client";
import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { formatMoney } from "@/lib/commerce";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { ALL_PRODUCTS } from "@/lib/mix";
import { storefrontText as text } from "@/lib/ui-text";
import { ClothPiece } from "@/services/app/_components/shot";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";

/** 천 조각을 눌러 여러 장 고르고 한 번에 담는다. 조각의 색, 줄, 원단은 견본 상품의 옵션별 색에서 온다. */
export function SwatchPicker() {
  const { home, products } = useCatalog((s) => ({
    home: s.home.suspend().data,
    products: s.list.suspend(ALL_PRODUCTS).data.items,
  }));
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const [picked, setPicked] = useState<string[]>([]);
  const [added, setAdded] = useState(false);
  const product = products.find(({ id }) => id === home?.swatchProductId);
  if (!product)
    return (
      <>
        <h1 className="shop-page-title">{text.pages.swatches}</h1>
        <EmptyState title={text.empty} />
      </>
    );
  const total = product.skus
    .filter((sku) => picked.includes(sku.id))
    .reduce((sum, sku) => sum + sku.price, 0);
  return (
    <>
      <h1 className="shop-page-title">{text.pages.swatches}</h1>
      <p className="um-lead">{product.description}</p>
      <ul>
        {product.skus.map((sku) => {
          const piece = product.detail.swatches.find(({ value }) =>
            sku.options.some((option) => option.value === value),
          );
          const soldOut = !sku.active || !sku.available;
          const on = picked.includes(sku.id);
          return (
            <li key={sku.id}>
              <Button
                variant="plain"
                size="none"
                aria-pressed={on}
                disabled={soldOut}
                onClick={() => {
                  setAdded(false);
                  setPicked(
                    on
                      ? picked.filter((id) => id !== sku.id)
                      : [...picked, sku.id],
                  );
                }}
              >
                <span className="um-piece">
                  <ClothPiece
                    cloth={piece?.color ?? "#f7f8f7"}
                    stripe={piece?.stripe}
                    image={
                      home?.fabrics.find(({ name }) => name === piece?.fabric)
                        ?.image
                    }
                  />
                  {on && <Check />}
                </span>
                <b>{sku.optionLabel}</b>
                {soldOut && <small>품절</small>}
              </Button>
            </li>
          );
        })}
      </ul>
      <div className="um-swatch-buy">
        <p>
          한 장 {product.priceLabel}
          <strong>
            {picked.length ? `${picked.length}장 ${formatMoney(total)}` : ""}
          </strong>
        </p>
        {!me ? (
          <Button size="lg" asChild>
            <Link href="/login">로그인하고 담기</Link>
          </Button>
        ) : added ? (
          <Button size="lg" variant="outline" asChild>
            <Link href="/cart">담았어요. 장바구니 보기</Link>
          </Button>
        ) : (
          <Button
            size="lg"
            disabled={cart.busy || !picked.length}
            onClick={async () =>
              setAdded(
                await cart.actions.addAll(
                  picked.map((skuId) => ({ skuId, quantity: 1 })),
                ),
              )
            }
          >
            견본 담기
          </Button>
        )}
        {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
      </div>
    </>
  );
}

"use client";
import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  formatMoney,
  formatPriceFrom,
  type ProductView,
  type SkuView,
} from "@/lib/commerce";
import { SHIPPING_FEE, FREE_SHIPPING_FROM } from "@/lib/sample-shop/shipping";
import { sampleShop } from "@/lib/shop-mode";
import { shopInfo } from "@/lib/shop-info";
import { SwatchLink } from "./swatch-link";
import { buyableSku } from "@/lib/mix";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { ClothPiece } from "@/services/app/_components/shot";
import { Stepper } from "@/services/app/_components/stepper";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";

const pieceOf = (product: ProductView, sku: SkuView) =>
  product.detail.swatches.find(
    ({ value, color }) =>
      color && sku.options.some((option) => option.value === value),
  );

export function Purchase({
  product,
  mobile,
  onSelect,
}: {
  product: ProductView;
  mobile: boolean;
  onSelect?(sku: SkuView): void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [skuId, setSkuId] = useState(() => buyableSku(product)?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const sku = product.skus.find((item) => item.id === skuId);
  const canBuy = Boolean(buyableSku(product));
  const blocked =
    !sku || !sku.active || cart.busy || quantity > Math.min(99, sku.available);
  async function submit(buy: boolean) {
    if (!sku || blocked) return;
    if (await cart.actions.add(sku.id, quantity)) {
      setAdded(true);
      setOpen(false);
      if (buy) router.push("/cart");
    }
  }
  const addedNote = added && (
    <p role="status" className="um-added">
      장바구니에 담았습니다. <Link href="/cart">장바구니 보기</Link>
    </p>
  );
  const options = (
    <div className="shop-options">
      <fieldset disabled={cart.busy}>
        <legend>{product.skus[0]?.options[0]?.name ?? "상품 옵션"}</legend>
        <div className="um-sizes">
          {product.skus.map((item) => {
            const soldOut = !item.active || item.available < 1;
            const piece = pieceOf(product, item);
            return (
              <Button
                key={item.id}
                variant="plain"
                size="none"
                aria-pressed={skuId === item.id}
                disabled={soldOut}
                onClick={() => {
                  setSkuId(item.id);
                  setQuantity(1);
                  setAdded(false);
                  onSelect?.(item);
                }}
              >
                <span>
                  {piece?.color && (
                    <ClothPiece cloth={piece.color} stripe={piece.stripe} />
                  )}
                  {item.optionLabel || item.code}
                </span>
                <span>{soldOut ? "품절" : item.priceLabel}</span>
              </Button>
            );
          })}
        </div>
      </fieldset>
      {canBuy && (
        <div className="um-sum">
          <Stepper
            label={product.name}
            count={quantity}
            max={sku?.available ?? 1}
            disabled={!sku || cart.busy}
            onChange={setQuantity}
          />
          <strong>{formatMoney((sku?.price ?? 0) * quantity)}</strong>
        </div>
      )}
      {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
      {!canBuy ? (
        <Button size="lg" disabled>
          품절
        </Button>
      ) : !me ? (
        <Button size="lg" asChild>
          <Link href="/login">로그인하기</Link>
        </Button>
      ) : (
        <div className="shop-purchase-actions">
          <Button
            size="lg"
            variant="outline"
            disabled={blocked}
            onClick={() => void submit(false)}
          >
            담기
          </Button>
          <Button
            size="lg"
            disabled={blocked}
            onClick={() => void submit(true)}
          >
            담고 장바구니 보기
          </Button>
        </div>
      )}
      {!mobile && addedNote}
      <div className="um-before">
        <Suspense>
          <SwatchLink productId={product.id} />
        </Suspense>
        {sampleShop ? (
          <p>
            배송비 {formatMoney(SHIPPING_FEE)} ·{" "}
            {formatMoney(FREE_SHIPPING_FROM)} 이상 무료
          </p>
        ) : (
          shopInfo.delivery && <p>배송 · {shopInfo.delivery}</p>
        )}
        {shopInfo.exchange && <p>교환·반품 · {shopInfo.exchange}</p>}
      </div>
    </div>
  );
  return mobile ? (
    <>
      {addedNote}
      <div className="shop-buy-bar">
        <span>{formatPriceFrom(product.skus.map((item) => item.price))}</span>
        <Button size="lg" disabled={!canBuy} onClick={() => setOpen(true)}>
          {canBuy ? "옵션 선택" : "품절"}
        </Button>
      </div>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent aria-describedby={undefined}>
          <BottomSheetHeader>
            <BottomSheetTitle>{product.name}</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="min-h-0 overflow-y-auto px-5 pb-6">{options}</div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  ) : (
    options
  );
}

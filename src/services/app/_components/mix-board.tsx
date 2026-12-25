"use client";
import Link from "next/link";
import { useState } from "react";
import { Shuffle } from "lucide-react";
import { formatMoney, type ProductView } from "@/lib/commerce";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import {
  fittingSku,
  mixLines,
  PARTS,
  partProducts,
  shuffleMix,
  soldOutIn,
  type Cloth,
  type MixPick,
  type MixView,
  type Part,
} from "@/lib/mix";
import { storefrontText as text } from "@/lib/ui-text";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { BedPicture } from "./bed-picture";
import { ClothPiece } from "./shot";

/**
 * 한 벌 섞기. 이불, 베개, 시트의 색을 따로 바꾸면 침대 사진에 바로 입히고, 침대 크기에 맞는 치수로 한 번에 담는다.
 * 고른 크기가 품절인 색과, 고른 색이 품절인 크기는 누를 수 없다.
 */
export function MixBoard({
  mix,
  products,
  pick,
  onPick,
}: {
  mix: MixView;
  products: ProductView[];
  pick: MixPick;
  onPick(pick: MixPick): void;
}) {
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  /** 담지 않을 자리. 침대에는 그대로 두고 합계에서만 뺀다. */
  const [left, setLeft] = useState<Part[]>([]);
  const [added, setAdded] = useState("");

  const size = mix.sizes.find(({ name }) => name === pick.size);
  const lines = mixLines(mix, products, pick);
  const inCart = lines.flatMap(({ part, sku, count }) =>
    sku && !left.includes(part) ? [{ skuId: sku.id, quantity: count }] : [],
  );
  const total = lines
    .filter(({ part }) => !left.includes(part))
    .reduce((sum, line) => sum + line.price, 0);
  const key = JSON.stringify(inCart);
  const color = (part: Part): Cloth =>
    lines.find((line) => line.part === part)?.product.detail ?? { cloth: "" };
  if (!size) return null;

  return (
    <div className="um-mix">
      <div className="um-mix-bed">
        <BedPicture
          eager
          colors={{
            duvet: color("duvet"),
            pillow: color("pillow"),
            sheet: color("sheet"),
          }}
          label={`${lines.map(({ product }) => product.name).join(", ")}를 놓은 침대`}
        />
        <Button
          variant="plain"
          size="none"
          className="um-shuffle"
          onClick={() => onPick(shuffleMix(mix, products, pick))}
        >
          <Shuffle />
          아무렇게나
        </Button>
      </div>

      <div className="um-mix-panel">
        {lines.map(({ part, product, count, price }) => (
          <section
            key={part}
            className="um-part"
            data-left={left.includes(part) || undefined}
          >
            <header>
              <h3>
                {text.parts[part]}
                {count > 1 && <small>{count}장</small>}
              </h3>
              <Link href={`/products/${product.id}`}>{product.name}</Link>
              <strong>{formatMoney(price)}</strong>
              <Button
                variant="plain"
                size="none"
                aria-label={`${text.parts[part]} ${left.includes(part) ? "넣기" : "빼기"}`}
                onClick={() =>
                  setLeft((now) =>
                    now.includes(part)
                      ? now.filter((item) => item !== part)
                      : [...now, part],
                  )
                }
              >
                {left.includes(part) ? "넣기" : "빼기"}
              </Button>
            </header>
            <div role="group" aria-label={`${text.parts[part]} 색`}>
              {partProducts(mix, products, part).map((item) => {
                const soldOut = !fittingSku(item, part, size);
                return (
                  <Button
                    key={item.id}
                    variant="plain"
                    size="none"
                    className="um-chip"
                    aria-pressed={item.id === product.id}
                    aria-label={
                      item.name + (soldOut ? ` ${size.name} 품절` : "")
                    }
                    title={item.name + (soldOut ? ` · ${size.name} 품절` : "")}
                    disabled={soldOut}
                    onClick={() => onPick({ ...pick, [part]: item.id })}
                  >
                    <ClothPiece
                      cloth={item.detail.cloth}
                      stripe={item.detail.stripe}
                    />
                  </Button>
                );
              })}
            </div>
          </section>
        ))}

        <section className="um-sizes">
          <h3>침대 크기</h3>
          <div role="group" aria-label="침대 크기">
            {mix.sizes.map(({ name }) => {
              const [blocked] = soldOutIn(mix, products, pick, name);
              return (
                <Button
                  key={name}
                  variant="plain"
                  size="none"
                  aria-pressed={name === pick.size}
                  disabled={Boolean(blocked) && name !== pick.size}
                  onClick={() => onPick({ ...pick, size: name })}
                >
                  {name}
                  {blocked && <small>품절</small>}
                </Button>
              );
            })}
          </div>
          <dl>
            {PARTS.map((part) => (
              <div key={part}>
                <dt>{text.parts[part]}</dt>
                <dd>{withoutName(size[part], size.name)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="um-mix-buy">
          <strong>{formatMoney(total)}</strong>
          {!me ? (
            <Button size="lg" asChild>
              <Link href="/login">로그인하고 담기</Link>
            </Button>
          ) : added === key && inCart.length > 0 ? (
            <Button size="lg" variant="outline" asChild>
              <Link href="/cart">담았어요. 장바구니 보기</Link>
            </Button>
          ) : (
            <Button
              size="lg"
              disabled={cart.busy || !inCart.length}
              onClick={async () => {
                if (await cart.actions.addAll(inCart)) setAdded(key);
              }}
            >
              {left.length
                ? `${lines.length - left.length}가지 담기`
                : "한 벌 담기"}
            </Button>
          )}
          {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
        </div>
      </div>
    </div>
  );
}

/** "퀸 200 × 230cm" 에서 이미 고른 크기의 이름은 뺀다. */
const withoutName = (value: string, name: string) =>
  value.startsWith(name + " ") ? value.slice(name.length + 1) : value;

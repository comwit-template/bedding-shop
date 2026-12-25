"use client";
import { ALL_PRODUCTS, canMix, mixHref, resolveMix } from "@/lib/mix";
import { storefrontText as text } from "@/lib/ui-text";
import { usePageParams } from "@/lib/use-page-params";
import { MixBoard } from "@/services/app/_components/mix-board";
import { useCatalog } from "@/services/app/state/catalog";

export function MixMaker() {
  const params = usePageParams("/mix");
  const { home, products } = useCatalog((s) => ({
    home: s.home.suspend(),
    products: s.list.suspend(ALL_PRODUCTS),
  }));
  const mix = home.data?.mix;
  const { items } = products.data;
  return (
    <>
      <h1 className="shop-page-title">{text.pages.mix}</h1>
      {mix && canMix(mix, items) ? (
        <MixBoard
          mix={mix}
          products={items}
          pick={resolveMix(mix, items, Object.fromEntries(params))}
          // 서버를 기다리지 않고 바로 바꾼다. 주소는 그대로 공유할 수 있다.
          onPick={(pick) =>
            window.history.replaceState(null, "", mixHref(pick))
          }
        />
      ) : (
        <p className="shop-empty">{text.empty}</p>
      )}
    </>
  );
}

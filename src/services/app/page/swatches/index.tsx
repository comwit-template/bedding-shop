"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { SwatchPicker } from "./swatch-picker";

export default function Swatches() {
  return (
    <AppScreen>
      <main className="shop-section um-swatches">
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              원단 견본을 불러오는 중…
            </div>
          }
        >
          <SwatchPicker />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}

"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { MixMaker } from "./mix-maker";

export default function Mix() {
  return (
    <AppScreen>
      <main className="um-mix-page">
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              침구 조합을 불러오는 중…
            </div>
          }
        >
          <MixMaker />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}

import { buildMetadata } from "@/lib/seo";
import { storefrontText as text } from "@/lib/ui-text";
import Swatches from "@/services/app/page/swatches";

export const metadata = buildMetadata({
  title: text.pages.swatches,
  description: "침구를 고르기 전 색상과 촉감을 비교할 수 있는 원단 견본입니다.",
  path: "/swatches",
});

export default function Page() {
  return <Swatches />;
}

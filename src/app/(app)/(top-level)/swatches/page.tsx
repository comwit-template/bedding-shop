import { buildMetadata } from "@/lib/seo";
import { storefrontText as text } from "@/lib/ui-text";
import Swatches from "@/services/app/page/swatches";

export const metadata = buildMetadata({
  title: text.pages.swatches,
  description: "이불을 고르기 전에 천 조각을 먼저 받아 색과 촉감을 확인하세요.",
  path: "/swatches",
});

export default function Page() {
  return <Swatches />;
}

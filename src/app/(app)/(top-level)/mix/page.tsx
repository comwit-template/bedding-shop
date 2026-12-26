import { buildMetadata } from "@/lib/seo";
import { storefrontText as text } from "@/lib/ui-text";
import Mix from "@/services/app/page/mix";

export const metadata = buildMetadata({
  title: text.pages.mix,
  description:
    "침대 크기에 맞춰 이불 커버, 베개 커버, 시트의 색을 조합하고 품목별 가격과 합계를 확인할 수 있습니다.",
  path: "/mix",
});

export default function Page() {
  return <Mix />;
}

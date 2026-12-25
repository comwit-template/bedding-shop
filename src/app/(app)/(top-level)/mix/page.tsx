import { buildMetadata } from "@/lib/seo";
import { storefrontText as text } from "@/lib/ui-text";
import Mix from "@/services/app/page/mix";

export const metadata = buildMetadata({
  title: text.pages.mix,
  description:
    "침대 사진 위에서 이불, 베개, 시트의 색을 따로 바꿔 보고 침대 크기에 맞게 한 번에 담아요.",
  path: "/mix",
});

export default function Page() {
  return <Mix />;
}

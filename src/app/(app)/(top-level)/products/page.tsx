import { buildMetadata } from "@/lib/seo";
import Products from "@/services/app/page/products";

export const metadata = buildMetadata({
  title: "전체 상품",
  description:
    "이불 커버, 베개 커버, 시트, 담요를 색상과 원단별로 비교할 수 있습니다.",
  path: "/products",
});

export default function Page() {
  return <Products />;
}

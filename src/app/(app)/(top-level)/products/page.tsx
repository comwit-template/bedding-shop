import { buildMetadata } from "@/lib/seo";
import Products from "@/services/app/page/products";

export const metadata = buildMetadata({
  title: "전체 상품",
  description: "이불, 베개, 시트, 담요를 색과 원단으로 골라 보세요.",
  path: "/products",
});

export default function Page() {
  return <Products />;
}

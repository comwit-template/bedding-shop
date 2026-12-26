import Link from "next/link";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";

/** 가게 정보. 내용은 `src/lib/shop-info.ts` 에서 고친다. */
export function ShopFooter() {
  const {
    company,
    owner,
    businessNumber,
    mailOrderNumber,
    address,
    phone,
    email,
    hours,
  } = shopInfo;
  const business = [
    company,
    owner && "대표 " + owner,
    businessNumber && "사업자등록번호 " + businessNumber,
    mailOrderNumber && "통신판매업 " + mailOrderNumber,
    address,
  ].filter(Boolean);
  return (
    <footer className="shop-footer">
      <p className="um-footer-mark" aria-hidden="true">
        {shopInfo.wordmark}
      </p>
      <nav aria-label="하단 메뉴">
        <Link href="/products">{text.allProducts}</Link>
        <Link href="/mix">{text.pages.mix}</Link>
        <Link href="/account/orders">{text.pages.orders}</Link>
      </nav>
      {(email || phone) && (
        <p>
          {email && <a href={`mailto:${email}`}>{email}</a>}
          {email && (phone || hours) && <br />}
          {[phone, hours].filter(Boolean).join(" · ")}
        </p>
      )}
      {business.length > 0 && <p>{business.join(" · ")}</p>}
    </footer>
  );
}

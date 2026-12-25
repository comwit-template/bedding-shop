"use client";
import type { ReactNode } from "react";
import type { ProductView } from "@/lib/commerce";

/** 구매 정보 아래로 이어지는 상세페이지. 관리자 상품 수정의 "상세페이지"에서 고치고, 비운 칸은 나오지 않는다. */
export function Story({
  detail,
  bed,
}: {
  detail: ProductView["detail"];
  bed?: ReactNode;
}) {
  const { scenes, facts, table, notice, care } = detail;
  return (
    <div className="shop-story">
      {bed}
      {scenes.length > 0 && (
        <div className="um-scenes">
          {scenes.map(({ image, title, text }, index) => (
            <section key={image.url + index}>
              <img
                src={image.url}
                width={image.width}
                height={image.height}
                alt=""
                loading="lazy"
              />
              {title && <h2>{title}</h2>}
              {text && <p>{text}</p>}
            </section>
          ))}
        </div>
      )}
      {care.length > 0 && (
        <section className="um-split">
          <h2>세탁과 보관</h2>
          <ul className="um-care">
            {care.map((text, index) => (
              <li key={index}>{text}</li>
            ))}
          </ul>
        </section>
      )}
      {table.rows.length > 0 && (
        <section className="um-split">
          <h2>{table.title}</h2>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  {table.columns.map((name, index) => (
                    <th key={index} scope="col">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map(([name, ...values], row) => (
                  <tr key={row}>
                    <th scope="row">{name}</th>
                    {values.map((value, index) => (
                      <td key={index}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {(facts.length > 0 || notice) && (
        <section className="um-split">
          <h2>상품 정보</h2>
          <div>
            <dl className="um-facts">
              {facts.map(({ name, value }, index) => (
                <div key={index}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {notice && <p className="um-notice">{notice}</p>}
          </div>
        </section>
      )}
    </div>
  );
}

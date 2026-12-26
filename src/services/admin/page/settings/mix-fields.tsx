"use client";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { CategoryView } from "@/lib/commerce";
import { ALL_PRODUCTS, partCategory, PARTS, type Part } from "@/lib/mix";
import type { StorefrontInput } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { ImageField } from "@/services/admin/_components";
import { useAdminCatalog } from "@/services/admin/state/catalog";
import { Pick } from "./product-picks";

type Fields = Omit<StorefrontInput, "banners" | "collections">;
type Mix = Fields["mix"];
const without = <T,>(items: T[], index: number) =>
  items.filter((_, i) => i !== index);
const replace = <T,>(items: T[], index: number, patch: Partial<T>) =>
  items.map((item, i) => (i === index ? { ...item, ...patch } : item));
function up<T>(items: T[], index: number) {
  const next = [...items];
  [next[index - 1], next[index]] = [next[index], next[index - 1]];
  return next;
}

/** 색 이름, 원단, 한 벌 섞기의 침대 크기, 원단 견본. 상품은 색과 원단을 이름으로 잇는다. */
export function MixFields({
  draft,
  categories,
  onChange,
}: {
  draft: Fields;
  categories: CategoryView[];
  onChange(patch: Partial<Fields>): void;
}) {
  const { colors, fabrics, mix, swatchProductId } = draft;
  const products = useAdminCatalog((s) => s.list.load(ALL_PRODUCTS)).data.items;
  const setMix = (patch: Partial<Mix>) =>
    onChange({ mix: { ...mix, ...patch } });
  /** 그 카테고리의 상품에 실제로 있는 옵션 값. 글자가 다르면 담기지 않으니 골라 넣게 한다. */
  const values = (part: Part) =>
    [
      ...new Set(
        products
          .filter(({ categoryId }) => categoryId === partCategory(mix, part))
          .flatMap(({ skus }) => skus.flatMap((sku) => sku.options))
          .map(({ value }) => value),
      ),
    ].map((value) => ({ id: value, name: value }));
  const setSize = (index: number, patch: Partial<Mix["sizes"][number]>) =>
    setMix({
      sizes: replace(mix.sizes, index, patch),
      // 처음에 골라 두는 크기의 이름을 바꾸면 함께 바꾼다.
      ...(patch.name !== undefined && mix.sizes[index].name === mix.defaultSize
        ? { defaultSize: patch.name }
        : {}),
    });

  return (
    <>
      <Group
        title="한 벌 섞기"
        help="침대 크기별로 이불 커버, 베개 커버, 시트의 치수를 상품 옵션에서 고르고 베개 커버 수량을 정합니다. 고객은 품절 옵션을 선택할 수 없습니다."
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {PARTS.map((part) => (
            <Pick
              key={part}
              label={`${text.parts[part]} 카테고리`}
              value={partCategory(mix, part)}
              options={categories}
              onChange={(id) =>
                setMix(
                  part === "duvet"
                    ? { duvetCategoryId: id }
                    : part === "pillow"
                      ? { pillowCategoryId: id }
                      : { sheetCategoryId: id },
                )
              }
            />
          ))}
        </div>
        {mix.sizes.map((size, index) => (
          <div key={index} className="space-y-2 border-t border-border pt-3">
            <Row
              label={`침대 ${index + 1}`}
              first={index === 0}
              last={index === mix.sizes.length - 1}
              onUp={() => setMix({ sizes: up(mix.sizes, index) })}
              onDown={() => setMix({ sizes: up(mix.sizes, index + 1) })}
              onRemove={() => setMix({ sizes: without(mix.sizes, index) })}
            >
              <Input
                aria-label={`침대 ${index + 1} 이름`}
                placeholder="퀸"
                className="max-w-40"
                maxLength={20}
                value={size.name}
                onChange={(event) =>
                  setSize(index, { name: event.target.value })
                }
              />
              <Button
                type="button"
                size="sm"
                variant={mix.defaultSize === size.name ? "default" : "outline"}
                aria-pressed={mix.defaultSize === size.name}
                onClick={() => setMix({ defaultSize: size.name })}
              >
                기본 크기
              </Button>
              <label className="flex items-center gap-2 text-body-sm">
                베개 커버
                <Input
                  type="number"
                  min={1}
                  max={4}
                  className="w-20"
                  aria-label={`침대 ${index + 1} 베개 커버 수량`}
                  value={size.pillows}
                  onChange={(event) =>
                    setSize(index, {
                      pillows: Math.min(
                        4,
                        Math.max(1, Number(event.target.value) || 1),
                      ),
                    })
                  }
                />
              </label>
            </Row>
            <div className="grid gap-2 sm:grid-cols-3">
              {PARTS.map((part) => (
                <Pick
                  key={part}
                  label={`${size.name || index + 1} ${text.parts[part]} 치수`}
                  value={size[part]}
                  options={values(part)}
                  onChange={(value) => setSize(index, { [part]: value })}
                />
              ))}
            </div>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={mix.sizes.length >= 8}
          onClick={() =>
            setMix({
              sizes: [
                ...mix.sizes,
                { name: "", duvet: "", pillow: "", sheet: "", pillows: 1 },
              ],
            })
          }
        >
          침대 크기 추가
        </Button>
      </Group>

      <Group
        title="색 이름"
        help="목록의 거르기에 나옵니다. 이름을 바꾸면 상품에서도 새 이름을 골라 주세요. 침대에 입히는 색은 상품마다 정합니다."
      >
        {colors.map((color, index) => (
          <Row
            key={index}
            label={`색 ${index + 1}`}
            first={index === 0}
            last={index === colors.length - 1}
            onUp={() => onChange({ colors: up(colors, index) })}
            onDown={() => onChange({ colors: up(colors, index + 1) })}
            onRemove={() => onChange({ colors: without(colors, index) })}
          >
            <Input
              bare
              type="color"
              aria-label={`색 ${index + 1}`}
              className="size-9 shrink-0 cursor-pointer rounded-control"
              value={color.color}
              onChange={(event) =>
                onChange({
                  colors: replace(colors, index, { color: event.target.value }),
                })
              }
            />
            <Input
              aria-label={`색 ${index + 1} 이름`}
              placeholder="하늘"
              className="max-w-40"
              maxLength={20}
              value={color.name}
              onChange={(event) =>
                onChange({
                  colors: replace(colors, index, { name: event.target.value }),
                })
              }
            />
          </Row>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={colors.length >= 12}
          onClick={() =>
            onChange({ colors: [...colors, { name: "", color: "#ffffff" }] })
          }
        >
          색 추가
        </Button>
      </Group>

      <Group
        title="원단과 견본"
        help="홈과 목록, 원단 견본 화면에 나옵니다. 사진은 흰 천을 가까이서 찍은 정사각형이 좋습니다. 견본 화면에서는 이 사진 위에 색을 입힙니다."
      >
        <Pick
          label="원단 견본으로 파는 상품"
          value={swatchProductId}
          options={products}
          onChange={(id) => onChange({ swatchProductId: id })}
        />
        {fabrics.map((fabric, index) => (
          <Row
            key={fabric.image.url + index}
            label={`원단 ${index + 1}`}
            first={index === 0}
            last={index === fabrics.length - 1}
            onUp={() => onChange({ fabrics: up(fabrics, index) })}
            onDown={() => onChange({ fabrics: up(fabrics, index + 1) })}
            onRemove={() => onChange({ fabrics: without(fabrics, index) })}
          >
            <img
              src={fabric.image.thumb ?? fabric.image.url}
              width={fabric.image.width}
              height={fabric.image.height}
              alt=""
              className="size-14 rounded-control object-cover"
            />
            <Input
              aria-label={`원단 ${index + 1} 이름`}
              className="max-w-40"
              maxLength={20}
              value={fabric.name}
              onChange={(event) =>
                onChange({
                  fabrics: replace(fabrics, index, {
                    name: event.target.value,
                  }),
                })
              }
            />
            <Input
              aria-label={`원단 ${index + 1} 설명`}
              placeholder="손에 닿는 느낌을 한 줄로"
              maxLength={80}
              value={fabric.text}
              onChange={(event) =>
                onChange({
                  fabrics: replace(fabrics, index, {
                    text: event.target.value,
                  }),
                })
              }
            />
          </Row>
        ))}
        <ImageField
          label="원단 사진 추가"
          disabled={fabrics.length >= 12}
          onImage={(image) =>
            onChange({ fabrics: [...fabrics, { name: "", text: "", image }] })
          }
        />
      </Group>
    </>
  );
}

function Group({
  title,
  help,
  children,
}: {
  title: string;
  help: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-card border border-border p-4">
      <h3 className="text-title-md">{title}</h3>
      <p className="text-body-sm text-muted-foreground">{help}</p>
      {children}
    </section>
  );
}

function Row({
  label,
  first,
  last,
  onUp,
  onDown,
  onRemove,
  children,
}: {
  label: string;
  first: boolean;
  last: boolean;
  onUp(): void;
  onDown(): void;
  onRemove(): void;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      {children}
      <div className="ml-auto flex shrink-0">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`${label} 위로`}
          disabled={first}
          onClick={onUp}
        >
          <ArrowUp />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`${label} 아래로`}
          disabled={last}
          onClick={onDown}
        >
          <ArrowDown />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`${label} 제거`}
          onClick={onRemove}
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}

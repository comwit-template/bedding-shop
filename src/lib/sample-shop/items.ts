/**
 * 견본 상점의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 * 한 벌 섞기의 침대 사진은 `public/bed/` 에 있고, 상품의 `cloth` 와 `stripe` 색을 그 위에 입힌다.
 */
type Option = { name: string; values: string[] };
export type SampleItem = {
  id: string;
  name: string;
  /** 상품명 위에 작게 나오는 영어 이름. */
  label?: string;
  /** 아래 `categories` 의 id. 비우면 전체 목록에만 나온다. */
  category: string;
  price: number;
  description: string;
  images: string[];
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 옵션 조합마다 값이 다를 때. 값을 `/` 로 잇고, 싼 것부터 적는다. */
  prices?: Record<string, number>;
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. 원단 견본은 천 조각의 색, 줄, 원단을 적는다. */
  swatches?: {
    value: string;
    color?: string;
    stripe?: string;
    fabric?: string;
    image?: string;
  }[];
  /** 아래 `colors` 의 이름. */
  color?: string;
  /** 침대 사진에 입히는 천의 색. 이불, 베개, 시트는 꼭 적는다. */
  cloth?: string;
  /** 줄무늬의 색. 비우면 민무늬다. */
  stripe?: string;
  /** 아래 `fabrics` 의 이름. */
  fabric?: string;
  care?: string[];
  scenes?: { image: string; title: string; text: string }[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
};

/** 견본 사진의 크기. 종류는 파일 이름의 앞과 끝으로 안다. */
export function pictureSize(file: string): [width: number, height: number] {
  if (/^banner.+-m\./.test(file)) return [1080, 1350];
  if (file.startsWith("banner")) return [2240, 1260];
  if (file.startsWith("fabric")) return [900, 900];
  return [1000, 1250];
}

export const categories: { id: string; name: string; image?: string }[] = [
  { id: "duvet", name: "이불 커버" },
  { id: "pillow", name: "베개 커버" },
  { id: "sheet", name: "시트" },
  { id: "blanket", name: "담요" },
  { id: "filling", name: "솜" },
];

/** 색 이름과 목록의 색 점. */
export const colors = [
  { name: "토마토", color: "#d2452d" },
  { name: "하늘", color: "#bfd9ea" },
  { name: "흰색", color: "#f7f8f7" },
  { name: "파랑", color: "#4a78ad" },
  { name: "버터", color: "#f4e4a3" },
  { name: "분홍", color: "#efbdb2" },
  { name: "잉크", color: "#2f3b57" },
];
const CLOTH = Object.fromEntries(
  colors.map(({ name, color }) => [name, color]),
);
/** 줄무늬 이불의 바탕. */
const PAPER = "#fbfaf6";

export const fabrics = [
  {
    name: "퍼케일",
    image: "fabric-percale.webp",
    text: "촘촘하게 짠 평직 원단으로, 바스락거리고 서늘한 촉감이 특징입니다.",
  },
  {
    name: "워시드 코튼",
    image: "fabric-washed.webp",
    text: "한 번 세탁한 면이라 처음부터 자연스러운 주름이 있습니다.",
  },
  {
    name: "리넨",
    image: "fabric-linen.webp",
    text: "실의 굵기가 불규칙해 결이 뚜렷하고 세탁할수록 부드럽습니다.",
  },
  {
    name: "새틴",
    image: "fabric-satin.webp",
    text: "면을 수자직으로 짜서 표면이 매끄럽고 윤기가 은은합니다.",
  },
  {
    name: "와플",
    image: "fabric-waffle.webp",
    text: "사각 무늬가 도톰하게 솟은 담요 원단입니다.",
  },
];

/** 이불, 베개, 시트의 옵션 값. 아래 `mix.sizes` 와 글자까지 같아야 한다. */
const DUVET = {
  single: "싱글 150 × 210cm",
  super: "슈퍼싱글 160 × 210cm",
  queen: "퀸 200 × 230cm",
  king: "킹 220 × 230cm",
};
const PILLOW = { small: "50 × 70cm", large: "60 × 80cm" };
const SHEET = {
  single: "싱글 100 × 200cm",
  super: "슈퍼싱글 110 × 200cm",
  queen: "퀸 150 × 200cm",
  king: "킹 180 × 200cm",
};

/** 한 벌 섞기. 침대 크기마다 이불, 베개, 시트의 치수와 베개 수를 정한다. */
export const mix = {
  duvetCategory: "duvet",
  pillowCategory: "pillow",
  sheetCategory: "sheet",
  defaultSize: "퀸",
  sizes: [
    {
      name: "싱글",
      duvet: DUVET.single,
      pillow: PILLOW.small,
      sheet: SHEET.single,
      pillows: 1,
    },
    {
      name: "슈퍼싱글",
      duvet: DUVET.super,
      pillow: PILLOW.small,
      sheet: SHEET.super,
      pillows: 1,
    },
    {
      name: "퀸",
      duvet: DUVET.queen,
      pillow: PILLOW.small,
      sheet: SHEET.queen,
      pillows: 2,
    },
    {
      name: "킹",
      duvet: DUVET.king,
      pillow: PILLOW.small,
      sheet: SHEET.king,
      pillows: 2,
    },
  ],
};

/** 원단 견본 화면에서 고르는 상품. */
export const swatchProduct = "swatch";

const options = (name: string, prices: Record<string, number>) => ({
  price: Object.values(prices)[0],
  options: [{ name, values: Object.keys(prices) }],
  prices,
});
const duvetSizes = (s: number, ss: number, q: number, k: number) =>
  options("크기", {
    [DUVET.single]: s,
    [DUVET.super]: ss,
    [DUVET.queen]: q,
    [DUVET.king]: k,
  });
const pillowSizes = (small: number, large: number) =>
  options("크기", { [PILLOW.small]: small, [PILLOW.large]: large });
const sheetSizes = (s: number, ss: number, q: number, k: number) =>
  options("크기", {
    [SHEET.single]: s,
    [SHEET.super]: ss,
    [SHEET.queen]: q,
    [SHEET.king]: k,
  });

const wash = (hasButtons = false) => [
  "세탁 전 제품 라벨의 주의 사항을 먼저 확인해 주세요.",
  "짙은 색은 처음 두세 번 따로 세탁해 주세요.",
  ...(hasButtons ? ["단추를 잠그고 커버를 뒤집어 세탁망에 넣어 주세요."] : []),
  "냄새가 나지 않도록 속까지 완전히 말린 뒤 보관해 주세요.",
];
const line = {
  image: "care-line.webp",
  title: "통풍이 잘되는 곳에서 건조",
  text: "젖은 상태에서 모서리를 잡고 한 번 털어 널면 구김이 덜합니다.",
};
const fold = {
  image: "care-fold.webp",
  title: "느슨하게 접어 보관",
  text: "비닐 대신 천 주머니에 넣고 가끔 꺼내 환기해 주세요.",
};
const washing = {
  image: "care-wash.webp",
  title: "세탁물은 세탁조의 절반까지",
  text: "침구가 물속에서 충분히 움직여야 골고루 빨립니다.",
};
const button = {
  image: "detail-button.webp",
  title: "발치에 단추 다섯 개",
  text: "안쪽 네 모서리의 끈으로 이불솜을 고정한 뒤 아래쪽 단추를 잠가 주세요.",
};
const flap = {
  image: "detail-flap.webp",
  title: "안으로 접어 넣는 입구",
  text: "베개솜을 넣고 안쪽 덮개로 감싸 주세요. 단추나 지퍼가 없습니다.",
};
const corner = {
  image: "detail-corner.webp",
  title: "네 모서리에 고무줄",
  text: "두께 35cm 이하의 매트리스에 맞습니다. 고무줄을 매트리스 아래로 당겨 고정해 주세요.",
};

type Cover = Pick<
  SampleItem,
  "id" | "name" | "label" | "color" | "stripe" | "fabric" | "description"
> &
  Partial<Pick<SampleItem, "cloth" | "soldOut">>;
/** 이불, 베개, 시트는 물건 사진과 침대에 놓은 사진이 한 장씩 있다. */
const cover = (item: Cover, rest: Partial<SampleItem>): SampleItem => ({
  category: "",
  price: 0,
  cloth: item.color && CLOTH[item.color],
  images: [`${item.id}.webp`, `${item.id}-bed.webp`],
  care: wash(),
  ...rest,
  ...item,
});
const duvet = (item: Cover, prices: ReturnType<typeof duvetSizes>) =>
  cover(item, {
    category: "duvet",
    ...prices,
    care: wash(true),
    scenes: [button, line],
  });
const pillow = (item: Cover, prices: ReturnType<typeof pillowSizes>) =>
  cover(item, { category: "pillow", ...prices, scenes: [flap, washing] });
const sheet = (item: Cover, prices: ReturnType<typeof sheetSizes>) =>
  cover(item, { category: "sheet", ...prices, scenes: [corner, fold] });

export const items: SampleItem[] = [
  duvet(
    {
      id: "duvet-tomato-stripe",
      name: "토마토 줄 이불 커버",
      label: "tomato stripe",
      color: "토마토",
      cloth: PAPER,
      stripe: CLOTH["토마토"],
      fabric: "퍼케일",
      description:
        "흰 퍼케일에 토마토색 실로 가는 줄을 넣었습니다. 앞뒤 무늬가 같아 양면으로 쓸 수 있습니다.",
    },
    duvetSizes(89000, 94000, 112000, 124000),
  ),
  duvet(
    {
      id: "duvet-sky",
      name: "하늘 이불 커버",
      label: "sky",
      color: "하늘",
      fabric: "워시드 코튼",
      description:
        "옅은 하늘색 면을 한 번 세탁해 자연스러운 잔주름을 살렸습니다.",
    },
    duvetSizes(96000, 102000, 119000, 132000),
  ),
  duvet(
    {
      id: "duvet-blue-stripe",
      name: "파랑 줄 이불 커버",
      label: "blue stripe",
      color: "파랑",
      cloth: PAPER,
      stripe: CLOTH["파랑"],
      fabric: "퍼케일",
      description:
        "가는 파란 줄이 촘촘해 멀리서는 옅은 파란색으로 보입니다. 토마토색 베개 커버와 조합하면 대비가 뚜렷합니다.",
    },
    duvetSizes(89000, 94000, 112000, 124000),
  ),
  duvet(
    {
      id: "duvet-white",
      name: "흰 이불 커버",
      label: "white",
      color: "흰색",
      fabric: "퍼케일",
      description:
        "바스락거리는 촉감의 흰 퍼케일입니다. 무늬가 없어 베개 커버와 시트 색이 돋보입니다.",
    },
    duvetSizes(79000, 84000, 99000, 109000),
  ),
  duvet(
    {
      id: "duvet-butter",
      name: "버터 이불 커버",
      label: "butter",
      color: "버터",
      fabric: "워시드 코튼",
      soldOut: [DUVET.king],
      description:
        "버터처럼 옅은 노란색의 워시드 코튼입니다. 하늘색 시트와 부드러운 대비를 이룹니다.",
    },
    duvetSizes(96000, 102000, 119000, 132000),
  ),
  duvet(
    {
      id: "duvet-tomato",
      name: "토마토 이불 커버",
      label: "tomato",
      color: "토마토",
      fabric: "리넨",
      soldOut: [DUVET.single],
      description:
        "굵은 리넨에 토마토색을 진하게 물들여 원단의 결이 선명합니다.",
    },
    duvetSizes(168000, 178000, 209000, 229000),
  ),
  pillow(
    {
      id: "pillow-sky",
      name: "하늘 베개 커버",
      label: "sky",
      color: "하늘",
      fabric: "워시드 코튼",
      description:
        "옅은 하늘색에 자연스러운 주름이 있는 워시드 코튼입니다. 토마토 줄 이불 커버와 잘 어울립니다.",
    },
    pillowSizes(24000, 29000),
  ),
  pillow(
    {
      id: "pillow-tomato",
      name: "토마토 베개 커버",
      label: "tomato",
      color: "토마토",
      fabric: "리넨",
      description:
        "흰 이불 커버와 대비가 뚜렷한 토마토색 리넨입니다. 세탁할수록 색감이 조금씩 부드러워집니다.",
    },
    pillowSizes(39000, 45000),
  ),
  pillow(
    {
      id: "pillow-white",
      name: "흰 베개 커버",
      label: "white",
      color: "흰색",
      fabric: "퍼케일",
      description:
        "흰 퍼케일을 촘촘하게 짜서 뺨에 닿는 감촉이 서늘하고 바스락거립니다.",
    },
    pillowSizes(19000, 24000),
  ),
  pillow(
    {
      id: "pillow-butter",
      name: "버터 베개 커버",
      label: "butter",
      color: "버터",
      fabric: "워시드 코튼",
      description:
        "파랑 줄 이불 커버와 잘 어울리는 옅은 노란색 워시드 코튼입니다.",
    },
    pillowSizes(24000, 29000),
  ),
  pillow(
    {
      id: "pillow-pink",
      name: "분홍 베개 커버",
      label: "pink",
      color: "분홍",
      fabric: "새틴",
      description:
        "토마토색에 흰색을 섞은 듯한 연분홍입니다. 면을 수자직으로 짜서 표면이 매끄럽습니다.",
    },
    pillowSizes(29000, 35000),
  ),
  pillow(
    {
      id: "pillow-ink",
      name: "잉크 베개 커버",
      label: "ink",
      color: "잉크",
      fabric: "새틴",
      soldOut: [PILLOW.large],
      description:
        "검정에 가까운 짙은 남색에 새틴 특유의 은은한 윤기가 납니다.",
    },
    pillowSizes(29000, 35000),
  ),
  sheet(
    {
      id: "sheet-white",
      name: "흰 매트리스 시트",
      label: "white",
      color: "흰색",
      fabric: "퍼케일",
      description:
        "흰 퍼케일 시트의 가장자리에 고무줄을 둘러 매트리스 밑까지 감쌉니다.",
    },
    sheetSizes(49000, 53000, 62000, 69000),
  ),
  sheet(
    {
      id: "sheet-sky",
      name: "하늘 매트리스 시트",
      label: "sky",
      color: "하늘",
      fabric: "워시드 코튼",
      description:
        "자연스러운 주름이 있는 하늘색 시트입니다. 버터색 이불 커버와 잘 어울립니다.",
    },
    sheetSizes(56000, 60000, 69000, 76000),
  ),
  sheet(
    {
      id: "sheet-butter",
      name: "버터 매트리스 시트",
      label: "butter",
      color: "버터",
      fabric: "워시드 코튼",
      soldOut: [SHEET.super],
      description:
        "흰 이불 커버와 함께 쓰면 가장자리로 옅은 노란색이 보입니다.",
    },
    sheetSizes(56000, 60000, 69000, 76000),
  ),
  sheet(
    {
      id: "sheet-pink",
      name: "분홍 매트리스 시트",
      label: "pink",
      color: "분홍",
      fabric: "새틴",
      soldOut: [SHEET.single],
      description:
        "매끄러운 연분홍 새틴 시트입니다. 토마토 줄 이불 커버와 색조가 비슷합니다.",
    },
    sheetSizes(64000, 69000, 79000, 87000),
  ),
  {
    id: "blanket-tomato",
    name: "토마토 와플 담요",
    label: "tomato waffle",
    category: "blanket",
    ...options("크기", { "130 × 180cm": 68000, "180 × 220cm": 98000 }),
    color: "토마토",
    cloth: CLOTH["토마토"],
    fabric: "와플",
    description:
      "사각 무늬가 도톰한 와플 담요입니다. 발치에 걸치거나 몸을 덮을 수 있는 두 가지 크기가 있습니다.",
    images: ["blanket-tomato.webp", "blanket-chair.webp"],
    care: wash(),
    scenes: [line, fold],
  },
  {
    id: "blanket-sky",
    name: "하늘 와플 담요",
    label: "sky waffle",
    category: "blanket",
    ...options("크기", { "130 × 180cm": 68000, "180 × 220cm": 98000 }),
    color: "하늘",
    cloth: CLOTH["하늘"],
    fabric: "와플",
    description:
      "여름에는 한 장만 덮고 겨울에는 이불 위에 덧덮기 좋은 하늘색 와플 담요입니다.",
    images: ["blanket-sky.webp", "blanket-chair.webp"],
    care: wash(),
    scenes: [line, fold],
  },
  {
    id: "filling-duvet",
    name: "사계절 이불솜",
    label: "duvet inner",
    category: "filling",
    ...duvetSizes(69000, 74000, 89000, 99000),
    description:
      "네 모서리에 고리가 있어 커버 안쪽 끈으로 이불솜을 고정할 수 있습니다.",
    images: ["filling-duvet.webp"],
    care: wash(),
    scenes: [button, washing],
  },
  {
    id: "filling-pillow",
    name: "베개솜",
    label: "pillow inner",
    category: "filling",
    ...pillowSizes(18000, 23000),
    description:
      "보통 높이의 베개솜으로, 눌렀다 놓으면 천천히 원래 모양으로 돌아옵니다.",
    images: ["filling-pillow.webp"],
    care: wash(),
    scenes: [flap, washing],
  },
];

/** 이불, 베개, 시트, 담요에 쓴 천을 색마다 한 번씩. 상품을 바꾸면 견본도 따라 바뀐다. */
const pieces = [
  ...new Map(
    items
      .filter((item) => item.cloth && item.fabric)
      .map(({ color, cloth, stripe, fabric }) => {
        const value = `${color}${stripe ? " 줄" : ""} ${fabric}`;
        return [value, { value, color: cloth, stripe, fabric }] as const;
      }),
  ).values(),
];
items.push({
  id: swatchProduct,
  name: "원단 견본",
  label: "swatch",
  category: "",
  price: 1000,
  options: [{ name: "원단", values: pieces.map(({ value }) => value) }],
  swatches: pieces,
  description:
    "10 × 10cm 크기의 원단으로 침실 조명 아래에서 색과 촉감을 비교할 수 있습니다.",
  images: ["swatch.webp"],
  facts: [["크기", "10 × 10cm"]],
});

/** 첫 화면 배너. 같은 침대의 아침 세 장면이고, 장면마다 PC 용 16:9 와 휴대폰용 4:5 를 따로 둔다. */
export const banners: {
  image: string;
  mobileImage?: string;
  alt: string;
  title?: string;
  text?: string;
  color?: string;
  /** 침대에 놓인 이불, 베개, 시트. 누르면 이 한 벌로 섞기가 열린다. */
  set?: [duvet: string, pillow: string, sheet: string];
  items: string[];
}[] = [
  {
    image: "banner-0640.webp",
    mobileImage: "banner-0640-m.webp",
    alt: "낮은 아침 햇빛이 드는 흰 방, 토마토색 줄무늬 이불이 반쯤 젖혀진 침대에 하늘색 베개 두 개",
    title: "6:40",
    text: "토마토 줄 · 하늘 · 흰색",
    color: "#eeeeec",
    set: ["duvet-tomato-stripe", "pillow-sky", "sheet-white"],
    items: [
      "duvet-tomato-stripe",
      "pillow-sky",
      "sheet-white",
      "blanket-tomato",
      "duvet-sky",
    ],
  },
  {
    image: "banner-0810.webp",
    mobileImage: "banner-0810-m.webp",
    alt: "고른 아침빛이 도는 흰 방, 파란 줄무늬 이불이 옆으로 밀린 침대에 분홍 베개 두 개",
    title: "8:10",
    text: "파랑 줄 · 분홍 · 흰색",
    color: "#eef1f3",
    set: ["duvet-blue-stripe", "pillow-pink", "sheet-white"],
    items: [
      "duvet-blue-stripe",
      "pillow-pink",
      "sheet-pink",
      "pillow-ink",
      "duvet-white",
    ],
  },
  {
    image: "banner-1130.webp",
    mobileImage: "banner-1130-m.webp",
    alt: "한낮의 밝은 흰 방, 버터색 이불을 걷어 낸 침대에 토마토색 베개 두 개와 하늘색 시트",
    title: "11:30",
    text: "버터 · 토마토 · 하늘",
    color: "#f7f7f5",
    set: ["duvet-butter", "pillow-tomato", "sheet-sky"],
    items: [
      "duvet-butter",
      "pillow-tomato",
      "sheet-sky",
      "blanket-sky",
      "pillow-butter",
    ],
  },
];

export const sections: { title: string; image?: string; items: string[] }[] = [
  {
    title: "이불 커버",
    items: [
      "duvet-tomato-stripe",
      "duvet-sky",
      "duvet-blue-stripe",
      "duvet-butter",
      "duvet-white",
      "duvet-tomato",
    ],
  },
  {
    title: "베개 커버는 다른 색으로",
    items: [
      "pillow-tomato",
      "pillow-sky",
      "pillow-butter",
      "pillow-ink",
      "pillow-pink",
      "pillow-white",
    ],
  },
  {
    title: "매트리스 시트",
    image: "section-sheet.webp",
    items: ["sheet-sky", "sheet-butter", "sheet-pink", "sheet-white"],
  },
  {
    title: "이불솜 · 베개솜 · 담요",
    items: ["filling-duvet", "filling-pillow", "blanket-tomato", "blanket-sky"],
  },
];

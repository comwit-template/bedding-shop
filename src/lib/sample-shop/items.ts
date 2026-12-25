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
  { id: "duvet", name: "이불" },
  { id: "pillow", name: "베개" },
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
    text: "촘촘한 평직. 바스락거리고 서늘해요.",
  },
  {
    name: "워시드 코튼",
    image: "fabric-washed.webp",
    text: "한 번 빨아 나온 면. 처음부터 구김이 있어요.",
  },
  {
    name: "리넨",
    image: "fabric-linen.webp",
    text: "굵기가 고르지 않은 마직. 빨수록 부드러워요.",
  },
  {
    name: "새틴",
    image: "fabric-satin.webp",
    text: "면을 수자직으로 짜 매끄럽고 은은하게 빛나요.",
  },
  {
    name: "와플",
    image: "fabric-waffle.webp",
    text: "네모난 결이 도톰하게 올라온 담요 천이에요.",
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

/** 판매자만 아는 정보. 견본에는 지어 적지 않는다. */
const TO_FILL = "라벨에 적힌 그대로 채울 자리예요";
export const labelFacts: [name: string, value: string][] = [
  ["섬유 혼용률", TO_FILL],
  ["치수", "실제로 잰 치수로 채울 자리예요"],
  ["세탁법", TO_FILL],
  ["제조국", TO_FILL],
  ["제조·판매업자", TO_FILL],
];

export const detailNotice = "사진은 AI로 만들었고 가격, 치수, 재고는 예시예요.";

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

const wash = [
  "라벨에 적힌 세탁법을 먼저 따라요.",
  "짙은 색은 처음 두세 번 따로 빨아요.",
  "단추를 잠그고 뒤집어 세탁망에 넣어요.",
  "속까지 마른 다음에 개요. 덜 마른 채로 개면 냄새가 나요.",
];
const line = {
  image: "care-line.webp",
  title: "바람이 드는 곳에 널어요",
  text: "젖었을 때 네 귀를 잡고 한 번 털면 구김이 덜해요.",
};
const fold = {
  image: "care-fold.webp",
  title: "헐겁게 개어 둬요",
  text: "비닐 대신 천 주머니에 넣고, 가끔 꺼내 바람을 쐬어요.",
};
const washing = {
  image: "care-wash.webp",
  title: "세탁조는 반만 채워요",
  text: "이불이 물속에서 돌 자리가 있어야 고르게 빨려요.",
};
const button = {
  image: "detail-button.webp",
  title: "발치에 단추 다섯 개",
  text: "안쪽 네 귀의 끈에 솜을 묶고, 아래를 단추로 잠가요.",
};
const flap = {
  image: "detail-flap.webp",
  title: "안으로 접어 넣는 입구",
  text: "단추나 지퍼 없이 덮개 안쪽으로 베개를 밀어 넣어요.",
};
const corner = {
  image: "detail-corner.webp",
  title: "네 귀퉁이를 잡는 고무줄",
  text: "매트리스 밑까지 감싸요. 두께 35cm까지 들어가요.",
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
  care: wash,
  facts: labelFacts,
  ...rest,
  ...item,
});
const duvet = (item: Cover, prices: ReturnType<typeof duvetSizes>) =>
  cover(item, { category: "duvet", ...prices, scenes: [button, line] });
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
        "흰 바탕에 토마토색 실로 가는 줄을 짜 넣었어요. 앞뒤가 같은 무늬라 뒤집어 덮어도 돼요.",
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
        "맑은 날 아침 같은 옅은 하늘색이에요. 한 번 빨아 나와 처음 덮는 날부터 헐렁하고 편해요.",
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
        "줄이 셔츠처럼 가늘어 멀리서는 옅은 파랑으로 보여요. 빨간 베개와 특히 잘 어울려요.",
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
        "바스락거리는 흰 이불이에요. 베개와 시트에 색을 쓰고 싶을 때 가운데를 비워 줘요.",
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
        "잘 녹은 버터 색이에요. 하늘색 시트 위에 올리면 방이 한결 밝아 보여요.",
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
        "굵은 리넨에 토마토색을 깊게 물들였어요. 이불 하나로 방의 색이 정해져요.",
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
        "줄무늬 이불 옆에 놓기 좋은 옅은 하늘색이에요. 구김이 자연스러워 다리지 않아도 돼요.",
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
        "흰 이불에 하나만 놓아도 눈에 띄는 색이에요. 빨수록 색이 조금씩 부드러워져요.",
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
        "뺨에 닿는 면이 서늘하고 바스락거려요. 어느 이불과도 맞아요.",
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
        "파랑 줄 이불과 짝이 좋은 옅은 노랑이에요. 두 개를 나란히 놓으면 더 밝아요.",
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
        "토마토색에 흰색을 많이 섞은 분홍이에요. 면을 수자직으로 짜서 매끄러워요.",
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
        "검정보다 부드러운 짙은 남색이에요. 옅은 색 사이에 하나만 섞어 보세요.",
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
        "가장 먼저 깔아 두는 흰 시트예요. 고무줄이 빙 둘러 있어 뒤척여도 벗겨지지 않아요.",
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
        "이불을 젖혔을 때 드러나는 하늘색이에요. 버터색 이불 밑에 깔아 보세요.",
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
      description: "흰 이불 밑에 깔면 가장자리로 노란 빛이 새어 나와요.",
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
        "매끄러운 새틴 시트예요. 토마토 줄 이불과 같은 계열이라 섞기 쉬워요.",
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
      "발치에 걸쳐 두었다가 새벽에 끌어 올리는 담요예요. 결이 도톰해 가볍게 덮여요.",
    images: ["blanket-tomato.webp", "blanket-chair.webp"],
    care: wash,
    scenes: [line, fold],
    facts: labelFacts,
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
      "여름에는 이불 대신, 겨울에는 이불 위에 한 장 더 덮는 담요예요.",
    images: ["blanket-sky.webp", "blanket-chair.webp"],
    care: wash,
    scenes: [line, fold],
    facts: labelFacts,
  },
  {
    id: "filling-duvet",
    name: "사계절 이불솜",
    label: "duvet inner",
    category: "filling",
    ...duvetSizes(69000, 74000, 89000, 99000),
    description:
      "커버 안쪽 끈에 묶는 이불솜이에요. 네 귀에 고리가 있어 한쪽으로 쏠리지 않아요.",
    images: ["filling-duvet.webp"],
    care: wash,
    scenes: [button, washing],
    facts: labelFacts,
  },
  {
    id: "filling-pillow",
    name: "베개솜",
    label: "pillow inner",
    category: "filling",
    ...pillowSizes(18000, 23000),
    description: "눌러도 천천히 돌아오는 보통 높이의 베개솜이에요.",
    images: ["filling-pillow.webp"],
    care: wash,
    scenes: [flap, washing],
    facts: labelFacts,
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
    "손바닥만 한 천 조각이에요. 방 안의 빛에서 색을 보고 만져 본 다음 고르세요.",
  images: ["swatch.webp"],
  facts: [["크기", "10 × 10cm"], ...labelFacts.slice(0, 1)],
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
    text: "토마토 줄 이불, 하늘 베개",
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
    text: "파랑 줄 이불, 분홍 베개",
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
    text: "버터 이불, 토마토 베개, 하늘 시트",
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
    title: "이불부터",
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
    title: "베개는 다른 색으로",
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
    title: "젖히면 보이는 시트",
    image: "section-sheet.webp",
    items: ["sheet-sky", "sheet-butter", "sheet-pink", "sheet-white"],
  },
  {
    title: "속에 넣고, 위에 걸치고",
    items: ["filling-duvet", "filling-pillow", "blanket-tomato", "blanket-sky"],
  },
];

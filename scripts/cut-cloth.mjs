// 색을 구분해 물들인 사진 한 장을 천마다 나누고, 어떤 색이든 다시 입힌다.
//   pnpm bed:cut <민무늬 이불 사진> [줄무늬 이불 사진]   public/bed/ 의 층 여섯 장을 새로 만든다(한 벌 섞기의 침대).
//   pnpm cloth:dye <사진> <저장할 곳.webp> <천 색> [줄 색] [줄무늬 사진]   초록 천을 그 색으로 물들인 상품 사진을 만든다.
//
// 사진의 색: 이불은 초록(#1fa64a) 바탕에 노란(#ffd400) 가는 줄, 베개는 파랑(#1f4fd8), 시트는 자홍(#e0219a), 나머지는 흰색과 회색.
// 줄이 있는 천은 같은 자리에서 민무늬와 줄무늬로 두 장을 준비한다. 주름과 경계는 민무늬에서, 줄의 자리는 줄무늬에서 읽어
// 민무늬로 바꿔도 줄 자국이 남지 않는다. 줄무늬 한 장만 줘도 되지만 그때는 옅은 자국이 남을 수 있다.
// 상품 사진은 초록 천에 줄이 있으면 노란 줄만 쓴다. 사진에 다른 진한 색이 있으면 안 된다.
import { mkdirSync } from "node:fs";
import sharp from "sharp";

export const BED_SIZE = [1600, 1280];
const HUES = { sheet: 322, pillow: 223, duvet: 138 };
const STRIPE = 52;

const clamp = (value, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));
const ramp = (value, from, to) => clamp((value - from) / (to - from));
const apart = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const parse = (hex) =>
  [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));

/** 한 채널을 반지름 r 의 상자로 두 번 흐린다. 큰 사진에서도 빠르다. */
function blur(source, width, height, r) {
  let from = source;
  for (let round = 0; round < 2; round++) {
    const across = new Float32Array(from.length);
    for (let y = 0; y < height; y++) {
      let sum = 0;
      const row = y * width;
      for (let x = -r; x <= r; x++) sum += from[row + clamp(x, 0, width - 1)];
      for (let x = 0; x < width; x++) {
        across[row + x] = sum / (2 * r + 1);
        sum +=
          from[row + Math.min(width - 1, x + r + 1)] -
          from[row + Math.max(0, x - r)];
      }
    }
    const down = new Float32Array(from.length);
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let y = -r; y <= r; y++)
        sum += across[clamp(y, 0, height - 1) * width + x];
      for (let y = 0; y < height; y++) {
        down[y * width + x] = sum / (2 * r + 1);
        sum +=
          across[Math.min(height - 1, y + r + 1) * width + x] -
          across[Math.max(0, y - r) * width + x];
      }
    }
    from = down;
  }
  return from;
}

/**
 * 사진을 천의 층으로 나눈다.
 *   masks   천마다 덮는 자리(0~1). 아래에 놓인 천은 위에 놓인 천 밑까지 조금 넓혀 이음새가 비지 않는다.
 *   stripe  이불 줄의 자리.
 *   shade   주름과 그늘. 0.5 면 고른 색 그대로이고, 작으면 어둡고 크면 밝다(화면의 hard-light 와 같다).
 *   base    색을 뺀 방과 그늘.
 * striped 는 같은 자리에서 줄만 더한 사진이다. 주면 줄의 자리만 거기서 읽는다.
 */
export async function splitCloth(photo, size, parts, striped) {
  const split = await readCloth(photo, size, parts);
  if (!striped) return split;
  const duvet = split.masks[parts.indexOf("duvet")];
  const { stripe } = await readCloth(striped, size, parts);
  return { ...split, stripe: stripe.map((value, i) => value * duvet[i]) };
}

async function readCloth(photo, [width, height], parts) {
  const { data } = await sharp(photo)
    .resize(width, height, { fit: "cover" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const count = width * height;
  const hue = new Float32Array(count);
  const strength = new Float32Array(count);
  const luma = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
    const max = Math.max(r, g, b);
    const range = max - Math.min(r, g, b);
    if (range)
      hue[i] =
        (max === r
          ? ((g - b) / range + 6) % 6
          : max === g
            ? (b - r) / range + 2
            : (r - g) / range + 4) * 60;
    // 어두운 그늘은 작은 차이도 진한 색으로 보인다. 아주 어두운 곳은 덜 믿는다.
    strength[i] = range / Math.max(max, 48);
    luma[i] = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
  }

  // 1. 색이 또렷한 곳부터 어느 천인지 정한다. 0 은 아직 모름, -1 은 천이 아닌 곳.
  const label = new Int8Array(count);
  for (let i = 0; i < count; i++) {
    if (strength[i] < 0.3) continue;
    let best = 0;
    let near = 40;
    parts.forEach((part, index) => {
      const gap =
        part === "duvet" && hue[i] > STRIPE - 18 && hue[i] < HUES.duvet
          ? 0
          : apart(hue[i], HUES[part]);
      if (gap < near) {
        near = gap;
        best = index + 1;
      }
    });
    label[i] = best;
  }
  // 2. 가장자리에서 이어지는 색 없는 곳은 방이다. 안쪽에 남은 구멍은 하얗게 뜬 주름이나 깊은 그늘이다.
  const queue = [];
  const room = (i) => {
    if (label[i] || strength[i] >= 0.2) return;
    label[i] = -1;
    queue.push(i);
  };
  const around = (i, visit) => {
    const x = i % width;
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (i >= width) visit(i - width);
    if (i < count - width) visit(i + width);
  };
  for (let x = 0; x < width; x++) {
    room(x);
    room(count - width + x);
  }
  for (let y = 0; y < height; y++) {
    room(y * width);
    room(y * width + width - 1);
  }
  while (queue.length) around(queue.pop(), room);
  // 3. 남은 곳은 가장 가까운 이웃을 따른다.
  let edge = [];
  for (let i = 0; i < count; i++) if (label[i]) edge.push(i);
  while (edge.length) {
    const next = [];
    for (const i of edge)
      around(i, (j) => {
        if (label[j]) return;
        label[j] = label[i];
        next.push(j);
      });
    edge = next;
  }

  // 천마다 가운데 밝기를 재서 그 밝기를 고른 색 그대로로 삼는다.
  const isStripe = new Float32Array(count);
  const duvet = parts.indexOf("duvet") + 1;
  for (let i = 0; i < count; i++)
    if (duvet && label[i] === duvet && strength[i] > 0.2)
      isStripe[i] = 1 - ramp(hue[i], STRIPE + 18, STRIPE + 52);
  const middles = parts.map((part, index) => {
    const seen = [];
    for (let i = 0; i < count; i += 3)
      if (label[i] === index + 1 && isStripe[i] < 0.1) seen.push(luma[i]);
    if (seen.length < count * 0.004)
      throw new Error(
        `${part} 의 색을 찾지 못했습니다. 사진의 천 색을 확인하세요.`,
      );
    seen.sort((a, b) => a - b);
    return seen[Math.floor(seen.length * 0.74)];
  });

  // 줄이 있던 자리의 그늘은 양옆 바탕에서 가져온다. 민무늬로 바꿔도 줄 자국이 남지 않는다.
  const r = Math.max(2, Math.round(width / 260));
  const weight = new Float32Array(count);
  const value = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    if (label[i] < 1) continue;
    weight[i] = (1 - isStripe[i]) ** 6 + 1e-4;
    value[i] = (luma[i] / middles[label[i] - 1]) * weight[i];
  }
  const nearValue = blur(value, width, height, r);
  const nearWeight = blur(weight, width, height, r);
  const shade = new Float32Array(count).fill(0.5);
  const base = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    base[i] = luma[i];
    if (label[i] < 1) continue;
    const own = luma[i] / middles[label[i] - 1];
    const beside = nearValue[i] / nearWeight[i];
    const mix = ramp(isStripe[i], 0.02, 0.25);
    const ratio = own * (1 - mix) + beside * mix;
    shade[i] =
      ratio < 1
        ? 0.5 * clamp(ratio, 0.16, 1)
        : 0.5 + 0.3 * clamp((ratio - 1) / 0.8);
    base[i] = clamp(0.93 * Math.min(1.05, ratio));
  }

  const masks = parts.map((_, index) => {
    const own = new Float32Array(count);
    for (let i = 0; i < count; i++) own[i] = label[i] === index + 1 ? 1 : 0;
    const soft = blur(own, width, height, 1);
    // 위에 놓인 천과 닿는 쪽만 몇 픽셀 넓힌다. 방과 닿는 가장자리는 그대로 둔다.
    const wide = blur(own, width, height, 4);
    for (let i = 0; i < count; i++)
      if (label[i] > index + 1 && wide[i] > 0.02) soft[i] = 1;
    return soft;
  });
  const cover = new Float32Array(count);
  for (let i = 0; i < count; i++) cover[i] = label[i] > 0 ? 1 : 0;
  return {
    width,
    height,
    parts,
    masks,
    stripe: duvet ? blur(isStripe, width, height, 1) : null,
    shade,
    cover: blur(cover, width, height, 1),
    base,
  };
}

const gray = (values, width, height) => {
  const pixels = Buffer.alloc(values.length * 3);
  values.forEach((value, i) =>
    pixels.fill(Math.round(clamp(value) * 255), i * 3, i * 3 + 3),
  );
  return sharp(pixels, { raw: { width, height, channels: 3 } });
};
const layer = (alpha, values, width, height) => {
  const pixels = Buffer.alloc(alpha.length * 4);
  alpha.forEach((value, i) => {
    if (values)
      pixels.fill(Math.round(clamp(values[i]) * 255), i * 4, i * 4 + 3);
    pixels[i * 4 + 3] = Math.round(clamp(value) * 255);
  });
  return sharp(pixels, { raw: { width, height, channels: 4 } });
};

/** 화면이 겹치는 것과 같은 차례로 색을 입혀 사진 한 장으로 굽는다. colors: { duvet: { cloth, stripe }, ... } */
export function dye(split, colors) {
  const { width, height, parts, masks, stripe, shade, cover, base } = split;
  const pixels = Buffer.alloc(width * height * 3);
  const layers = parts.flatMap((part, index) => {
    const color = colors[part];
    if (!color) return [];
    return [
      { color: parse(color.cloth), mask: masks[index] },
      ...(part === "duvet" && color.stripe
        ? [{ color: parse(color.stripe), mask: stripe }]
        : []),
    ];
  });
  for (let i = 0; i < width * height; i++)
    for (let c = 0; c < 3; c++) {
      const under = base[i] * 255;
      let flat = under;
      for (const { color, mask } of layers)
        flat += (color[c] - flat) * clamp(mask[i]);
      const lit =
        shade[i] < 0.5
          ? 2 * shade[i] * flat
          : 255 - 2 * (1 - shade[i]) * (255 - flat);
      pixels[i * 3 + c] = Math.round(
        clamp(flat + (lit - flat) * cover[i], 0, 255),
      );
    }
  return sharp(pixels, { raw: { width, height, channels: 3 } });
}

/** 한 벌 섞기가 쓰는 층 여섯 장. 이름은 `src/services/app/_components/bed-picture.tsx` 와 같다. */
export async function cutBed(
  photo,
  striped,
  folder = "public/bed",
  size = BED_SIZE,
) {
  mkdirSync(folder, { recursive: true });
  const split = await splitCloth(
    photo,
    size,
    ["sheet", "pillow", "duvet"],
    striped,
  );
  const { width, height, parts, masks } = split;
  const lossless = { quality: 80, alphaQuality: 90 };
  await gray(split.base, width, height)
    .webp({ quality: 86 })
    .toFile(`${folder}/room.webp`);
  for (const [index, part] of parts.entries())
    await layer(masks[index], null, width, height)
      .webp(lossless)
      .toFile(`${folder}/${part}.webp`);
  await layer(split.stripe, null, width, height)
    .webp(lossless)
    .toFile(`${folder}/stripe.webp`);
  await layer(split.cover, split.shade, width, height)
    .webp({ quality: 88, alphaQuality: 90 })
    .toFile(`${folder}/shade.webp`);
  return split;
}

/** 상품 사진 한 장. 목록에서 쓰는 작은 사진(`-s.webp`)도 함께 만든다. */
export async function savePicture(image, file) {
  const png = await image.png().toBuffer();
  await sharp(png).webp({ quality: 86 }).toFile(file);
  await sharp(png)
    .resize({ width: 480 })
    .webp({ quality: 82 })
    .toFile(file.replace(/\.webp$/, "-s.webp"));
}

if (process.argv[1]?.endsWith("cut-cloth.mjs")) {
  const [command, photo, out, cloth, stripe, striped] = process.argv.slice(2);
  if (command === "bed" && photo) {
    await cutBed(photo, out);
    console.log("public/bed 의 침대를 바꿨습니다. /mix 에서 확인하세요.");
  } else if (command === "dye" && photo && out && cloth) {
    const split = await splitCloth(photo, [1000, 1250], ["duvet"], striped);
    await savePicture(dye(split, { duvet: { cloth, stripe } }), out);
    console.log(`${out} 를 만들었습니다.`);
  } else
    throw new Error(
      "사용법: pnpm bed:cut <민무늬 이불 사진> [줄무늬 이불 사진]  또는  pnpm cloth:dye <사진> <저장할 곳.webp> <#천색> [#줄색] [줄무늬 사진]",
    );
}

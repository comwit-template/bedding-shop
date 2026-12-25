/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { partProducts, resolveMix } from "@/lib/mix";
import { sampleData } from "@/lib/sample-shop";
import { storefrontText as text } from "@/lib/ui-text";
import Mix from "@/services/app/page/mix";
import { sampleStore } from "../fixtures";

const { mix } = sampleData.home;
const pick = resolveMix(mix, sampleData.products, {});
const pillows = partProducts(mix, sampleData.products, "pillow");
const meta = {
  title: "쇼핑몰/한 벌 섞기",
  parameters: {
    nextjs: { navigation: { pathname: "/mix", query: pick } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <TopLevelLayout>
      <Mix />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = {
  name: "견본 상점",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = within(
      await canvas.findByRole("group", { name: `${text.parts.pillow} 색` }),
    );
    // 고른 크기로 살 수 있는 색만 누를 수 있고, 지금 놓인 색 하나만 눌려 있다.
    await expect(group.getAllByRole("button")).toHaveLength(pillows.length);
    await expect(
      group
        .getAllByRole("button")
        .filter((button) => button.getAttribute("aria-pressed") === "true"),
    ).toHaveLength(1);
  },
};
export const LeaveOut: Story = {
  name: "베개는 빼고 담기",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: `${text.parts.pillow} 빼기` }),
    );
    await expect(
      canvas.getByRole("button", { name: "2가지 담기" }),
    ).toBeEnabled();
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};

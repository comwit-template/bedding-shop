/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { sampleData } from "@/lib/sample-shop";
import Swatches from "@/services/app/page/swatches";
import { sampleStore } from "../fixtures";

const swatch = sampleData.products.find(
  ({ id }) => id === sampleData.home.swatchProductId,
);
const meta = {
  title: "쇼핑몰/원단 견본",
  parameters: {
    nextjs: { navigation: { pathname: "/swatches" } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <TopLevelLayout>
      <Swatches />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = {
  name: "견본 고르기",
  play: async ({ canvasElement }) => {
    if (!swatch) return;
    const canvas = within(canvasElement);
    const add = await canvas.findByRole("button", { name: "견본 담기" });
    await expect(add).toBeDisabled();
    await userEvent.click(
      canvas.getByRole("button", { name: swatch.skus[0].optionLabel }),
    );
    await expect(add).toBeEnabled();
  },
};
export const Empty: Story = {
  name: "견본 상품 없음",
  parameters: { apiMock: { mode: "empty" } },
};

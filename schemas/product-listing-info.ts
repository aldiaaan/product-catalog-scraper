import { z } from "zod";
import { registry } from "@langchain/langgraph/zod";

export const ProductListingInfoSchema = z.object({
  selectors: z.object({
    productLink: z
      .string()
      .min(1, { message: "productLinkSelector selector is required." })
      .describe("The selector for the product link"),
    nextPage: z
      .string()
      .min(1, { message: "nextPageSelector is required." })
      .describe("The selector for the next page button"),
  }).register(registry, {
    reducer: {
      fn: (acc, curr) => ({ ...acc, ...curr }),
    }
  }),
  notes: z.object({
    hasNextPage: z
      .boolean()
      .default(false)
      .describe("Whether the next page button is present or not"),
    antiScrapingDetected: z
      .boolean()
      .default(false)
      .describe(
        "Whether any anti-scraping measures are detected (e.g., CAPTCHA, Cloudflare) or not. return false if no anti-scraping measures are detected."
      ),
    paginationDetails: z
      .enum(["pagination", "infinite-scroll"])
      .default("pagination")
      .describe(
        "Note if the next page button is disabled on the last page or if it's an infinite scroll."
      ),
  }).register(registry, {
    reducer: {
      fn: (acc, curr) => ({ ...acc, ...curr }),
    }
  }),
});

export type ProductListingInfo = z.infer<typeof ProductListingInfoSchema>;

import z from "zod";
import { ProductListingInfoSchema } from "./product-listing-info";
import { registry } from "@langchain/langgraph/zod";

export const WorkflowStateSchema = z.object({
  perPageTake: z.number().describe("The number of products to take per page").default(9999999),
  concurrency: z.number().describe("The number of concurrent requests to make").default(5),
  html: z.string().describe("The HTML of the page to be scraped"),
  browser: z.any().describe("The browser instance"),
  hasNextPage: z.boolean().describe("Whether the next page button is present or not").default(false),
  evaluators: z.object({
    productInfo: z.string().optional().describe("The puppeteer page.evaluate() function for the product info"),
  }).register(registry, {
    reducer: {
      fn: (acc, curr) => ({ ...acc, ...curr }),
    }
  }),
  productListingInfo: ProductListingInfoSchema.register(registry, {
    reducer: {
      fn: (acc, curr) => ({ ...acc, ...curr }),
    }
  }),
  currentHost: z.string().describe("The current host of the page"),
  products: z
    .array(
      z.object({
        title: z.string().describe("The title of the product"),
        price: z.number().describe("The price of the product"),
        description: z.string().describe("The description of the product"),
        link: z.string().describe("The link of the product"),
      })
    )
    .default([])
    .describe("The products found on the page")
    .register(registry, {
      reducer: {
        fn: (acc, curr) => [...acc, ...curr],
      },
      default: () => ([]),
    }),
});

export type WorkflowState = z.infer<typeof WorkflowStateSchema>;

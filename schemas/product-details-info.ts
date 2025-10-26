import z from "zod";

export const ProductDetailsInfoSchema = z.object({
  evaluator: z.string().describe("The puppeteer page.evaluate() function for the product info")
});

export type ProductDetailsInfo = z.infer<typeof ProductDetailsInfoSchema>;

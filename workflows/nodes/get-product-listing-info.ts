import type { WorkflowState } from "../../schemas/workflow-state";
import { getLLM } from "../../utils";
import { ProductListingInfoSchema, type ProductListingInfo } from "../../schemas/product-listing-info";
import type { DeepPartial } from "../../types";
import { prompts } from "../../prompts";

export const getProductListingInfo = async (state: WorkflowState) => {
  const { html } = state;


  const prompt = await prompts.scrapeProductListInfo(html);

  let productListingInfo: DeepPartial<ProductListingInfo> = state.productListingInfo;

  const hasScrapedProductListingInfo = Boolean(productListingInfo)

  if (!hasScrapedProductListingInfo) {
    const llm = getLLM();
    
    productListingInfo = await llm
      .withStructuredOutput(ProductListingInfoSchema)
      .invoke(prompt);
  }

  return hasScrapedProductListingInfo ? undefined : {
    productListingInfo
  }
};

export const NodeNames = {
  GET_HTML_NODE: "getHTMLNode",
  GET_PRODUCT_LISTING_INFO: "getProductListingInfo",
  SCRAPE_PRODUCTS_NODE: "scrapeProductsNode",
  NEXT_PAGE_NODE: "nextPageNode",
} as const;

export type AvailableNodeNames = (typeof NodeNames)[keyof typeof NodeNames];
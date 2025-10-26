import {
  StateGraph,
  START,
  END,
  MemorySaver,
} from "@langchain/langgraph";
import { WorkflowStateSchema } from "../schemas/workflow-state";
import { getHTMLNode } from "./nodes/get-html-node";
import { getProductListingInfo } from "./nodes/get-product-listing-info";
import { scrapeProductsNode } from "./nodes/scrape-products-node";
import { nextPageNode } from "./nodes/next-page-node";
import { NodeNames } from "./constants";

const _workflow = new StateGraph(WorkflowStateSchema)
  // Node for getting the HTML of the page
  .addNode(NodeNames.GET_HTML_NODE, getHTMLNode)
  // Node for getting the product listing info
  .addNode(NodeNames.GET_PRODUCT_LISTING_INFO, getProductListingInfo)
  // Node for scraping the products by visiting each product page
  .addNode(NodeNames.SCRAPE_PRODUCTS_NODE, scrapeProductsNode)
  // Node for going to the next page
  .addNode(NodeNames.NEXT_PAGE_NODE, nextPageNode, {
    ends: [END, NodeNames.GET_HTML_NODE],
  })
  .addEdge(START, NodeNames.GET_HTML_NODE)
  .addEdge(NodeNames.GET_HTML_NODE, NodeNames.GET_PRODUCT_LISTING_INFO)
  .addEdge(NodeNames.GET_PRODUCT_LISTING_INFO, NodeNames.SCRAPE_PRODUCTS_NODE)
  .addEdge(NodeNames.SCRAPE_PRODUCTS_NODE, NodeNames.NEXT_PAGE_NODE)


const memory = new MemorySaver();

export const workflow = _workflow.compile({
  checkpointer: memory,
});

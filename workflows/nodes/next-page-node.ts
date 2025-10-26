import type { Browser } from "puppeteer";
import type { WorkflowState } from "../../schemas/workflow-state";
import { Command, END } from "@langchain/langgraph";
import { NodeNames } from "../constants";

export async function nextPageNode(state: WorkflowState) {

  const { browser, productListingInfo } = state;

  const { nextPage } = productListingInfo.selectors;

  const pages = await (browser as Browser).pages();
  const mainPage = pages[0];

  try {

    const [response] = await Promise.all([
      mainPage?.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      mainPage?.click(nextPage),
    ]);
    return new Command({
      goto: NodeNames.GET_HTML_NODE,
      update: {
        hasNextPage: true,
      },
    });
  } catch (error) {
    // it means the next page button is not clickable and we should end here
    return new Command({
      goto: END,
      update: {
        hasNextPage: false,
      },
    });
  }
}
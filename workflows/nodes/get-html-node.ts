import type { WorkflowState } from "../../schemas/workflow-state";
import type { Browser } from "puppeteer";
import { waitUntilLoaded } from "../../utils/dom/wait-until-loaded";
import { saveHTMLToFile } from "../../utils/file";
import { pruneHTML } from "../../utils/dom/prune";

export async function getHTMLNode(state: WorkflowState) {
  const { browser } = state;

  const pages = await (browser as Browser).pages();

  const currentPage = pages[pages.length - 1];

  if (!currentPage) {
    throw new Error("No page found");
  }

  await waitUntilLoaded(currentPage);

  const content = await currentPage?.content();

  if (!content) {
    throw new Error("No content found");
  }

  const prunedResult = pruneHTML(content);

  await Promise.all([
    saveHTMLToFile(content, "original"),
    saveHTMLToFile(prunedResult.result, "pruned"),
  ]);

  return {
    html: prunedResult.result
  }
}

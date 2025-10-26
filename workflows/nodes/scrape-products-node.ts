import type { Browser } from "puppeteer";
import type { WorkflowState } from "../../schemas/workflow-state";
import PQueue from "p-queue";
import { getLLM } from "../../utils";
import { ProductDetailsInfoSchema, type ProductDetailsInfo } from "../../schemas/product-details-info";
import type { DeepPartial } from "../../types";
import { waitUntilLoaded } from "../../utils/dom/wait-until-loaded";
import { prompts } from "../../prompts";
import { pruneHTML } from "../../utils/dom/prune";
import { saveHTMLToFile } from "../../utils/file";
import { renderIframes } from "../../utils/dom/render-iframes";

export async function scrapeProductsNode(state: WorkflowState) {

  const { browser, productListingInfo, currentHost, evaluators, perPageTake, concurrency } = state;

  const queue = new PQueue({
    concurrency
  });

  const pages = await (browser as Browser).pages();

  const currentPage = pages[pages.length - 1];

  if (!currentPage) {
    throw new Error("No current page found");
  }

  const urls = await currentPage.evaluate((selector) => {
    const productLinks = document.querySelectorAll(selector);
    return Array.from(productLinks).map((link) => link.getAttribute("href"));
  }, productListingInfo.selectors.productLink).then(urls => urls.filter(url => url !== null));

  function getSafeUrl(url: string) {
    if (url.startsWith("http")) {
      return url;
    }

    if (url.startsWith("/")) {
      return `https://${currentHost}${url}`;
    }

    return `https://${currentHost}/${url}`;
  }

  let evalScript = evaluators.productInfo;

  if (!evalScript) {
    const newTab = await (browser as Browser).newPage()

    if (!urls[0]) { return }

    await newTab.goto(getSafeUrl(urls[0]), {
      waitUntil: "networkidle2",
    });

    await waitUntilLoaded(newTab);

    await renderIframes(newTab);

    const content = await newTab.content();

    const prunedContent = pruneHTML(content).result;

    const prompt = await prompts.scrapeProductDetailsInfo(prunedContent);

    const llm = getLLM();
    console.log("Creating evaluator function for product info");
    const llmResult = await llm.withStructuredOutput(ProductDetailsInfoSchema).invoke(prompt);

    evalScript = llmResult.evaluator;

    await newTab.close();
  }


  const result = await Promise.allSettled((urls || []).slice(0, perPageTake).map((url) => queue.add(async () => {
    if (url) {
      const newTab = await (browser as Browser).newPage();
      await newTab.goto(getSafeUrl(url), {
        waitUntil: "networkidle0",
      });

      await waitUntilLoaded(newTab);

      await renderIframes(newTab);

      const result = await newTab.evaluate(evalScript!) as { title: string, price: string, description: string, currency: string };

      const ret = {
        title: result.title || '-',
        price: result.price || -1,
        currency: result.currency || '-',
        description: result.description || '-',
        link: url || '-',
      }

      console.log("...............................")
      console.log(">>> got product");
      console.log(JSON.stringify(ret, null, 2));

      await newTab.close();

      return ret;

    } else {
      throw new Error("URL is required");
    }
  })));


  return {
    products: result.map(r => r.status === 'fulfilled' ? r.value : null).filter(Boolean),
    evaluators: {
      productInfo: evalScript,
    }
  }

}

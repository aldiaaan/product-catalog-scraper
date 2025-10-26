import type { Frame, Page } from "puppeteer";
import { waitUntilLoaded } from "./wait-until-loaded";

export async function renderIframes(page: Page) {
  const iframes = await page.$$("iframe");
  // console.log(`Rendering ${iframes.length} iframes`);
  for (const iframe of iframes) {
    const frame = await iframe.contentFrame();
    if (!frame) continue;
    const iframeContent = await frame.evaluate(() => {
      return document.body.innerHTML
    });
    await iframe.evaluate((a, iframeContent) => {
      a.innerHTML = iframeContent;
    }, iframeContent);
  }

  return await page.evaluate(() => new XMLSerializer().serializeToString(document));
}
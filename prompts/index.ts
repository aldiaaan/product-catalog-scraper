import { readFile } from "fs/promises";
import { join } from "path";
import Handlebars from "handlebars";

export const prompts = {
  scrapeProductListInfo: async (html: string) => {
    return Handlebars.compile(
      await readFile(join("prompts", "scrape-product-list-info.hbs"), "utf8")
    )({
      html,
    });
  },
  scrapeProductDetailsInfo: async (html: string) => {
    return Handlebars.compile(
      await readFile(join("prompts", "scrape-product-details-info.hbs"), "utf8")
    )({
      html,
    });
  }
}
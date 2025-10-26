
import fastify from "fastify";
import puppeteer from "puppeteer";
import { randomUUID } from "crypto";

import type { FastifyInstance } from "fastify";

import { workflow } from "./workflows";
import { waitUntilLoaded } from "./utils/dom/wait-until-loaded";

export class Server {

  private _server: FastifyInstance;
  constructor() {
    this._server = fastify({
      logger: true,
    });

    this._server.get("/api/health", async (req, res) => {
      return res.send({ status: "ok" });
    });

    this._server.get("/api/scrape", async (req, res) => {

      const { url, perPageTake = 9999999, concurrency = 5 } = req.query as { url?: string; perPageTake?: number; concurrency?: number };

      if (!url) {
        return res.status(400).send({ error: "url query parameter is required" });
      }

      const browser = await puppeteer.launch({
        headless: false,
        args: ['--disable-site-isolation-trials', '--disable-web-security', '--no-sandbox', '--disable-features=site-per-process']
      });

      try {

        const pages = await browser.pages();

        const page = pages[0]!;

        await page.setViewport({ width: 1080, height: 1024 });

        await page.goto(url, { waitUntil: 'domcontentloaded' });

        try {
          await page.waitForNavigation()
        } catch (error) {
        }

        await waitUntilLoaded(page);

        const result = await workflow.invoke(
          {
            browser,
            evaluators: {
              productInfo: undefined,
            },
            currentHost: new URL(url).host,
            perPageTake: parseInt(perPageTake?.toString() || "9999999"),
            concurrency: parseInt(concurrency?.toString() || "5"),
          },
          {
            configurable: {
              thread_id: randomUUID(),
            },
          }
        );

        return res.send({ status: "ok", result: result.products, totalProducts: result.products.length });

      } catch (error) {
        console.error(error);
        return res.status(500).send({ error: "Failed to scrape the page " + (error as Error).message });
      } finally {
        await browser.close();
      }

    });
  }

  public async start() {
    console.log("Starting server on port 3000");
    return this._server.listen({ port: 3000, host: "0.0.0.0" });
  }

  public async stop() {
    return this._server.close();
  }
}
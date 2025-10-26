import { JSDOM } from "jsdom";

export type PruneHTMLOptions = {
  removeHead?: boolean;
  removeScripts?: boolean;
  removeStyles?: boolean;
  removeStyleAttributes?: boolean;
  removeDataAttributes?: boolean;
  removeLinks?: boolean;
  removeSVG?: boolean;
  removeImages?: boolean;
  removeNoscript?: boolean;
};

export function pruneHTML(html: string, options?: PruneHTMLOptions) {

  const { removeHead, removeScripts, removeStyles, removeStyleAttributes, removeDataAttributes, removeLinks, removeSVG, removeImages, removeNoscript } = options || {
    removeHead: true,
    removeScripts: true,
    removeStyles: true,
    removeStyleAttributes: true,
    removeDataAttributes: true,
    removeLinks: true,
    removeSVG: true,
    removeImages: false,
    removeNoscript: true,
  };

  const dom = new JSDOM(html);
  const { document } = dom.window;

  if (removeHead) {
    const head = document.querySelector("head");
    if (head) {
      head.remove();
    }
  }

  if (removeScripts) {
    const scripts = document.querySelectorAll("script");
    scripts.forEach(script => {
      const id = script.getAttribute("id");
      const type = script.getAttribute("type");

      // This script tag usually rendered by the server to provide initial data for the client
      if (id === "__NEXT_DATA__" ||
        type === "application/ld+json" ||
        type === "application/json") {
        return;
      }

      script.remove();
    });
  }

  if (removeStyles) {
    const styles = document.querySelectorAll("style");
    styles.forEach(style => style.remove());
  }

  if (removeStyleAttributes) {
    const allElements = document.querySelectorAll("*");
    allElements.forEach(element => {
      if (element.hasAttribute("style")) {
        element.removeAttribute("style");
      }
    });
  }

  if (removeDataAttributes) {
    const allElements = document.querySelectorAll("*");
    allElements.forEach(element => {
      const attributes = Array.from(element.attributes);
      attributes.forEach(attr => {
        if (attr.name.startsWith("data-")) {
          element.removeAttribute(attr.name);
        }
      });
    });
  }

  if (removeLinks) {
    const links = document.querySelectorAll("link");
    links.forEach(link => link.remove());
  }

  if (removeSVG) {
    const svgs = document.querySelectorAll("svg");
    svgs.forEach(svg => svg.remove());
  }

  if (removeImages) {
    const images = document.querySelectorAll("img");
    images.forEach(img => img.remove());
  }


  if (removeNoscript) {
    const noscripts = document.querySelectorAll("noscript");
    noscripts.forEach((noscript) => {
      noscript.remove();
    });
  }

  const result = {
    result: dom.serialize(),
    originalLength: html.length,
    prunedLength: dom.serialize().length,
    difference: html.length - dom.serialize().length,
  };
  
  return result;
}
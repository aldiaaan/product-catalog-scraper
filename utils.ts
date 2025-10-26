import { ChatDeepSeek } from "@langchain/deepseek";
import { ChatOpenAI } from "@langchain/openai";
import { JSDOM } from "jsdom";
import { LLMNotConfiguredError } from "./errors";

export function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getLLM() {
  if (process.env.DEEPSEEK_API_KEY) {
    console.log("Using DeepSeek");
    return new ChatDeepSeek({
      apiKey: process.env.DEEPSEEK_API_KEY,
      model: "deepseek-chat",
    });
  }
  if (process.env.OPENAI_API_KEY) {
    console.log("Using OpenAI");
    return new ChatOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      model: "gpt-5-mini"
    });
  }

  throw new LLMNotConfiguredError();
}

export function trimHTMLContent(
  content: string,
  options: {
    removeUnrelevantClassNames?: boolean;
    removeAriaAttributes?: boolean;
    removeDataAttributes?: boolean;
  } = {}
) {
  const dom = new JSDOM(content);
  const { document } = dom.window;

  // Remove head section
  const head = document.querySelector("head");
  if (head) {
    head.remove();
  }

  // Remove link tags
  const links = document.querySelectorAll("link");
  links.forEach((link) => {
    link.remove();
  });

  // Remove all non-HTML attributes from all elements
  const allElements = document.querySelectorAll("*");
  const standardHTMLAttributes = [
    "id",
    "class",
    "style",
    "title",
    "lang",
    "dir",
    "accesskey",
    "hidden",
    "draggable",
    "contenteditable",
    "spellcheck",
    "translate",
    "href",
    "target",
    "rel",
    "type",
    "media",
    "hreflang",
    "download",
    "src",
    "alt",
    "width",
    "height",
    "loading",
    "decoding",
    "sizes",
    "srcset",
    "action",
    "method",
    "enctype",
    "name",
    "value",
    "placeholder",
    "required",
    "disabled",
    "readonly",
    "checked",
    "selected",
    "multiple",
    "size",
    "maxlength",
    "min",
    "max",
    "step",
    "pattern",
    "autocomplete",
    "autofocus",
    "form",
    "for",
    "colspan",
    "rowspan",
    "headers",
    "scope",
    "abbr",
    "axis",
    "cellpadding",
    "cellspacing",
    "frame",
    "rules",
    "summary",
    "align",
    "valign",
    "char",
    "charoff",
    "bgcolor",
    "border",
    "cellpadding",
    "cellspacing",
    "datetime",
    "pubdate",
    "open",
    "reversed",
    "start",
    "compact",
    "controls",
    "autoplay",
    "loop",
    "muted",
    "preload",
    "poster",
    "sandbox",
    "allowfullscreen",
    "allowpaymentrequest",
    "csp",
    "manifest",
    "crossorigin",
    "integrity",
    "referrerpolicy",
    "accept",
    "accept-charset",
    "autocapitalize",
    "autocorrect",
    "inputmode",
    "is",
    "itemid",
    "itemprop",
    "itemref",
    "itemscope",
    "itemtype",
    "slot",
    "role",
  ];

  allElements.forEach((element) => {
    const attributes = Array.from(element.attributes);
    attributes.forEach((attr) => {
      const attrName = attr.name.toLowerCase();
      const isStandardAttribute = standardHTMLAttributes.some(
        (standardAttr) => attrName === standardAttr
      );
      const isAriaAttribute = attrName.startsWith("aria-");
      const isDataAttribute = attrName.startsWith("data-");

      if (!isStandardAttribute && !isAriaAttribute && !isDataAttribute) {
        element.removeAttribute(attr.name);
      }
    });
  });

  if (options.removeUnrelevantClassNames) {
    // Filter class names - keep only those containing "products", "product", or "item"

    // Filter class names - keep only those containing "products", "product", or "item"
    const allElementsForClassFilter = document.querySelectorAll("*");
    allElementsForClassFilter.forEach((element) => {
      if (
        element.hasAttribute("class") &&
        element.className &&
        typeof element.className === "string"
      ) {
        const classList = element.className.split(" ");
        const filteredClasses = classList.filter(
          (className) =>
            className.toLowerCase().includes("products") ||
            className.toLowerCase().includes("product") ||
            className.toLowerCase().includes("item") ||
            className.toLowerCase().includes("card") ||
            className.toLowerCase().includes("container") ||
            className.toLowerCase().includes("list") ||
            className.toLowerCase().includes("grid") ||
            className.toLowerCase().includes("row") ||
            className.toLowerCase().includes("column") ||
            className.toLowerCase().includes("info") ||
            className.toLowerCase().includes("pagination")
        );

        if (filteredClasses.length > 0) {
          element.className = filteredClasses.join(" ");
        } else {
          element.removeAttribute("class");
        }
      }
    });
  }

  // Remove image tags
  const images = document.querySelectorAll("img");
  images.forEach((img) => {
    img.remove();
  });

  const svgs = document.querySelectorAll("svg");

  svgs.forEach((svg) => {
    svg.remove();
  });

  const scripts = document.querySelectorAll("script");

  scripts.forEach((script) => {
    const scriptType = script.getAttribute("type");
    // Preserve scripts with application/json and application/ld+json types
    if (
      scriptType === "application/json" ||
      scriptType === "application/ld+json"
    ) {
      return; // Skip removal
    }
    script.remove();
  });

  // Remove noscript tags
  const noscripts = document.querySelectorAll("noscript");
  noscripts.forEach((noscript) => {
    noscript.remove();
  });

  const header = document.querySelectorAll("header");
  header.forEach((el) => el.remove());

  const tables = document.querySelectorAll("table");
  tables.forEach((el) => el.remove());

  // Remove elements with empty content
  const allElementsForEmptyCheck = document.querySelectorAll("*");
  allElementsForEmptyCheck.forEach((element) => {
    // Skip script, style, and other elements that might legitimately be empty
    if (
      element.tagName.toLowerCase() === "script" ||
      element.tagName.toLowerCase() === "style" ||
      element.tagName.toLowerCase() === "meta" ||
      element.tagName.toLowerCase() === "link" ||
      element.tagName.toLowerCase() === "br" ||
      element.tagName.toLowerCase() === "hr" ||
      element.tagName.toLowerCase() === "img" ||
      element.tagName.toLowerCase() === "input" ||
      element.tagName.toLowerCase() === "area" ||
      element.tagName.toLowerCase() === "a"
    ) {
      return;
    }

    // Check if element has no text content and no child elements
    const hasTextContent =
      element.textContent && element.textContent.trim().length > 0;
    const hasChildElements = element.children.length > 0;

    if (!hasTextContent && !hasChildElements) {
      element.remove();
    }
  });

  return {
    originalLength: content.length,
    trimmedLength: dom.serialize().length,
    difference: content.length - dom.serialize().length,
    result: dom.serialize(),
  };
}

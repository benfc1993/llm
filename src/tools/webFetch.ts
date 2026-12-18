import { WebFetchRequest } from "ollama";
import { ToolConf } from "../types";
import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";
import createDomPurify from "dompurify";
import { writeFile } from "node:fs/promises";
import { userPermission } from "../lib/userPermision";

export const webFetch: ToolConf = {
  config: {
    type: "function",
    function: {
      name: "webFetch",
      description: "Fetches a single page by URL.",
      parameters: {
        type: "object",
        properties: {
          url: { type: "string", description: "A single URL to fetch." },
        },
        required: ["url"],
      },
    },
  },
  function: async (args: WebFetchRequest) => {
    const permission = await userPermission(`Can I fetch from ${args.url}?`);
    if (!permission) return `User has forbidden fetching ${args.url}`;

    const rawHTML = await fetch(args.url).then((res) => res.text());
    writeFile(`test.html`, rawHTML);
    const DOMPurify = createDomPurify(new JSDOM("").window);
    const clean = DOMPurify.sanitize(rawHTML, { USE_PROFILES: { html: true } });

    const doc = new JSDOM(clean, {
      url: args.url,
    });

    const reader = new Readability(doc.window.document);
    const article = reader.parse();
    return article?.textContent;
  },
};

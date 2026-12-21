import { WebFetchRequest } from "ollama";
import { ToolConf } from "../types";
import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";
import createDomPurify from "dompurify";
import { writeFile } from "node:fs/promises";
import { userPermission } from "../lib/userPermission";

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
    /* const permission = await userPermission(`Can I fetch from ${args.url}?`); */
    /* if (!permission) return `User has forbidden fetching ${args.url}`; */

    /* const rawHTML = await fetch(args.url).then((res) => res.text());
    writeFile(`test.html`, rawHTML);
    const DOMPurify = createDomPurify(new JSDOM("").window);
    const clean = DOMPurify.sanitize(rawHTML, { USE_PROFILES: { html: true } });

    const doc = new JSDOM(clean, {
      url: args.url,
    });

    const reader = new Readability(doc.window.document);
    const article = reader.parse();
    return article?.textContent; */

    const res = await fetch("http://localhost:11235/md", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.CRAWL4AI_API_TOKEN}`,
      },
      body: JSON.stringify({
        url: args.url,
        f: "raw",
        browser_config: {
          type: "browserConfig",
          params: {
            browser_type: "firefox",
            enable_stealth: true,
            user_agent:
              "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Safari/537.36",
            text_mode: true,
          },
        },
      }),
    });
    return (await res.json()).markdown;
  },
};

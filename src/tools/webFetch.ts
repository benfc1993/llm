import { WebFetchRequest } from "ollama";
import { ToolConf } from "../types";
import Firecrawl from "firecrawl";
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
    try {
      const fc = new Firecrawl();
      return fc.scrape(args.url);
    } catch (e) {
      return e;
    }
  },
};

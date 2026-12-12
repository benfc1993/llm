import { WebFetchRequest } from "ollama";
import { ToolConf } from "../types";
import { stdout } from "node:process";
import Firecrawl from "firecrawl";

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
  function: (args: WebFetchRequest) => {
    stdout.write(`Fetching ${args.url}`);
    const fc = new Firecrawl();
    return fc.scrape(args.url);
  },
};

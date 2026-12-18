import Firecrawl from "firecrawl";
import { WebSearchRequest } from "ollama";
import { stdout } from "node:process";
import { ToolConf } from "../types";

export const webSearch: ToolConf = {
  config: {
    type: "function",
    function: {
      name: "webSearch",
      description: "Performs a web search for the given query.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search query string." },
          max_results: {
            type: "number",
            description:
              "The maximum number of results to return per query (default 3).",
          },
        },
        required: ["query"],
      },
    },
  },
  function: (args: WebSearchRequest) => {
    stdout.write("Searching the web...");
    console.log("searching for: %s", args.query);
    const fc = new Firecrawl();
    return fc.search(args.query, {
      sources: ["web"],
      limit: 3,
      excludeDomains: [
        "foxnews.com",
        "thetimes.com",
        "thesun.co.uk",
        "dailymail.com",
        "express.co.uk",
      ],
      /* includeDomains: [
        "guardian.co.uk",
        "bbc.co.uk",
        "stackoverflow.com",
        "nextjs.dev",
        "hacker-news.com",
      ], */
    });
  },
};

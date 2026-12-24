import { WebSearchRequest } from 'ollama'
import { stdout } from 'node:process'
import { ToolConf } from '../types'

export const webSearch: ToolConf = {
  config: {
    type: 'function',
    function: {
      name: 'webSearch',
      description: 'Performs a web search for the given query.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query string.' },
          max_results: {
            type: 'number',
            description:
              'The maximum number of results to return per query (default 3).',
          },
        },
        required: ['query'],
      },
    },
  },
  function: async (args: WebSearchRequest) => {
    stdout.write('Searching the web...')
    console.log('searching for: %s', args.query)

    const { query } = args

    const res = await fetch(
      `http://${process.env.HOST ?? 'localhost'}:11235/crawl`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.CRAWL4AI_API_TOKEN}`,
        },
        body: JSON.stringify({
          urls: [`https://www.duckduckgo.com/search?q=${query}`],
          f: 'llm',
          q: `Create a list of urls to visit to get more information about: ${query}`,
          processor: 'ollama/nomic-embed-text:latest',
          base_url: 'http://localhost:11434',
          crawler_config: {
            type: 'CrawlerRunConfig',
            params: {
              cache_mode: 'bypass',
              wait_for: 'css:.js-react-sidebar',
            },
          },
        }),
      },
    )

    if (!res.ok) return res.statusText

    const json = await res.json()
    const md = json.results[0].markdown.raw_markdown

    /* const o = new Ollama();
    const links = await o.chat({
      stream: false,
      model: "nomic-embed-text:latest",
      messages: [
        {
          role: "server",
          content: `The internet has been searched for:'${args.query}', you must pull only the search results from the response: ${md}`,
        },
      ],
    }); */

    /* console.log(links.message.content); */

    /* const results = md.slice(md.indexOf('  2. '), md.indexOf('  11. ')) */
    return md
  },
}

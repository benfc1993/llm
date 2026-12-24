import { WebFetchRequest } from 'ollama'
import { ToolConf } from '../types'
import z from 'zod'

export const webFetch: ToolConf = {
  config: {
    type: 'function',
    function: {
      name: 'webFetch',
      description: 'Fetches a single page by URL.',
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'A single URL to fetch.' },
        },
        required: ['url'],
      },
    },
  },
  function: async (args: WebFetchRequest) => {
    const { success, data, error } = z.url().safeParse(args.url)
    if (!success) return error.message
    console.log(data)
    /* const permission = await userPermission(`Can I fetch from ${args.url}?`); */
    /* if (!permission) return `User has forbidden fetching ${args.url}`; */

    const res = await fetch(
      `http://${process.env.HOST ?? 'localhost'}:11235/md`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.CRAWL4AI_API_TOKEN}`,
        },
        body: JSON.stringify({
          url: data,
          f: 'raw',
          browser_config: {
            type: 'browserConfig',
            params: {
              browser_type: 'firefox',
              enable_stealth: true,
              user_agent:
                'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Safari/537.36',
              text_mode: true,
            },
          },
        }),
      },
    )
    return (await res.json()).markdown
  },
}

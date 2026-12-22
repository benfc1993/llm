import { exec } from '../lib/exec'
import { ToolConf } from '../types'
import z from 'zod'

const argsSchema = z.object({
  path: z.string(),
  flags: z.string().optional(),
})
type Args = z.output<typeof argsSchema>

export const ls: ToolConf = {
  config: {
    type: 'function',
    function: {
      name: 'ls',
      description: 'list files and directories at a given path',
      parameters: {
        type: 'object',
        properties: {
          flags: {
            type: 'string',
            description: 'optional flags to add to the ls command',
          },
          path: {
            type: 'string',
            description: 'path to list files',
          },
        },
        required: ['path'],
      },
    },
  },
  function: async (args: Args) => {
    console.log(`ls ${args.flags ?? ''} ${args.path}`)

    let flagString = args.flags ?? ''

    if (flagString && !flagString.startsWith('-')) flagString = '-' + flagString

    try {
      return await exec(`ls ${flagString} ${args.path} 2>/dev/null`)
    } catch (e) {
      return e
    }
  },
}

import { existsSync, readFileSync } from 'node:fs'
import { ToolConf } from '../types'
import z from 'zod'
import { userPermission } from '../lib/userPermission'

const argsSchema = z.object({ filePath: z.string() })
type Args = z.output<typeof argsSchema>

const readIgnore = [/.*\/.ssh\/.*/]
const readCheck = [/^(?:\/{0,1}\w*\/{1})*\..+(?:\/\w*)*/]

export const readFile: ToolConf = {
  config: {
    type: 'function',
    function: {
      name: 'readFile',
      description: 'read files in the local file system',
      parameters: {
        type: 'object',
        properties: {
          filePath: { type: 'string', description: 'path to the file to read' },
        },
        required: ['filePath'],
      },
    },
  },
  async function(args: Args) {
    const { success, data } = argsSchema.safeParse(args)
    if (!success) return

    const { filePath } = data

    if (readIgnore.some((pattern) => pattern.test(filePath)))
      return 'you do not have permission to read this file'

    if (readCheck.some((pattern) => pattern.test(filePath))) {
      const permission = await userPermission(`Can I read file: ${filePath}`)
      if (!permission) return `User forbids reading file: ${filePath}`
    }

    try {
      if (!existsSync(filePath)) throw 'invalid path'

      console.log('READING FILE...\n%s', args.filePath)
      return readFileSync(filePath, 'utf8')
    } catch {
      return `failed to read file: ${filePath}. Please check the path is valid`
    }
  },
}

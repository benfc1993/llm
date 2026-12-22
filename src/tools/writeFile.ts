import { existsSync, writeFileSync } from 'node:fs'
import { ToolConf } from '../types'
import z from 'zod'
import { userPermission } from '../lib/userPermission'

const argsSchema = z.object({
  filePath: z.preprocess((input: any) => {
    if (typeof input !== 'string') return input

    if (!input.includes('/')) return process.env.HOME + '/' + input

    input = input.replace('$HOME', process.env.HOME!)
    input = input.replace('~', process.env.HOME!)

    if (!input.includes('/') || !input.startsWith(process.env.HOME!))
      return process.env.HOME + '/' + input

    return input as string
  }, z.string().startsWith(process.env.HOME!)),
  contents: z.string(),
})
type Args = z.output<typeof argsSchema>

const writeIgnore = [/.*\/.ssh\/.*/]
const writeCheck = [/^(?:\/{0,1}\w*\/{1})*\..+(?:\/\w*)*/]

export const writeFile: ToolConf = {
  config: {
    type: 'function',
    function: {
      name: 'writeFile',
      description: 'write to a file in the local file system',
      parameters: {
        type: 'object',
        properties: {
          filePath: {
            type: 'string',
            description: 'path to the file to write',
          },
          contents: {
            type: 'string',
            description: 'contents to write to the file',
          },
        },
        required: ['filePath', 'contents'],
      },
    },
  },
  async function(args: Args) {
    console.log('%s: %s', args.filePath, args.contents.length)
    const { success, data, error } = argsSchema.safeParse(args)
    if (!success) {
      console.log(error)
      return z.treeifyError(error)
    }

    const { filePath, contents } = data

    if (writeIgnore.some((pattern) => pattern.test(filePath)))
      return 'you do not have permission to write to this file'

    if (writeCheck.some((pattern) => pattern.test(filePath))) {
      const permission = await userPermission(`Can I write file: ${filePath}`)
      if (!permission) return `User forbids writing to file: ${filePath}`
    }

    try {
      if (!existsSync(filePath.slice(0, filePath.lastIndexOf('/'))))
        throw 'invalid path'

      console.log('writing file...')

      writeFileSync(filePath, contents)
      return `File successfully written ${filePath}`
    } catch {
      return `failed to write file: ${filePath}. Please check the path is valid`
    }
  },
}

import z from 'zod'

export const filePathSchema = z.preprocess((input: any) => {
  if (typeof input !== 'string') return input

  if (!input.includes('/')) return process.env.HOME + '/' + input

  input = input.replace('$HOME', process.env.HOME!)
  input = input.replace('~', process.env.HOME!)

  if (!input.includes('/') || !input.startsWith(process.env.HOME!))
    return process.env.HOME + '/' + input

  return input as string
}, z.string().startsWith(process.env.HOME!))

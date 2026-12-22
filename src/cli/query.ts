import prompts from 'prompts'
import { ctx, Status } from '..'
import { menu } from './menu'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { stdout } from 'node:process'
import { processQuery } from '../llm/processQuery'
import { writeFile } from 'node:fs/promises'

export async function query() {
  ctx.client.abort()
  ctx.query.messages = []
  writeFile(path.join(process.cwd(), 'out.json'), '[]')

  const serverPrompt = readFileSync(
    path.join(process.cwd(), 'prompts/server.md'),
    'utf8',
  )

  ctx.query.messages.push({ role: 'server', content: serverPrompt })

  const response = await prompts(
    {
      type: 'text',
      name: 'value',
      message: 'How can I help?',
    },
    {
      onSubmit: () => (ctx.query.status = Status.Running),
      onCancel: () => {
        ctx.query.status = Status.New
        console.log('Bye')
      },
    },
  )

  ctx.addMessage({ role: 'user', content: response.value })

  stdout.write('\n')

  if (ctx.query.status === Status.New) {
    ctx.query.messages = []
    return menu()
  }
  processQuery()
}

export async function cont() {
  const response = await prompts(
    {
      type: 'text',
      name: 'value',
      message: '>',
    },
    {
      onSubmit() {
        ctx.query.status = Status.Running
      },
      onCancel: () => {
        ctx.query.status = Status.Paused
        return
      },
    },
  )

  if (ctx.query.status === Status.Paused) {
    return menu()
  }

  ctx.addMessage({ role: 'user', content: response.value })

  stdout.write('\n')

  processQuery()
}

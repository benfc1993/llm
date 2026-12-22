import prompts from 'prompts'
import { ctx, Status } from '..'
import { menu } from './menu'
import { stdout } from 'node:process'
import { processQuery } from '../llm/processQuery'
import { saveMessages } from '../llm/saveMessages'

export async function query() {
  ctx.client.abort()
  ctx.query.messages = []
  ctx.interrupt = false
  saveMessages()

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
        ctx.signal()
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
  ctx.interrupt = false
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
        ctx.signal()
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

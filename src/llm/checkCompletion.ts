import { stdout } from 'node:process'
import { ctx, Status } from '..'
import { submit } from './submit'
import { readFileSync } from 'node:fs'
import path from 'node:path'

export async function checkCompletion() {
  const prompt = readFileSync(
    path.join(process.env.CWD ?? process.cwd(), './prompts/completion.md'),
    'utf8',
  )
  const res = await submit({
    think: false,
    tools: [],
    messages: ctx.query.messages.concat([
      {
        role: 'system',
        content: prompt,
      },
    ]),
    stream: true,
    format: 'json',
  })

  let thinking = ''
  let content = ''

  for await (const chunk of res) {
    if (chunk.message.thinking) {
      thinking += chunk.message.thinking
      stdout.write(chunk.message.thinking)
    }
    if (chunk.message.content) content += chunk.message.content
  }

  ctx.query.status = JSON.parse(content).done ? Status.Done : Status.Running

  if (ctx.query.status === Status.Done)
    ctx.addMessage({ role: 'assistant', content })
}

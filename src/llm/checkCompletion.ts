import { stdout } from 'node:process'
import { ctx, Status } from '..'
import { submit } from './submit'

export async function checkCompletion() {
  const res = await submit({
    think: false,
    tools: [],
    messages: ctx.query.messages.concat([
      {
        role: 'system',
        content:
          'Have you completed the task provided to you by the user? If there was no task the answer is yes but you must be 100% sure there was no task. You must be sure you have completed all parts of the task. return a json object in the format { "done": boolean, reason: string }.',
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

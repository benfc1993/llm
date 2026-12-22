import { ToolCall } from 'ollama'
import { submit } from './submit'
import { stdout } from 'node:process'
import { ctx, Status } from '..'
import { tools } from '../tools'
import { checkCompletion } from './checkCompletion'
import { writeFile } from 'node:fs/promises'
import { cont } from '../cli/query'
import path from 'node:path'
import { saveMessages } from './saveMessages'

export async function processQuery() {
  while (true) {
    const res = await submit()
    let content = ''
    let toolCalls: ToolCall[] = []

    for await (const chunk of res) {
      if (ctx.interrupt) {
        res.abort()
        ctx.interrupt = false
        break
      }
      if (chunk.message.content) {
        content += chunk.message.content
        stdout.write(chunk.message.content)
      }
      if (chunk.message.tool_calls)
        chunk.message.tool_calls.forEach((c) => toolCalls.push(c))
    }

    ctx.addMessage({ role: 'assistant', content })

    if (toolCalls.length) {
      for (const toolCall of toolCalls) {
        console.log('\ncalling function: %s\n', toolCall.function.name)
        const result = await tools[
          toolCall.function.name as keyof typeof tools
        ].function(toolCall.function.arguments as any)
        ctx.addMessage({
          role: 'tool',
          tool_name: toolCall.function.name,
          tool_calls: [toolCall],
          content: JSON.stringify(result),
        })
      }
      continue
    }

    if (ctx.interrupt) {
      ctx.interrupt = false
      break
    }

    await checkCompletion()
    saveMessages()

    if (ctx.query.status === Status.Done) {
      process.stdout.write('\n')
      break
    }
  }

  return cont()
}

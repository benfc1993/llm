const bin_dir_index = process.env._?.lastIndexOf('/')

process.env.CWD = process.env._?.slice(0, bin_dir_index)
console.log(process.env.CWD)

import { Message, Ollama } from 'ollama'
import { menu } from './cli/menu'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { Context } from './types'
import { getSystemPrompt } from './llm/getSystemPrompt'
import { loadMessages } from './llm/saveMessages'
import { shutdown } from './llm/shutdown'

export enum Status {
  New,
  Running,
  Paused,
  Done,
}

export const ctx: Context = {
  _model: 'qwen3.5:9b',
  get models() {
    return {
      textEmbed: 'nomic-embed-text:latest',
      decision: 'd3:2b',
      chat: this._model,
    }
  },
  addMessage(message: Message) {
    this.query._messages.push(message)
  },
  client: new Ollama({
    host: (process.env.HOST ?? 'http://localhost') + ':11434',
  }),
  systemPrompt: { role: 'server', content: '' },
  query: {
    _messages: [],
    get messages() {
      return [ctx.systemPrompt].concat(this._messages)
    },
    set messages(messages: Message[]) {
      this._messages = messages
    },
    status: Status.New,
  },
  signal() {
    try {
      this.client.abort()
    } catch {}
    this.interrupt = true
  },
  interrupt: false,
  files: {
    out: path.join(process.cwd(), 'messages.log'),
  },
}

process.on('SIGINT', interupt)

function interupt() {
  console.log(ctx.signal)
  if (ctx.signal && typeof ctx.signal === 'function') {
    try {
      return ctx.signal?.()
    } catch {
      return
    }
  }
  shutdown()
  process.exit(0)
}

async function main() {
  ctx.systemPrompt = await getSystemPrompt()

  if (existsSync(ctx.files.out)) ctx.query.messages = loadMessages()

  if (ctx.query.messages.length) ctx.query.status = Status.Paused
  await menu()
}

main()

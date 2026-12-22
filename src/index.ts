import { Message, Ollama } from 'ollama'
import { menu } from './cli/menu'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

export enum Status {
  New,
  Running,
  Paused,
  Done,
}

export const ctx: {
  _model: string
  models: {
    textEmbed: string
    decision: string
    chat: string
  }
  addMessage: (message: Message) => void
  client: Ollama
  query: {
    messages: Message[]
    status: Status
  }
  signal: (() => void) | null
  files: {
    out: string
  }
} = {
  _model: 'qwen3.5:9b',
  get models() {
    return {
      textEmbed: 'nomic-embed-text:latest',
      decision: 'd3:2b',
      chat: this._model,
    }
  },
  addMessage(message: Message) {
    this.query.messages.push(message)
  },
  client: new Ollama({ host: process.env.HOST }),
  query: {
    messages: [],
    status: Status.New,
  },
  signal: null,
  files: {
    out: path.join(process.cwd(), 'out.json'),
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
  process.exit(0)
}

async function main() {
  if (existsSync(ctx.files.out))
    ctx.query.messages = JSON.parse(readFileSync(ctx.files.out, 'utf8'))

  if (ctx.query.messages.length) ctx.query.status = Status.Paused
  await menu()
}

main()

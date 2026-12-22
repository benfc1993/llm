import { Message, Ollama } from 'ollama'
import { menu } from './cli/menu'
import { readFileSync } from 'node:fs'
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
  client: new Ollama({ host: '192.168.50.211:11434' }),
  query: {
    messages: [],
    status: Status.New,
  },
  signal: null,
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
  ctx.query.messages = JSON.parse(
    readFileSync(path.join(process.cwd(), 'out.json'), 'utf8'),
  )
  if (ctx.query.messages.length) ctx.query.status = Status.Paused
  await menu()
}

main()

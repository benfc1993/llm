import { Message, Ollama, Tool } from 'ollama'
import { Status } from '.'

export type ToolConf = {
  config: Tool
  function: (...args: any[]) => any
}

export type Context = {
  _model: string
  models: {
    textEmbed: string
    decision: string
    chat: string
  }
  addMessage: (message: Message) => void
  client: Ollama
  systemPrompt: Message
  query: {
    _messages: Message[]
    messages: Message[]
    status: Status
  }
  interrupt: boolean
  signal: () => void
  files: {
    out: string
  }
}

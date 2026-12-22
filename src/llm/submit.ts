import { ChatRequest, ChatResponse, Ollama } from 'ollama'
import { AbortableAsyncIterator } from 'ollama'
import { ctx } from '..'
import { tools } from '../tools'

export async function submit(
  options?: Partial<ChatRequest & { stream: true }>,
): Promise<AbortableAsyncIterator<ChatResponse>>
export async function submit(
  options?: Partial<ChatRequest & { stream: false }>,
): Promise<ChatResponse>
export async function submit(
  options: Partial<ChatRequest & { stream: boolean }> = {
    model: ctx.models.chat,
    think: false,
    tools: Object.values(tools).map((tool) => tool.config),
    messages: ctx.query.messages,
    stream: true,
  },
): Promise<AbortableAsyncIterator<ChatResponse> | ChatResponse> {
  const opts = Object.assign(
    {
      model: ctx.models.chat,
      think: false,
      tools: Object.values(tools).map((tool) => tool.config),
      messages: ctx.query.messages,
      stream: true,
    } satisfies ChatRequest,
    options,
  )
  const res = await ctx.client.chat(opts)

  if (options?.stream) {
    ctx.signal = res.abort
  }

  return res
}

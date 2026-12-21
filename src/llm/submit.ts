import { ChatRequest, ChatResponse, Ollama } from "ollama";
import { AbortableAsyncIterator } from "ollama";
import { ctx } from "..";
import { tools } from "../tools";

export async function submit<
  T extends true | false = true,
  TRes = T extends true ? AbortableAsyncIterator<ChatResponse> : ChatResponse,
>(
  options?: Partial<ChatRequest & { stream: T; method?: keyof Ollama }>,
): Promise<TRes> {
  const opts = Object.assign(
    {
      model: ctx.models.chat,
      think: false,
      tools: Object.values(tools).map((tool) => tool.config),
      messages: ctx.query.messages,
      stream: true,
    },
    options,
  );

  return ctx.client.chat(opts as any) as Promise<TRes>;
}

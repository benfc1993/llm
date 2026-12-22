import { ctx } from '..'

export async function shutdown() {
  Object.values(ctx.models).forEach(
    async (model) =>
      await ctx.client.chat({
        model: model,
        keep_alive: 0,
      }),
  )
}

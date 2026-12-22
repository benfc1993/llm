import prompts from 'prompts'
import { setModel } from './setModel'
import { cont, query } from './query'
import { ctx, Status } from '..'
import { shutdown } from '../llm/shutdown'

export async function menu(): Promise<void> {
  enum Options {
    Query,
    Continue,
    Model,
  }

  await shutdown()

  const choices = [
    { title: 'query', value: Options.Query },
    { title: 'model', value: Options.Model },
  ]
  if (ctx.query.status === Status.Paused)
    choices.unshift({ title: 'Continue', value: Options.Continue })

  const response = await prompts(
    {
      type: 'select',
      name: 'menu',
      message: 'Assistant:',
      choices: choices,
    },
    { onCancel: shutdown },
  )

  switch (response.menu) {
    case Options.Continue:
      if (ctx.query.status === Status.New) return query()
      return cont()
    case Options.Query:
      return query()
    case Options.Model:
      return setModel()
    default:
      return
  }
}

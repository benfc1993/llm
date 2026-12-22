import { shutdown } from '../llm/shutdown'
import { ToolConf } from '../types'

export const exit: ToolConf = {
  config: {
    type: 'function',
    function: {
      name: 'exit',
      description: 'this allows the agent to exit the session',
    },
  },
  function: async () => {
    await shutdown()
    process.exit()
  },
}

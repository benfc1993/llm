import { exec } from '../lib/exec'
import { readFileSync } from 'node:fs'
import path from 'node:path'

export async function getSystemPrompt() {
  Object.assign(process.env, {
    DATE: new Date().toUTCString(),
    OS: (await exec('uname -a')).stdout,
  })
  const raw = readFileSync(
    path.join(process.env.CWD ?? process.cwd(), 'prompts/server-new.md'),
    'utf8',
  )
  const withEnv = raw.replaceAll(
    /\$(\w+)/g,
    (_s, group) => process.env[group] ?? '',
  )
  return { role: 'system', content: withEnv }
}

getSystemPrompt()

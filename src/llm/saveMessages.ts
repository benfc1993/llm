import { deflateSync, inflateSync } from 'node:zlib'
import { ctx } from '../index'
import { readFileSync, writeFileSync } from 'node:fs'

const roles: string[] = ['system', 'assistant', 'user', 'tool']

export function saveMessages() {
  writeFileSync('messages.json', JSON.stringify(ctx.query._messages))
  /* const compact = ctx.query._messages.reduce(
(acc, m) => (acc += `${roles.indexOf(m.role)}:${m.content},`),
'',
) */
  var deflated = deflateSync(JSON.stringify(ctx.query._messages)).toString(
    'base64',
  )
  writeFileSync(ctx.files.out, deflated)
}

export function loadMessages() {
  return JSON.parse(
    inflateSync(
      Buffer.from(readFileSync(ctx.files.out, 'utf8'), 'base64'),
    ).toString(),
  )

  /*
    .split(',')
    .map((message) => {
      const split = message.split(':')
      return { role: roles[Number(split[0])], content: split[1] }
    }) */
}

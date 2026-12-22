import { deflateSync, inflateSync } from 'node:zlib'
import { ctx } from '../index'
import { readFileSync, writeFileSync } from 'node:fs'

export function saveMessages() {
  if (process.env.DEBUG === 'true')
    writeFileSync('messages.json', JSON.stringify(ctx.query._messages))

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
}

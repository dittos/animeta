import * as dotenv from 'dotenv'
dotenv.config()

import { createConnection } from 'typeorm'
import * as Sentry from '@sentry/node'
import { server } from 'src/server'

async function main() {
  await createConnection()

  server.register(require('@immobiliarelabs/fastify-sentry'), {
    dsn: process.env.SENTRY_DSN,
  })
  
  const address = await server.listen({ port: 8082, host: '0.0.0.0' })
  console.log(`Server listening at ${address}`)
}

main().catch(e => {
  console.error(e)
  Sentry.captureException(e)
})

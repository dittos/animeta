import fastify, { FastifyInstance, FastifyReply, FastifyRequest, FastifySchema } from 'fastify'
import mercurius from 'mercurius'
import * as path from 'path'
import * as fs from 'fs'
import * as Sentry from '@sentry/node'
import { resolvers } from './resolvers'
import { getCurrentUser } from './auth'
import { globSync } from 'glob'
import { GraphQLID } from './resolvers/scalars/id'
import { ValidationError } from './services/exceptions'
import { registerTestApi } from './test-api'
import { TSchema } from '@sinclair/typebox'
import { generateClientTypes } from './client_types'
import { collectSchema } from './schema_collector'
import { ValidationErrorDto } from './schemas/common'
import { EndpointTree, collectClientRoutes, loadEndpointTree } from './endpoint_loader'

// TODO: dotenv

export const server = fastify({
  logger: process.env.NODE_ENV === 'production'
    ? true
    : {
        transport: {
          target: 'pino-pretty',
        },
      },
  serializerOpts: {
    ajv: {
      coerceTypes: true,
    },
  },
})

// Fastify 5 rejects requests with `Content-Type: application/json` and an empty
// body by default. Keep accepting them for clients that send empty JSON bodies
// on body-less requests such as DELETE.
server.removeContentTypeParser('application/json')
const defaultJsonParser = server.getDefaultJsonParser('error', 'error')
server.addContentTypeParser('application/json', { parseAs: 'string' }, (request, body, done) => {
  if (body === '') {
    done(null, undefined)
    return
  }
  defaultJsonParser(request, body as string, done)
})

async function buildContext(req: FastifyRequest, _reply: FastifyReply) {
  return {
    currentUser: await getCurrentUser(req),
    useNewId: req.headers['x-graphql-use-new-id'] === 'true',
    request: req,

    _legacyIdWarned: false, // mutable
  }
}

type PromiseType<T> = T extends PromiseLike<infer U> ? U : T

declare module 'mercurius' {
  interface MercuriusContext extends PromiseType<ReturnType<typeof buildContext>> {}
}

server.register(mercurius, {
  schema: globSync('schema/**/*.graphql').map(it => fs.readFileSync(it, {encoding: 'utf-8'})),
  resolvers: {
    ...resolvers as any,
    ID: GraphQLID,
  },
  context: buildContext,
  graphiql: process.env.NODE_ENV !== 'production',
  errorFormatter(execution, context) {
    if (execution.errors) {
      for (const e of execution.errors) {
        Sentry.withScope(scope => {
          const request = context.request
          scope.setUser({
            ip_address: request.ip,
          });
          scope.setLevel('error');
          scope.setTag('path', request.url);
          scope.setExtra('headers', request.headers);
          if (
              request.headers['content-type'] === 'application/json' &&
              request.body
          ) {
            scope.setExtra('body', request.body);
          }
          Sentry.captureException(e)
        })
      }
    }
    return mercurius.defaultErrorFormatter(execution, context)
  },
})

function createRouteSchema(paramsSchema: TSchema, resultSchema: TSchema, definitions: Map<string, any>): FastifySchema {
  return {
    body: collectSchema(paramsSchema, definitions),
    response: {
      200: collectSchema(resultSchema, definitions),
      400: { $ref: 'ValidationErrorDto' },
    },
  }
}

function registerEndpointTree(parent: FastifyInstance, tree: EndpointTree, prefix: string, definitions: Map<string, any>) {
  parent.register(async (child, opts) => {
    if (tree.middleware) {
      child.addHook('preHandler', tree.middleware)
    }
    for (const endpoint of tree.endpoints) {
      child.route({
        method: 'POST',
        url: endpoint.name === 'index.js' ? '/' : '/' + endpoint.name.replace(/\.js$/, ''),
        schema: createRouteSchema(endpoint.paramsSchema, endpoint.resultSchema, definitions),
        handler: async (request, reply) => {
          try {
            return await endpoint.handler(request.body, request)
          } catch (e) {
            if (e instanceof ValidationError) {
              return reply.status(400).send({
                message: e.message,
                extra: e.extra,
              })
            }
            throw e
          }
        }
      })
    }
    for (const dir of tree.directories) {
      registerEndpointTree(child, dir.tree, dir.name, definitions)
    }
  }, {
    prefix
  })
}

const definitions = new Map<string, any>()
const endpointTree = loadEndpointTree(path.join(__dirname, 'endpoints'))
function collectEndpointTreeSchemas(tree: EndpointTree) {
  for (const endpoint of tree.endpoints) {
    collectSchema(endpoint.paramsSchema, definitions)
    collectSchema(endpoint.resultSchema, definitions)
  }
  for (const dir of tree.directories) {
    collectEndpointTreeSchemas(dir.tree)
  }
}
collectEndpointTreeSchemas(endpointTree)
collectSchema(ValidationErrorDto, definitions)
for (const definition of definitions.values()) {
  server.addSchema(definition)
}
registerEndpointTree(server, endpointTree, '/api', definitions)
if (process.env.NODE_ENV !== 'production') {
  generateClientTypes(
    collectClientRoutes(endpointTree),
    path.resolve(__dirname, '../../web/shared/client.d.ts'),
  )
}

if (process.env.ANIMETA_ENABLE_TEST_API === 'true') {
  registerTestApi(server)
}

server.get('/health', async (_req, reply) => reply.send('pong'))

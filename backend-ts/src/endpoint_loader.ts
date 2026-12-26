import * as fs from 'fs'
import * as path from 'path'
import { TSchema } from '@sinclair/typebox'
import { ClientRoute } from './client_types'

export type EndpointHandler = (params: any, request?: any) => Promise<any> | any

export type EndpointFile = {
  name: string
  handler: EndpointHandler
  paramsSchema: TSchema
  resultSchema: TSchema
}

export type EndpointTree = {
  middleware?: EndpointHandler
  endpoints: EndpointFile[]
  directories: {
    name: string
    tree: EndpointTree
  }[]
}

const MIDDLEWARE_FILENAME = '_middleware.js'

export function loadEndpointTree(endpointsDir: string): EndpointTree {
  const tree: EndpointTree = {
    endpoints: [],
    directories: [],
  }
  const files = fs.readdirSync(endpointsDir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const file of files) {
    const fullpath = path.join(endpointsDir, file.name)
    if (file.isDirectory()) {
      tree.directories.push({
        name: file.name,
        tree: loadEndpointTree(fullpath),
      })
    } else if (file.name === MIDDLEWARE_FILENAME) {
      const mod = require(fullpath)
      if (typeof mod.default !== 'function') {
        throw new Error(`Middleware ${fullpath} must export a default function`)
      }
      tree.middleware = mod.default
    } else if (path.extname(file.name) === '.js') {
      const mod = require(fullpath)
      const handler = mod.default as EndpointHandler | undefined
      if (!handler) continue
      if (!mod.ParamsSchema || !mod.ResultSchema) {
        throw new Error(`Endpoint ${fullpath} must export ParamsSchema and ResultSchema`)
      }
      tree.endpoints.push({
        name: file.name,
        handler,
        paramsSchema: mod.ParamsSchema,
        resultSchema: mod.ResultSchema,
      })
    }
  }
  return tree
}

export function collectClientRoutes(tree: EndpointTree, basePath: string = '/api'): ClientRoute[] {
  const routes: ClientRoute[] = []
  for (const endpoint of tree.endpoints) {
    const routePath = endpoint.name === 'index.js'
      ? `${basePath}/`
      : `${basePath}/${endpoint.name.replace(/\.js$/, '')}`
    routes.push({
      path: routePath,
      paramsSchema: endpoint.paramsSchema,
      resultSchema: endpoint.resultSchema,
    })
  }
  for (const dir of tree.directories) {
    routes.push(...collectClientRoutes(dir.tree, `${basePath}/${dir.name}`))
  }
  return routes
}

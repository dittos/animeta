import * as fs from 'fs'
import * as path from 'path'
import {
  AnyKind,
  ArrayKind,
  BooleanKind,
  IntersectKind,
  IntegerKind,
  LiteralKind,
  NullKind,
  NumberKind,
  ObjectKind,
  RecordKind,
  StringKind,
  TSchema,
  UnionKind,
  UnknownKind,
} from '@sinclair/typebox'

export type ClientRoute = {
  path: string
  paramsSchema: TSchema
  resultSchema: TSchema
}

function getSchemaId(schema: TSchema): string | undefined {
  const id = (schema as any).$id
  return typeof id === 'string' && id.length > 0 ? id : undefined
}

export function renderClientTypes(routes: ClientRoute[]): string {
  const namedSchemas = new Map<string, TSchema>()
  const visited = new Set<TSchema>()

  function collectNamedSchemas(schema: TSchema) {
    if (!schema || typeof schema !== 'object') return
    if (visited.has(schema)) return
    visited.add(schema)
    const s = schema as any
    const id = getSchemaId(schema)
    if (id) {
      const existing = namedSchemas.get(id)
      if (existing && existing !== schema) throw new Error(`Duplicate schema $id: ${id}`)
      namedSchemas.set(id, schema)
    }
    if (s.properties) {
      for (const child of Object.values(s.properties)) collectNamedSchemas(child as TSchema)
    }
    if (s.items) {
      if (Array.isArray(s.items)) {
        for (const child of s.items) collectNamedSchemas(child as TSchema)
      } else {
        collectNamedSchemas(s.items as TSchema)
      }
    }
    if (s.patternProperties) {
      for (const child of Object.values(s.patternProperties)) collectNamedSchemas(child as TSchema)
    }
    if (s.anyOf) {
      for (const child of s.anyOf) collectNamedSchemas(child as TSchema)
    }
    if (s.allOf) {
      for (const child of s.allOf) collectNamedSchemas(child as TSchema)
    }
    if (s.oneOf) {
      for (const child of s.oneOf) collectNamedSchemas(child as TSchema)
    }
    if (s.additionalProperties && typeof s.additionalProperties === 'object') {
      collectNamedSchemas(s.additionalProperties as TSchema)
    }
  }

  for (const route of routes) {
    collectNamedSchemas(route.paramsSchema)
    collectNamedSchemas(route.resultSchema)
  }

  function printLiteral(value: any): string {
    if (typeof value === 'string') {
      const escaped = value
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r')
        .replace(/\t/g, '\\t')
      return `'${escaped}'`
    }
    return JSON.stringify(value)
  }

  function printPropertyName(name: string): string {
    return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) ? name : JSON.stringify(name)
  }

  function indent(level: number): string {
    return '  '.repeat(level)
  }

  function printType(schema: TSchema, level: number, expandId = false): string {
    const s = schema as any
    const kind = s.kind
    const id = getSchemaId(schema)
    if (id && !expandId) return id

    if (kind === AnyKind || kind === UnknownKind) return 'any'
    if (kind === NullKind) return 'null'
    if (kind === StringKind) return 'string'
    if (kind === NumberKind || kind === IntegerKind) return 'number'
    if (kind === BooleanKind) return 'boolean'
    if (kind === LiteralKind) return printLiteral(s.const)
    if (kind === ArrayKind) {
      const item = printType(s.items, level)
      const itemKind = (s.items as any)?.kind
      const itemHasId = getSchemaId(s.items) !== undefined
      return !itemHasId && (itemKind === UnionKind || itemKind === IntersectKind)
        ? `(${item})[]`
        : `${item}[]`
    }
    if (kind === RecordKind) {
      const values = Object.values(s.patternProperties ?? {})
      if (values.length !== 1) throw new Error('Unsupported Record with multiple patternProperties')
      return `{ [key: string]: ${printType(values[0] as TSchema, level)} }`
    }
    if (kind === UnionKind) {
      const members = (s.anyOf ?? []).map((it: TSchema) => printType(it, level))
      return members.join(' | ')
    }
    if (kind === IntersectKind) {
      const members = (s.allOf ?? []).map((it: TSchema) => printType(it, level))
      return members.join(' & ')
    }
    if (kind === ObjectKind) {
      const properties = s.properties ?? {}
      const required = new Set<string>(s.required ?? [])
      const propertyNames = Object.keys(properties)
      if (propertyNames.length === 0) {
        if (s.additionalProperties === true) return '{ [key: string]: any }'
        if (s.additionalProperties && typeof s.additionalProperties === 'object') {
          return `{ [key: string]: ${printType(s.additionalProperties, level)} }`
        }
        return '{}'
      }
      const lines: string[] = []
      for (const name of propertyNames) {
        const optional = !required.has(name)
        const rendered = printType(properties[name], level + 1)
        lines.push(`${indent(level + 1)}${printPropertyName(name)}${optional ? '?' : ''}: ${rendered};`)
      }
      if (s.additionalProperties === true) {
        lines.push(`${indent(level + 1)}[key: string]: any;`)
      } else if (s.additionalProperties && typeof s.additionalProperties === 'object') {
        lines.push(`${indent(level + 1)}[key: string]: ${printType(s.additionalProperties, level + 1)};`)
      }
      return `{\n${lines.join('\n')}\n${indent(level)}}`
    }

    throw new Error(`Unsupported TypeBox schema kind: ${String(kind)}`)
  }

  let output = ''
  const sortedNames = Array.from(namedSchemas.keys()).sort()
  for (const name of sortedNames) {
    const schema = namedSchemas.get(name)!
    output += `export type ${name} = ${printType(schema, 0, true)};\n`
  }
  if (sortedNames.length > 0) output += '\n'

  const sortedRoutes = [...routes].sort((a, b) => a.path.localeCompare(b.path))
  output += 'export interface Client<TOptions = any> {\n'
  for (const route of sortedRoutes) {
    const params = printType(route.paramsSchema, 1)
    const result = printType(route.resultSchema, 1)
    output += `  call(path: ${JSON.stringify(route.path)}, params: ${params}, options?: TOptions): Promise<${result}>\n`
  }
  output += '}\n'
  return output
}

export function generateClientTypes(routes: ClientRoute[], outputPath: string): boolean {
  const content = renderClientTypes(routes)
  let previous: string | null = null
  try {
    previous = fs.readFileSync(outputPath, { encoding: 'utf-8' })
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
  }
  if (previous === content) return false
  fs.mkdirSync(path.dirname(outputPath), { recursive: true })
  fs.writeFileSync(outputPath, content)
  return true
}

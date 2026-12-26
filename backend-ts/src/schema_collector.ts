import { TSchema } from '@sinclair/typebox'

function convertSchemaField(key: string, value: any, definitions: Map<string, any>): any {
  if (key === 'properties' || key === 'patternProperties') {
    const properties: any = {}
    for (const [name, prop] of Object.entries(value)) {
      properties[name] = collectSchema(prop as TSchema, definitions)
    }
    return properties
  }
  if (key === 'items' || key === 'additionalProperties') {
    if (Array.isArray(value)) {
      return value.map(item => collectSchema(item as TSchema, definitions))
    }
    if (value && typeof value === 'object') {
      return collectSchema(value as TSchema, definitions)
    }
    return value
  }
  if (key === 'anyOf' || key === 'allOf' || key === 'oneOf') {
    return (value as TSchema[]).map(item => collectSchema(item, definitions))
  }
  return value
}

/**
 * Converts a TypeBox schema into a plain JSON Schema while collecting named
 * schemas (those with `$id`) into `definitions`. Named schemas are replaced
 * with `$ref` so the result can be registered with Fastify/ajv.
 */
export function collectSchema(schema: TSchema, definitions: Map<string, any>): any {
  if (!schema || typeof schema !== 'object') return schema
  const s = schema as any
  const id = typeof s.$id === 'string' && s.$id.length > 0 ? s.$id : undefined
  if (id) {
    if (!definitions.has(id)) {
      const definition: any = { $id: id }
      definitions.set(id, definition)
      for (const key of Object.keys(s)) {
        if (key === '$id' || key === 'kind' || key === 'modifier') continue
        definition[key] = convertSchemaField(key, s[key], definitions)
      }
    }
    return { $ref: id }
  }
  const out: any = {}
  for (const key of Object.keys(s)) {
    if (key === 'kind' || key === 'modifier') continue
    out[key] = convertSchemaField(key, s[key], definitions)
  }
  return out
}

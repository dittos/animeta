// Wrap @graphql-codegen/typescript-resolvers so generated helper types use a
// non-colliding alias instead of TypeScript's built-in `Record`. The GraphQL
// schema defines its own `Record` type, which otherwise shadows the built-in
// `Record` utility type in the generated file.
const resolversPlugin = require('@graphql-codegen/typescript-resolvers')

const RECORD_ALIAS = 'type CodegenRecord<K extends keyof any, T> = { [P in K]: T };'

function rewrite(content) {
  return content.replace(/\bRecord</g, 'CodegenRecord<')
}

module.exports = {
  plugin: async (schema, documents, config, info) => {
    const result = await resolversPlugin.plugin(schema, documents, config, info)
    if (typeof result === 'string') {
      return {
        prepend: [RECORD_ALIAS],
        content: rewrite(result),
      }
    }
    return {
      ...result,
      prepend: [...(result.prepend || []), RECORD_ALIAS],
      content: rewrite(result.content),
    }
  },
}

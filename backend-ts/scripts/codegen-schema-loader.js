// Load GraphQL schema files in a deterministic path order while preserving
// definition/field order from the source files. @graphql-tools/load reads glob
// matches concurrently, so with `sort: false` source order is otherwise
// non-deterministic.
const fs = require('fs')
const path = require('path')
const { Kind, parse, Source } = require('graphql')

const FILE_EXTENSIONS = ['.graphql', '.graphqls', '.gql', '.gqls']

function collectGraphQLFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...collectGraphQLFiles(fullPath))
    } else if (
      entry.isFile() &&
      FILE_EXTENSIONS.some(extension => entry.name.endsWith(extension))
    ) {
      files.push(fullPath)
    }
  }

  return files
}

module.exports = async function loadSchemaFiles(pointer, options) {
  const cwd = options.cwd || process.cwd()
  const wildcardIndex = pointer.search(/[*?[\]{}]/)
  let files

  if (wildcardIndex === -1) {
    files = [path.resolve(cwd, pointer)]
  } else {
    const staticPrefix = pointer.slice(0, wildcardIndex)
    const baseDir = path.resolve(
      cwd,
      staticPrefix.endsWith('/') || staticPrefix.endsWith(path.sep)
        ? staticPrefix
        : path.dirname(staticPrefix),
    )
    files = collectGraphQLFiles(baseDir)
  }

  const relativePath = file =>
    path.relative(cwd, file).split(path.sep).join('/')

  files.sort((left, right) => {
    const leftPath = relativePath(left)
    const rightPath = relativePath(right)
    return leftPath < rightPath ? -1 : leftPath > rightPath ? 1 : 0
  })

  const definitions = files.flatMap(file => {
    const rawSDL = fs.readFileSync(file, 'utf8')
    return parse(new Source(rawSDL, relativePath(file))).definitions
  })

  return {
    document: {
      kind: Kind.DOCUMENT,
      definitions,
    },
  }
}

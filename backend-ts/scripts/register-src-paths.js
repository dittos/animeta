// Development-only preload: resolves `src/...` imports against dist so
// `tsc --watch` output can run without rewriting after every emit.
const path = require('path')
const Module = require('module')

const distDir = path.resolve(__dirname, '../dist')
const originalResolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request === 'src' || request.startsWith('src/')) {
    return originalResolveFilename.call(this, path.join(distDir, request.slice(4)), parent, isMain, options)
  }
  return originalResolveFilename.call(this, request, parent, isMain, options)
}

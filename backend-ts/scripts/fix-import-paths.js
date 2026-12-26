// Rewrites `src/...` import paths in compiled JS to relative paths so the
// built output can run with plain `node dist/main.js`.
const fs = require('fs')
const path = require('path')

const distDir = path.resolve(__dirname, '../dist')

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullpath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(fullpath)
    } else if (entry.isFile() && fullpath.endsWith('.js')) {
      rewriteFile(fullpath)
    }
  }
}

function rewriteFile(file) {
  const original = fs.readFileSync(file, 'utf-8')
  const rewritten = original.replace(/require\((["'])src\/([^"']+)\1\)/g, (match, quote, target) => {
    const targetPath = path.resolve(distDir, target)
    let relative = path.relative(path.dirname(file), targetPath).replace(/\\/g, '/')
    if (!relative.startsWith('.')) relative = './' + relative
    return `require(${quote}${relative}${quote})`
  })
  if (rewritten !== original) {
    fs.writeFileSync(file, rewritten)
  }
}

walk(distDir)

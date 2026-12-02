const { test } = require('node:test')
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')

// macOS and Windows resolve './water' to Water.tsx when both Water.tsx and water/ exist, so a
// tree that builds on Linux fails typecheck, tests and build there.
test('no two tracked source modules share an import specifier on a case-insensitive filesystem', () => {
  const files = execFileSync('git', ['ls-files', 'src', 'scripts', 'tests'], { encoding: 'utf8' }).split('\n').filter(Boolean)
  const seen = new Map()
  const clashes = new Set()
  const note = (specifier, path) => {
    const key = specifier.toLowerCase()
    const prev = seen.get(key)
    if (prev && prev !== path) clashes.add([prev, path].sort().join(' <-> '))
    else seen.set(key, path)
  }
  for (const f of files) {
    note(f.replace(/\.(tsx?|mjs|cjs|js)$/, ''), f)
    const parts = f.split('/')
    for (let i = 1; i < parts.length; i++) note(parts.slice(0, i).join('/'), parts.slice(0, i).join('/') + '/')
  }
  assert.deepEqual([...clashes], [])
})

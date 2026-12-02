const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const source = fs.readFileSync('src/walk/escape.ts', 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
const context = { exports: {} }
vm.runInNewContext(js, context)
const { escapes, openStart } = context.exports

// a peristyle house: 20 m square of solid wings (4 m deep) around an open 12 m court, centred on the origin
const house = (x, z) => Math.abs(x) <= 10 && Math.abs(z) <= 10 && !(Math.abs(x) < 6 && Math.abs(z) < 6)

test('a spot sealed inside a courtyard does not escape', () => {
  assert.equal(escapes(0, 0, house), false)
})

test('a spot in the open street escapes', () => {
  assert.equal(escapes(20, 0, house), true)
})

test('a doorway through one wing lets the court escape', () => {
  const withDoor = (x, z) => house(x, z) && !(x > 0 && Math.abs(z) < 1.2)
  assert.equal(escapes(0, 0, withDoor), true)
})

test('openStart moves a sealed-in walker to the nearest open spot outside the house', () => {
  const spot = openStart(0, 0, house)
  assert.ok(spot)
  const [x, z] = spot
  assert.equal(house(x, z), false)
  assert.ok(Math.max(Math.abs(x), Math.abs(z)) > 10, `expected outside the house, got ${x.toFixed(1)}, ${z.toFixed(1)}`)
  assert.ok(Math.hypot(x, z) < 16, 'should be the nearest open ground, not far away')
})

test('openStart keeps a spot that is already open', () => {
  assert.deepEqual([...openStart(20, 3, house)], [20, 3])
})

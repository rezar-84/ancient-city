const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const THREE = require('three')

function loadTs(filePath, requireFn = require, globals = {}) {
  const code = ts.transpileModule(
    fs.readFileSync(filePath, 'utf8').replaceAll('import.meta.env.DEV', 'false'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } },
  ).outputText
  const mod = { exports: {} }
  const context = { exports: mod.exports, module: mod, require: requireFn, ...globals }
  vm.runInNewContext(code, context, { filename: filePath })
  return mod.exports
}

function createPostFXHarness() {
  const slots = []
  const effects = []
  let cursor = 0
  let dirty = false
  let frameCallback = null
  let framePriority = 0

  const depsChanged = (prev, next) =>
    !prev || !next || prev.length !== next.length || next.some((v, i) => !Object.is(v, prev[i]))

  const react = {
    useMemo(factory, deps) {
      const idx = cursor++
      const slot = slots[idx]
      if (!slot || depsChanged(slot.deps, deps)) {
        slots[idx] = { value: factory(), deps }
      }
      return slots[idx].value
    },
    useCallback(fn, deps) {
      return react.useMemo(() => fn, deps)
    },
    useRef(initial) {
      const idx = cursor++
      if (!slots[idx]) slots[idx] = { current: initial }
      return slots[idx]
    },
    useState(initial) {
      const idx = cursor++
      if (!slots[idx]) {
        slots[idx] = { value: typeof initial === 'function' ? initial() : initial }
      }
      const setState = (next) => {
        const value = typeof next === 'function' ? next(slots[idx].value) : next
        if (!Object.is(slots[idx].value, value)) {
          slots[idx].value = value
          dirty = true
        }
      }
      return [slots[idx].value, setState]
    },
    useEffect(create, deps) {
      const idx = cursor++
      const prev = slots[idx]
      const changed = !prev || depsChanged(prev.deps, deps)
      const entry = prev ?? { deps, create, cleanup: undefined, pending: true }
      entry.create = create
      if (changed) {
        entry.deps = deps
        entry.pending = true
      }
      slots[idx] = entry
      if (!effects.includes(entry)) effects.push(entry)
    },
    useLayoutEffect(create, deps) {
      react.useEffect(create, deps)
    },
  }

  let canvasWidth = 1280
  let canvasHeight = 800
  const dpr = 2
  const gl = {
    autoClear: true,
    toneMapping: THREE.ACESFilmicToneMapping,
    getSize(target) {
      return target.set(canvasWidth, canvasHeight)
    },
    setSize(width, height) {
      canvasWidth = width
      canvasHeight = height
    },
    getDrawingBufferSize(target) {
      return target.set(Math.round(canvasWidth * dpr), Math.round(canvasHeight * dpr))
    },
    getPixelRatio() {
      return dpr
    },
    getContext() {
      return { getContextAttributes: () => ({ alpha: true }) }
    },
  }

  const threeState = {
    gl,
    scene: { isScene: true },
    camera: { isCamera: true },
    size: { width: canvasWidth, height: canvasHeight },
    viewport: { dpr },
  }

  const composers = []
  const renderedFrames = []

  class PassDouble {
    constructor(name) {
      this.name = name
      this.enabled = true
      this.disposed = false
      this.renders = 0
    }
    render() {
      this.renders += 1
    }
    setSize() {}
    dispose() {
      this.disposed = true
    }
  }

  class RenderPass extends PassDouble {
    constructor(scene, camera) {
      super('RenderPass')
      this.scene = scene
      this.camera = camera
    }
  }

  class EffectPass extends PassDouble {
    constructor(camera, ...effectsList) {
      super('EffectPass')
      this.camera = camera
      this.effects = effectsList
    }
  }

  class N8AOPostPass extends PassDouble {
    constructor(scene, camera, width, height) {
      super('N8AOPostPass')
      this.scene = scene
      this.camera = camera
      this.width = width
      this.height = height
      this.configuration = {}
    }
    setQualityMode(mode) {
      this.qualityMode = mode
    }
    setSize(width, height) {
      this.width = width
      this.height = height
    }
  }

  class EffectComposer {
    constructor(renderer, options) {
      this.renderer = renderer
      this.options = options
      this.passes = []
      this.disposed = false
      this.inputBuffer = { width: 0, height: 0 }
      composers.push(this)
      if (renderer) {
        // Matches postprocessing's EffectComposer.setRenderer: disables autoClear and does not restore it on dispose().
        renderer.autoClear = false
        const s = renderer.getSize(new THREE.Vector2())
        this.setSize(s.x, s.y, false)
      }
    }
    addPass(pass) {
      this.passes.push(pass)
    }
    setSize(width, height, updateStyle) {
      if (!this.renderer) return
      const cur = this.renderer.getSize(new THREE.Vector2())
      const w = width ?? cur.x
      const h = height ?? cur.y
      if (cur.x !== w || cur.y !== h) this.renderer.setSize(w, h, updateStyle)
      const db = this.renderer.getDrawingBufferSize(new THREE.Vector2())
      this.inputBuffer.width = db.x
      this.inputBuffer.height = db.y
      for (const pass of this.passes) pass.setSize(db.x, db.y)
    }
    render(dt) {
      const activePasses = []
      for (const pass of this.passes) {
        if (pass.enabled && !pass.disposed) {
          pass.render(this.renderer, dt)
          activePasses.push(pass.name)
        }
      }
      renderedFrames.push({
        composer: this,
        disposed: this.disposed,
        livePasses: activePasses.length,
        passNames: activePasses,
      })
    }
    dispose() {
      // Matches postprocessing's EffectComposer.dispose: disposes every pass and clears this.passes.
      for (const pass of this.passes) pass.dispose()
      this.passes = []
      this.disposed = true
    }
  }

  const capturePipeline = { render: null, busy: false }

  const { default: PostFX } = loadTs('src/scene/PostFX.tsx', (id) => {
    if (id === 'react') return react
    if (id === '@react-three/fiber') {
      return {
        useThree: (selector) => (selector ? selector(threeState) : threeState),
        useFrame: (cb, priority = 0) => {
          frameCallback = cb
          framePriority = priority
        },
      }
    }
    if (id === 'three') return THREE
    if (id === 'postprocessing') {
      return {
        EffectComposer,
        RenderPass,
        EffectPass,
        SMAAEffect: class SMAAEffect { constructor(opts) { this.opts = opts } },
        SMAAPreset: { LOW: 0, MEDIUM: 1, HIGH: 2, ULTRA: 3 },
        ToneMappingEffect: class ToneMappingEffect { constructor(opts) { this.opts = opts } },
        ToneMappingMode: { ACES_FILMIC: 7 },
      }
    }
    if (id === 'n8ao') return { N8AOPostPass }
    if (id === './captureRenders') return { capturePipeline }
    return require(id)
  })

  function renderComponent() {
    cursor = 0
    PostFX()
  }

  function runPendingEffects() {
    for (const entry of effects) {
      if (!entry.pending) continue
      if (typeof entry.cleanup === 'function') {
        const prevCleanup = entry.cleanup
        entry.cleanup = undefined
        prevCleanup()
      }
      entry.pending = false
      entry.cleanup = entry.create()
    }
  }

  function cleanupEffects() {
    for (const entry of effects) {
      if (typeof entry.cleanup === 'function') {
        const fn = entry.cleanup
        entry.cleanup = undefined
        fn()
      }
    }
  }

  function remountEffects() {
    for (const entry of effects) {
      entry.pending = false
      entry.cleanup = entry.create()
    }
  }

  function flushDirtyRenders() {
    let guard = 0
    while (dirty && guard++ < 10) {
      dirty = false
      renderComponent()
      runPendingEffects()
    }
  }

  return {
    gl,
    capturePipeline,
    composers,
    renderedFrames,
    getFramePriority: () => framePriority,
    render: renderComponent,
    setupEffects: runPendingEffects,
    cleanupEffects,
    remountEffects,
    flushDirtyRenders,
    runFrame(dt = 1 / 60) {
      assert.equal(typeof frameCallback, 'function', 'PostFX registers a useFrame callback')
      frameCallback(threeState, dt)
    },
  }
}

test('PostFX survives React StrictMode effect setup-cleanup-setup with live passes and restores renderer state on unmount', () => {
  const h = createPostFXHarness()
  assert.equal(h.gl.autoClear, true)
  assert.equal(h.gl.toneMapping, THREE.ACESFilmicToneMapping)

  // StrictMode mount: render -> effect setup -> simulated cleanup -> simulated second setup
  h.render()
  h.setupEffects()
  h.cleanupEffects()
  h.remountEffects()
  h.flushDirtyRenders()

  // Frame loop after StrictMode remount must render live passes, not an empty disposed composer
  h.runFrame(1 / 60)
  assert.equal(h.getFramePriority(), 1)
  assert.equal(h.gl.toneMapping, THREE.NoToneMapping)
  assert.equal(typeof h.capturePipeline.render, 'function')
  assert.equal(h.renderedFrames.length, 1)
  assert.equal(h.renderedFrames[0].disposed, false, 'useFrame must render a live composer after StrictMode remount')
  assert.deepEqual(
    h.renderedFrames[0].passNames,
    ['RenderPass', 'N8AOPostPass', 'EffectPass'],
    'second StrictMode setup must render all live passes instead of a blank canvas',
  )

  // Capture helper must also target the live composer
  h.capturePipeline.render()
  assert.equal(h.renderedFrames.length, 2)
  assert.equal(h.renderedFrames[1].disposed, false)
  assert.deepEqual(h.renderedFrames[1].passNames, ['RenderPass', 'N8AOPostPass', 'EffectPass'])

  // Final unmount restores renderer autoClear, toneMapping, and capturePipeline, disposing every composer
  h.cleanupEffects()
  assert.equal(h.capturePipeline.render, null)
  assert.equal(h.gl.toneMapping, THREE.ACESFilmicToneMapping)
  assert.equal(h.gl.autoClear, true, 'renderer autoClear must be restored on final unmount')
  assert.ok(h.composers.length > 0 && h.composers.every((c) => c.disposed), 'every composer is disposed on final unmount')
})

test('PostFX restores renderer autoClear and toneMapping on unmount', () => {
  const h = createPostFXHarness()

  h.render()
  h.setupEffects()
  h.flushDirtyRenders()
  h.runFrame(1 / 60)

  assert.equal(h.renderedFrames[0].livePasses, 3)
  assert.equal(h.gl.autoClear, false)
  assert.equal(h.gl.toneMapping, THREE.NoToneMapping)

  h.cleanupEffects()
  assert.equal(h.capturePipeline.render, null)
  assert.equal(h.gl.toneMapping, THREE.ACESFilmicToneMapping)
  assert.equal(h.gl.autoClear, true, 'renderer autoClear must be restored when PostFX unmounts')
  assert.ok(h.composers.length > 0 && h.composers.every((c) => c.disposed))
})

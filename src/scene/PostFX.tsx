import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer, EffectPass, RenderPass, SMAAEffect, SMAAPreset, ToneMappingEffect, ToneMappingMode } from 'postprocessing'
import { N8AOPostPass } from 'n8ao'
import { capturePipeline } from './captureRenders'

/** High tier only: half-res N8AO (contact shadows in corners, colonnades, between houses) + SMAA + ACES.
 * Takes over rendering while mounted (useFrame priority 1); unmount to fall back to the plain MSAA canvas. */
export default function PostFX() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const dpr = useThree((s) => s.viewport.dpr)
  const composerRef = useRef<EffectComposer | null>(null)
  const bufRef = useRef(new THREE.Vector2())

  useLayoutEffect(() => {
    const previousAutoClear = gl.autoClear
    const previousToneMapping = gl.toneMapping
    const composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 0 })
    composer.addPass(new RenderPass(scene, camera))
    const ao = new N8AOPostPass(scene, camera, 1, 1)
    ao.setQualityMode('Low')
    Object.assign(ao.configuration, { aoRadius: 2, distanceFalloff: 1.2, intensity: 1.25, halfRes: true, depthAwareUpsampling: true, gammaCorrection: false })
    ao.configuration.color = new THREE.Color('#252932')
    composer.addPass(ao)
    composer.addPass(new EffectPass(camera, new SMAAEffect({ preset: SMAAPreset.HIGH }), new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })))
    composerRef.current = composer
    gl.toneMapping = THREE.NoToneMapping
    const renderCapture = () => {
      const captureSize = gl.getSize(new THREE.Vector2())
      composer.setSize(captureSize.x, captureSize.y, false)
      composer.render(0)
    }
    capturePipeline.render = renderCapture
    return () => {
      if (capturePipeline.render === renderCapture) capturePipeline.render = null
      if (composerRef.current === composer) composerRef.current = null
      gl.autoClear = previousAutoClear
      gl.toneMapping = previousToneMapping
      composer.dispose()
    }
  }, [gl, scene, camera])

  useLayoutEffect(() => {
    composerRef.current?.setSize(size.width, size.height, false)
  }, [size, dpr, gl, scene, camera])

  useFrame((_, dt) => {
    const composer = composerRef.current
    // keep the composer's buffers in step with the canvas (AdaptiveDpr / PerformanceMonitor change the pixel ratio)
    if (!composer || capturePipeline.busy) return
    const buf = bufRef.current
    gl.getDrawingBufferSize(buf)
    if (composer.inputBuffer.width !== buf.x || composer.inputBuffer.height !== buf.y) composer.setSize(size.width, size.height, false)
    composer.render(dt)
  }, 1)

  return null
}

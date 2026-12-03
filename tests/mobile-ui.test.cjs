const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const read = (rel) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')

test('Intro uses a wrapping top bar instead of overlapping absolute left/right clusters', () => {
  const src = read('src/ui/Intro.tsx')
  assert.doesNotMatch(src, /absolute left-3 top-\[max\(0\.75rem/, 'Intro city switcher must not be independently absolute-positioned opposite right controls')
  assert.match(src, /flex-wrap/, 'Intro top bar should wrap cleanly on narrow mobile viewports')
})

test('TopBar SoundMenu dismisses on outside click and Escape, and mobile GridToggle hides in tour mode', () => {
  const src = read('src/ui/TopBar.tsx')
  const soundIdx = src.indexOf('export function SoundMenu')
  assert.ok(soundIdx > 0)
  const soundSrc = src.slice(soundIdx)
  assert.match(soundSrc, /pointerdown/, 'SoundMenu must close on outside pointerdown')
  assert.match(soundSrc, /Escape/, 'SoundMenu must close on Escape key')
  assert.match(src, /mode !== 'tour'[\s\S]{0,160}<GridToggle \/>/, 'Mobile GridToggle must be hidden in tour mode')
  assert.doesNotMatch(src, /h-9 w-9 justify-center p-0 text-lg sm:hidden/, 'Mobile menu button must meet 44px touch target (min-h-11 / h-11 w-11)')
})

test('PlanOverlay historic maps button clears mobile GridToggle and safe-area-inset-top', () => {
  const src = read('src/ui/PlanOverlay.tsx')
  assert.doesNotMatch(src, /left-2\.5 top-14 z-10/, 'Historic maps button must not collide with mobile GridToggle at top-14')
  assert.match(src, /env\(safe-area-inset-top\)/, 'Historic maps button must respect safe-area-inset-top')
})

test('LandmarkPanel clears mobile bottom tab bar, respects safe-area-inset-bottom, and marks closed sheet inert', () => {
  const src = read('src/ui/LandmarkPanel.tsx')
  assert.match(src, /z-30/, 'LandmarkPanel bottom sheet must layer cleanly above the z-20 bottom tab bar on mobile')
  assert.match(src, /env\(safe-area-inset-bottom\)/, 'LandmarkPanel must include safe-area-inset-bottom padding')
  assert.match(src, /inert=/, 'Closed LandmarkPanel must set inert so off-screen controls are not keyboard-tabbable')
  assert.doesNotMatch(src, /h-9 w-9 justify-center/, 'LandmarkPanel close button must meet 44px touch target')
})

test('MapAttribution clears mobile bottom tab bar when visible', () => {
  const src = read('src/ui/MapAttribution.tsx')
  assert.match(src, /bottom-\[calc\(max\(0\.625rem,env\(safe-area-inset-bottom\)\)\+/, 'MapAttribution must sit above the mobile bottom tab bar on < sm screens')
})

test('GeoLocate compact notice does not clip off the left edge on mobile', () => {
  const src = read('src/ui/GeoLocate.tsx')
  assert.match(src, /compact \?/, 'GeoLocate notice must align cleanly when rendered in compact mobile grid')
})

test('CharacterSelect bottom bar wraps cleanly on narrow phones', () => {
  const src = read('src/walk/CharacterSelect.tsx')
  assert.match(src, /flex-wrap sm:flex-nowrap|flex-col[\s\S]{0,80}sm:flex-row/, 'CharacterSelect chosen-character bar must wrap/stack on mobile so bio text is readable')
})

test('Tour overlay has accessible tap targets for progress dots and no duplicate sm:text classes', () => {
  const src = read('src/modes/Tour.tsx')
  assert.doesNotMatch(src, /sm:text-xl text-white[\s\S]{0,60}sm:text-\[26px\]/, 'Tour caption should not declare conflicting sm:text-* sizes')
  assert.match(src, /py-2/, 'Tour progress dots should have generous vertical touch padding')
})

test('ARViewer respects mobile safe-area insets and 44px close target', () => {
  const src = read('src/ar/ARViewer.tsx')
  assert.match(src, /env\(safe-area-inset-top\)/, 'ARViewer header must respect safe-area-inset-top')
  assert.match(src, /env\(safe-area-inset-bottom\)/, 'ARViewer footer must respect safe-area-inset-bottom')
  assert.match(src, /h-11 w-11|min-h-11/, 'ARViewer close button must meet 44px touch target')
})

test('index.css uses dynamic viewport height (100dvh) and touch-action manipulation for mobile', () => {
  const src = read('src/index.css')
  assert.match(src, /100dvh/, 'Root layout should use 100dvh to avoid iOS Safari address-bar clipping')
  assert.match(src, /touch-action:\s*manipulation/, 'Buttons should set touch-action: manipulation to remove mobile tap delay')
})

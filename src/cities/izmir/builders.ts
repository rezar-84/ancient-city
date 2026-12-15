import * as THREE from 'three'
import { Building, arch, column } from '../../scene/materials'

// Illustrative forms and spacing only. Keep the shared masonry and shadow pipeline.
function settlement() {
  const b = new Building('Settlement')
  for (let i = 0; i < 9; i++) {
    const x = (i % 3 - 1) * 10 + 2 * Math.sin(i), z = (Math.floor(i / 3) - 1) * 11
    b.box('plaster', 6, 4, 7, x, 1, z)
    b.box('bronze', 1.2, 2, 0.2, x, 1, z + 3.5)
    b.box('ground', 7, 0.5, 8, x, 3.2, z)
    for (let j = -2; j <= 2; j++) b.box('bronze', 0.16, 0.2, 8.3, x + j, 2.9, z)
  }
  return b.finish()
}

function fortress() {
  const b = new Building('Pagos')
  for (const x of [-30, 0, 30]) {
    b.add('limestone', new THREE.CylinderGeometry(6, 8, 24, 12), { x, y: 3, z: 0 })
    for (let j = 0; j < 12; j++) {
      const a = j * Math.PI / 6
      b.box('travertine', 1.5, 1.6, 1, x + 5.4 * Math.sin(a), 15.8, 5.4 * Math.cos(a), a)
    }
  }
  b.box('limestone', 60, 21, 4, 0, 0)
  for (let i = -15; i <= 15; i++) b.box('travertine', 1, 1.4, 2, i * 2, 11)
  return b.finish()
}

function inn() {
  const b = new Building('Han')
  b.foundation(50, 50)
  for (const side of [-1, 1]) {
    b.box('plaster', 50, 9, 8, 0, 4.5, side * 21)
    b.box('roofTile', 51, 1, 9, 0, 9, side * 21)
    b.box('plaster', 8, 9, 34, side * 21, 4.5)
    b.box('roofTile', 9, 1, 34, side * 21, 9)
    for (let i = -3; i <= 3; i++) {
      for (const y of [0, 4.5]) {
        b.add('travertine', arch(4, 4.5, 1, 0.5), { x: i * 5, y, z: side * 15 })
        b.add('travertine', arch(4, 4.5, 1, 0.5), { x: side * 15, y, z: i * 5, ry: Math.PI / 2 })
        b.box('bronze', 1.6, 2, 0.2, i * 5, y + 2, side * 25)
      }
    }
  }
  return b.finish()
}

function clock() {
  const b = new Building('Konak')
  for (const [r, h, y] of [[6, 1, 0], [3, 6, 3.5], [3.5, 0.6, 6.5], [2, 10, 11.5],
    [2.8, 1, 16.5], [2.4, 4, 19], [2.8, 0.6, 21], [1.5, 3, 22.5]]) {
    b.add('travertine', new THREE.CylinderGeometry(r, r, h, 8), { x: 0, y, z: 0, ry: Math.PI / 8 })
  }
  b.add('bronze', new THREE.ConeGeometry(2, 1, 8), { x: 0, y: 24.5, z: 0 })
  for (let i = 0; i < 4; i++) {
    const ry = i * Math.PI / 2, x = Math.sin(ry), z = Math.cos(ry)
    for (const side of [-1, 1]) {
      b.add('marble', column(5, 0.22), { x: x * 4 + side * z, y: 0.5, z: z * 4 - side * x })
    }
    b.add('bronze', new THREE.ConeGeometry(2, 1, 8), { x: x * 4, y: 6, z: z * 4 })
    b.add('marble', new THREE.CylinderGeometry(1, 1, 0.2, 32).rotateX(Math.PI / 2), { x: x * 2.25, y: 19, z: z * 2.25, ry })
    b.box('bronze', 0.12, 0.9, 0.1, x * 2.4, 19.4, z * 2.4, ry)
    b.box('bronze', 1, 0.12, 0.1, x * 2.4 + z * 0.45, 19, z * 2.4 - x * 0.45, ry)
  }
  return b.finish()
}

function skyline() {
  const b = new Building('Bayraklı')
  for (const x of [-46, 46]) {
    for (let i = 0; i < 40; i++) {
      const w = 32 + 9 * Math.sin(i / 13)
      b.box('bronze', w, 5, 32, x, i * 5 + 2.5)
      b.box('marble', w + 1, 0.45, 33, x, i * 5 + 5)
      for (const side of [-1, 1]) b.box('plaster', 2, 5, 34, x + side * w / 2, i * 5 + 2.5)
    }
  }
  const group = b.finish()
  // Cool glazing behind the pale horizontal bands.
  const glass = group.getObjectByName('bronze') as THREE.Mesh
  const colors = glass.geometry.getAttribute('color')
  for (let i = 0; i < colors.count; i++) colors.setXYZ(i, 0.34, 1.35, 2.9)
  return group
}

function park(future: boolean) {
  const b = new Building('Park')
  b.foundation(86, 130)
  b.box('ground', 86, 0.3, 130)
  if (future) b.box('water', 14, 0.4, 130)
  for (const side of [-1, 1]) {
    b.box('travertine', 5, 0.5, 130, side * 12)
    for (let i = -5; i <= 5; i++) {
      const x = side * (29 + 5 * Math.sin(i)), z = i * 11
      b.box('bronze', 1, 6, 1, x, 3, z)
      const crown = new THREE.SphereGeometry(4 + Math.cos(i), 12, 8).scale(1, 1.35, 1)
      b.add('plaster', crown, { x, y: 7, z })
    }
    if (future) {
      for (let i = -4; i <= 4; i++) {
        b.box('marble', 0.6, 6, 0.6, side * 16, 3, i * 12)
        b.add('bronze', new THREE.BoxGeometry(10, 0.4, 11).rotateZ(side * 0.2), { x: side * 12, y: 6, z: i * 12 })
      }
    }
  }
  if (future) {
    for (const z of [-36, 0, 36]) {
      b.box('marble', 28, 0.6, 5, 0, 0.75, z)
      for (const edge of [z - 2.4, z + 2.4]) {
        b.box('bronze', 28, 0.12, 0.12, 0, 2, edge)
        for (let x = -14; x <= 14; x += 2) b.box('bronze', 0.12, 1, 0.12, x, 1.5, edge)
      }
    }
  } else {
    b.add('travertine', new THREE.CylinderGeometry(14, 14, 8, 32), { x: 0, y: 4, z: 0 })
    b.add('roofTile', new THREE.ConeGeometry(16, 4, 32), { x: 0, y: 10, z: 0 })
  }
  const group = b.finish()
  const foliage = group.getObjectByName('plaster') as THREE.Mesh
  const colors = foliage.geometry.getAttribute('color')
  for (let i = 0; i < colors.count; i++) colors.setXYZ(i, 0.13, 0.37, 0.13)
  return group
}

export const builders = { settlement, fortress, inn, clock, skyline, gardens: () => park(false), river: () => park(true) }

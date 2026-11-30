/**
 * Start-position safety for walk mode. A spot can be free of walls yet sealed in, e.g. the open court
 * of a peristyle house whose four wings have no doorway. These helpers flood-fill the walkable grid
 * around a spot and, if it is an enclosed pocket, find the nearest spot that reaches open ground.
 */

export type Blocked = (x: number, z: number) => boolean

/**
 * True if a walker at (x, z) can get at least `reach` metres away. Breadth-first search on a
 * `cell`-metre grid, so gaps narrower than one cell count as closed.
 */
export function escapes(x: number, z: number, blocked: Blocked, reach = 30, cell = 1.25): boolean {
  if (blocked(x, z)) return false
  const n = Math.ceil(reach / cell) + 1
  const seen = new Set<number>()
  const key = (i: number, j: number) => (i + n) * (2 * n + 1) + (j + n)
  const queue: Array<[number, number]> = [[0, 0]]
  seen.add(key(0, 0))
  for (let q = 0; q < queue.length; q++) {
    const [i, j] = queue[q]
    if (Math.hypot(i, j) * cell >= reach) return true
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj, k = key(a, b)
      if (seen.has(k)) continue
      seen.add(k)
      if (!blocked(x + a * cell, z + b * cell)) queue.push([a, b])
    }
  }
  return false
}

/**
 * Nearest spot to (x, z), searching outward in rings, that is not blocked and passes `ok`
 * (by default: escapes the surrounding pocket). Returns the start itself when it is already fine,
 * or null if nothing within `maxR` metres qualifies.
 */
export function openStart(x: number, z: number, blocked: Blocked, ok: (x: number, z: number) => boolean = (a, b) => escapes(a, b, blocked), maxR = 80): [number, number] | null {
  if (!blocked(x, z) && ok(x, z)) return [x, z]
  for (let r = 1.5; r <= maxR; r += 1.5) {
    const steps = Math.max(12, Math.ceil((2 * Math.PI * r) / 1.5))
    for (let s = 0; s < steps; s++) {
      const a = (s / steps) * Math.PI * 2
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r
      if (!blocked(px, pz) && ok(px, pz)) return [px, pz]
    }
  }
  return null
}

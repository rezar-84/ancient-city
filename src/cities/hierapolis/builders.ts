import type { PackBuilder } from '../types'
import {
  createFrontinusGate,
  createByzantineGate,
  type FrontinusGateOptions,
  type ByzantineGateOptions,
} from '../../scene/generators/gate'
import { createMartyrium, type MartyriumOptions } from '../../scene/generators/martyrium'

/** Hierapolis-specific monument builders registered via CityPack.builders. */
export const hierapolisBuilders: Record<string, PackBuilder> = {
  frontinusGate: (o) => createFrontinusGate(o as FrontinusGateOptions),
  byzantineGate: (o) => createByzantineGate(o as ByzantineGateOptions),
  martyrium: (o) => createMartyrium(o as MartyriumOptions),
}

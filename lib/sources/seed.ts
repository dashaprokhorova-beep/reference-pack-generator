import { SeedReference, STYLE_CATEGORIES } from '../types'
import anime2d from './seed-packs/anime-2d.json'
import animation3d from './seed-packs/3d-animation.json'
import artStyles from './seed-packs/art-styles.json'
import realistic from './seed-packs/realistic.json'
import stylized from './seed-packs/stylized.json'
import generic from './seed-packs/generic.json'

const SEED_PACKS: Record<string, SeedReference[]> = {
  'anime-2d': anime2d,
  '3d-animation': animation3d,
  'art-styles': artStyles,
  'realistic': realistic,
  'stylized': stylized,
  'generic': generic,
}

export function getSeedReferences(style: string): SeedReference[] {
  const category = STYLE_CATEGORIES[style] || 'generic'
  const categoryRefs = SEED_PACKS[category] || []
  const genericRefs = SEED_PACKS['generic'] || []
  
  // Combine category-specific + generic references
  return [...categoryRefs, ...genericRefs]
}

export function getAvailableCategories(): string[] {
  return Object.keys(SEED_PACKS)
}

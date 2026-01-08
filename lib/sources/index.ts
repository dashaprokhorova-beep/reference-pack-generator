import { Reference, SeedReference } from '../types'
import { getSeedReferences } from './seed'
import { searchGoogleImages, buildSearchQuery, isGoogleConfigured } from './google'
import { dedupeByUrl } from '../utils/dedupe'

export interface FetchOptions {
  style: string
  customKeywords?: string
  brief?: string
  limit?: number
}

export async function fetchReferences(options: FetchOptions): Promise<Reference[]> {
  const { style, customKeywords, brief, limit = 60 } = options
  
  let allRefs: SeedReference[] = []
  let source = 'seed'
  
  // Try Google CSE first if configured
  if (isGoogleConfigured()) {
    console.log('Using Google CSE for image search')
    const query = buildSearchQuery(style, customKeywords, brief)
    console.log('Search query:', query)
    
    try {
      const googleRefs = await searchGoogleImages(query, limit)
      console.log(`Google returned ${googleRefs.length} images`)
      
      if (googleRefs.length > 0) {
        allRefs = googleRefs
        source = 'google'
      }
    } catch (error) {
      console.error('Google CSE failed, falling back to seed:', error)
    }
  }
  
  // Fallback to seed if Google didn't work or isn't configured
  if (allRefs.length < 20) {
    console.log('Using seed references as fallback/supplement')
    const seedRefs = getSeedReferences(style)
    allRefs = [...allRefs, ...seedRefs]
    if (source === 'seed') {
      source = 'seed'
    } else {
      source = 'google+seed'
    }
  }
  
  // Convert to Reference format with hero marking
  const references: Reference[] = allRefs.map((ref: SeedReference, index: number) => ({
    ...ref,
    source,
    isHero: index < 10, // First 10 are heroes
  }))
  
  // Dedupe by URL
  const uniqueRefs = dedupeByUrl(references)
  
  // Limit results
  return uniqueRefs.slice(0, limit)
}

import { Reference } from '../types'

export function dedupeByUrl(references: Reference[]): Reference[] {
  const seen = new Set<string>()
  const result: Reference[] = []
  
  for (const ref of references) {
    // Normalize URL for comparison
    const normalizedUrl = ref.url.toLowerCase().trim()
    
    if (!seen.has(normalizedUrl)) {
      seen.add(normalizedUrl)
      result.push(ref)
    }
  }
  
  return result
}

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

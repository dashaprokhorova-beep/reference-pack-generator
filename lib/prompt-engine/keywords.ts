import { Reference } from '../types'

// Common stop words to filter out
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
  'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought',
  'used', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it',
  'we', 'they', 'what', 'which', 'who', 'whom', 'whose', 'where', 'when',
  'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most',
  'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
  'so', 'than', 'too', 'very', 'just', 'also', 'now', 'here', 'there',
  'image', 'photo', 'picture', 'stock', 'free', 'download', 'hd', 'wallpaper',
  'background', 'images', 'photos', 'pictures', 'png', 'jpg', 'jpeg', 'gif',
  'http', 'https', 'www', 'com', 'org', 'net', 'html', 'htm', 'pixel',
  'pixels', 'resolution', 'size', 'file', 'files', 'uploaded', 'upload'
])

// Valuable art/design keywords to prioritize
const VALUABLE_KEYWORDS = new Set([
  'art', 'illustration', 'character', 'design', 'concept', 'digital',
  'fantasy', 'anime', 'manga', 'cartoon', 'realistic', 'stylized',
  'portrait', 'landscape', 'scene', 'environment', 'lighting', 'color',
  'vibrant', 'dark', 'bright', 'moody', 'dramatic', 'soft', 'hard',
  'neon', 'glow', 'shadow', 'contrast', 'saturated', 'pastel', 'muted',
  'cyberpunk', 'futuristic', 'retro', 'vintage', 'modern', 'classic',
  'magical', 'mystical', 'ethereal', 'dreamy', 'surreal', 'abstract',
  'detailed', 'intricate', 'minimalist', 'complex', 'simple', 'clean',
  'warrior', 'hero', 'villain', 'monster', 'creature', 'robot', 'mech',
  'forest', 'city', 'ocean', 'mountain', 'space', 'castle', 'ruins',
  'action', 'dynamic', 'static', 'pose', 'expression', 'emotion',
  'cinematic', 'epic', 'atmospheric', 'ambient', 'mood', 'tone',
  '3d', '2d', 'render', 'painted', 'drawn', 'sketch', 'lineart',
  'watercolor', 'oil', 'acrylic', 'gouache', 'ink', 'pencil',
  'cel', 'shading', 'cel-shading', 'flat', 'gradient', 'textured'
])

export function extractKeywords(references: Reference[]): string[] {
  const keywordCounts = new Map<string, number>()
  
  for (const ref of references) {
    // Extract from title
    if (ref.title) {
      extractFromText(ref.title, keywordCounts)
    }
    
    // Extract from description
    if (ref.description) {
      extractFromText(ref.description, keywordCounts)
    }
    
    // Extract from URL path
    extractFromUrl(ref.url, keywordCounts)
  }
  
  // Sort by count and filter
  const sorted = Array.from(keywordCounts.entries())
    .filter(([word, count]) => count >= 2 || VALUABLE_KEYWORDS.has(word))
    .sort((a, b) => {
      // Prioritize valuable keywords
      const aValuable = VALUABLE_KEYWORDS.has(a[0]) ? 1 : 0
      const bValuable = VALUABLE_KEYWORDS.has(b[0]) ? 1 : 0
      if (aValuable !== bValuable) return bValuable - aValuable
      return b[1] - a[1]
    })
    .map(([word]) => word)
  
  // Return top 15 keywords
  return sorted.slice(0, 15)
}

function extractFromText(text: string, counts: Map<string, number>): void {
  // Normalize and split
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length >= 3 && word.length <= 20)
    .filter(word => !STOP_WORDS.has(word))
    .filter(word => !/^\d+$/.test(word)) // No pure numbers
  
  for (const word of words) {
    counts.set(word, (counts.get(word) || 0) + 1)
  }
}

function extractFromUrl(url: string, counts: Map<string, number>): void {
  try {
    const parsed = new URL(url)
    // Extract from pathname
    const pathParts = parsed.pathname
      .split(/[\/\-_.]/)
      .filter(part => part.length >= 3 && part.length <= 20)
      .filter(part => !/^\d+$/.test(part))
    
    for (const part of pathParts) {
      const word = part.toLowerCase()
      if (!STOP_WORDS.has(word)) {
        counts.set(word, (counts.get(word) || 0) + 0.5) // Lower weight for URL parts
      }
    }
  } catch {
    // Invalid URL, skip
  }
}

// Combine user keywords with extracted keywords
export function mergeKeywords(
  userKeywords: string | undefined,
  extractedKeywords: string[]
): string[] {
  const result: string[] = []
  
  // User keywords first (highest priority)
  if (userKeywords) {
    const userWords = userKeywords
      .split(/[,;]/)
      .map(w => w.trim().toLowerCase())
      .filter(w => w.length > 0)
    result.push(...userWords)
  }
  
  // Add extracted keywords (avoid duplicates)
  const seen = new Set(result)
  for (const kw of extractedKeywords) {
    if (!seen.has(kw)) {
      seen.add(kw)
      result.push(kw)
    }
  }
  
  return result.slice(0, 20) // Max 20 keywords
}

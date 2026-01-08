import { SeedReference } from '../types'

const GOOGLE_CSE_KEY = process.env.GOOGLE_CSE_KEY
const GOOGLE_CSE_CX = process.env.GOOGLE_CSE_CX

interface GoogleSearchResult {
  items?: Array<{
    title: string
    link: string
    snippet?: string
    image?: {
      contextLink: string
    }
    pagemap?: {
      cse_image?: Array<{ src: string }>
      metatags?: Array<{ 'og:image'?: string }>
    }
  }>
}

export function isGoogleConfigured(): boolean {
  return !!(GOOGLE_CSE_KEY && GOOGLE_CSE_CX)
}

export async function searchGoogleImages(
  query: string,
  count: number = 40
): Promise<SeedReference[]> {
  if (!isGoogleConfigured()) {
    console.log('Google CSE not configured, skipping')
    return []
  }

  const results: SeedReference[] = []
  
  // Google CSE returns max 10 results per request, so we need multiple requests
  // Max 100 results total (10 pages of 10)
  const requestsNeeded = Math.min(Math.ceil(count / 10), 5) // Max 5 requests (50 images)
  
  for (let i = 0; i < requestsNeeded; i++) {
    const startIndex = i * 10 + 1
    
    try {
      const url = new URL('https://www.googleapis.com/customsearch/v1')
      url.searchParams.set('key', GOOGLE_CSE_KEY!)
      url.searchParams.set('cx', GOOGLE_CSE_CX!)
      url.searchParams.set('q', query)
      url.searchParams.set('searchType', 'image')
      url.searchParams.set('num', '10')
      url.searchParams.set('start', startIndex.toString())
      url.searchParams.set('safe', 'active')
      // Prefer larger images
      url.searchParams.set('imgSize', 'large')
      
      const response = await fetch(url.toString())
      
      if (!response.ok) {
        console.error(`Google CSE error: ${response.status}`)
        break
      }
      
      const data: GoogleSearchResult = await response.json()
      
      if (data.items) {
        for (const item of data.items) {
          // Get the best image URL
          const imageUrl = item.link // Direct image link from image search
          
          if (imageUrl && isValidImageUrl(imageUrl)) {
            results.push({
              url: imageUrl,
              title: item.title || 'Reference image',
              description: item.snippet || '',
            })
          }
        }
      }
      
      // Small delay between requests to be nice to the API
      if (i < requestsNeeded - 1) {
        await new Promise(resolve => setTimeout(resolve, 100))
      }
      
    } catch (error) {
      console.error('Google CSE request failed:', error)
      break
    }
  }
  
  return results.slice(0, count)
}

function isValidImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    const isHttps = parsed.protocol === 'https:' || parsed.protocol === 'http:'
    // Check for common image extensions or known image hosts
    const hasImageExtension = /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(url)
    const isImageHost = /(imgur|unsplash|pexels|artstation|deviantart|behance|pinterest|flickr)/i.test(url)
    return isHttps && (hasImageExtension || isImageHost || true) // Accept all for now
  } catch {
    return false
  }
}

// Build search query from style + keywords + brief
// Priority: customKeywords > brief > style (user input first)
export function buildSearchQuery(
  style: string,
  customKeywords?: string,
  brief?: string
): string {
  const parts: string[] = []
  
  // 1. Custom keywords FIRST (most important - user's specific request)
  if (customKeywords && customKeywords.trim()) {
    parts.push(customKeywords.trim())
  }
  
  // 2. Brief second (scene description)
  if (brief && brief.trim()) {
    parts.push(brief.trim())
  }
  
  // 3. Style hint (shorter terms for better Google results)
  const styleQueries: Record<string, string> = {
    'anime': 'anime art',
    'ghibli': 'ghibli style',
    'cartoon': 'cartoon art',
    'pixar': 'pixar 3d',
    'dreamworks': 'dreamworks style',
    'cyberpunk': 'cyberpunk',
    'sci-fi': 'sci-fi art',
    'fantasy': 'fantasy art',
    'photo': 'photography',
    'brand-smm': 'brand photo',
    'voxel': 'voxel art',
    'low-poly': 'low poly',
  }
  
  parts.push(styleQueries[style] || style)
  
  // Keep query under 80 chars for better Google results
  return parts.join(' ').slice(0, 80)
}

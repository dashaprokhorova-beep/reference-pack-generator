// Types for Reference Pack Generator

export interface SeedReference {
  url: string
  title: string
  description: string
}

export interface Reference extends SeedReference {
  source: string
  isHero: boolean
}

export interface Prompt {
  text: string
  type: 'positive' | 'negative'
  order: number
}

export interface GenerationResult {
  id: string
  style: string
  customKeywords: string | null
  brief: string | null
  createdAt: Date
  references: Reference[]
  prompts: Prompt[]
}

// Style categories mapping
export const STYLE_CATEGORIES: Record<string, string> = {
  // Anime/2D
  anime: 'anime-2d',
  ghibli: 'anime-2d',
  cartoon: 'anime-2d',
  // 3D Animation
  pixar: '3d-animation',
  dreamworks: '3d-animation',
  // Art Styles
  cyberpunk: 'art-styles',
  'sci-fi': 'art-styles',
  fantasy: 'art-styles',
  // Realistic
  photo: 'realistic',
  'brand-smm': 'realistic',
  // Stylized
  voxel: 'stylized',
  'low-poly': 'stylized',
}

export const AVAILABLE_STYLES = [
  { id: 'anime', name: 'Anime', category: 'Anime/2D' },
  { id: 'ghibli', name: 'Studio Ghibli', category: 'Anime/2D' },
  { id: 'cartoon', name: 'Cartoon', category: 'Anime/2D' },
  { id: 'pixar', name: 'Pixar', category: '3D Animation' },
  { id: 'dreamworks', name: 'DreamWorks', category: '3D Animation' },
  { id: 'cyberpunk', name: 'Cyberpunk', category: 'Art Styles' },
  { id: 'sci-fi', name: 'Sci-Fi', category: 'Art Styles' },
  { id: 'fantasy', name: 'Fantasy', category: 'Art Styles' },
  { id: 'photo', name: 'Photo Realistic', category: 'Realistic' },
  { id: 'brand-smm', name: 'Brand/SMM', category: 'Realistic' },
  { id: 'voxel', name: 'Voxel', category: 'Stylized' },
  { id: 'low-poly', name: 'Low Poly', category: 'Stylized' },
]

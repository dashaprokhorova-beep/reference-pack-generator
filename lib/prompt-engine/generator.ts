import { Reference, Prompt } from '../types'
import { extractKeywords, mergeKeywords } from './keywords'
import { getStyleDNA, NEGATIVE_PROMPT } from './styleDNA'

export interface GeneratePromptsOptions {
  style: string
  customKeywords?: string
  brief?: string
  references: Reference[]
}

export function generatePrompts(options: GeneratePromptsOptions): Prompt[] {
  const { style, customKeywords, brief, references } = options
  
  // Get style DNA
  const dna = getStyleDNA(style)
  
  // Extract keywords from references
  const extractedKeywords = extractKeywords(references)
  
  // Merge user keywords with extracted
  const allKeywords = mergeKeywords(customKeywords, extractedKeywords)
  
  // Build prompts
  const prompts: Prompt[] = []
  
  // Generate 5 positive prompts (one for each composition)
  const numPrompts = Math.min(5, dna.compositions.length)
  
  for (let i = 0; i < numPrompts; i++) {
    const composition = dna.compositions[i]
    
    // Build prompt parts
    const parts: string[] = []
    
    // 1. Composition (what's in the scene)
    parts.push(composition)
    
    // 2. Style anchors (consistent across all prompts)
    parts.push(dna.anchors.join(', '))
    
    // 3. User keywords (if any)
    if (allKeywords.length > 0) {
      // Pick subset of keywords for variety
      const keywordSubset = selectKeywords(allKeywords, i, 5)
      if (keywordSubset.length > 0) {
        parts.push(keywordSubset.join(', '))
      }
    }
    
    // 4. Brief elements (if provided)
    if (brief) {
      parts.push(brief)
    }
    
    // 5. Style modifiers
    if (dna.modifiers.length > 0) {
      parts.push(dna.modifiers.slice(0, 2).join(', '))
    }
    
    // No Midjourney parameters - user can add them in MJ interface
    
    prompts.push({
      text: parts.join(', '),
      type: 'positive',
      order: i + 1
    })
  }
  
  // Add negative prompt
  prompts.push({
    text: NEGATIVE_PROMPT,
    type: 'negative',
    order: numPrompts + 1
  })
  
  return prompts
}

// Select different keywords for each prompt variation
function selectKeywords(keywords: string[], index: number, count: number): string[] {
  if (keywords.length <= count) {
    return keywords
  }
  
  // Rotate through keywords for variety
  const offset = (index * 2) % keywords.length
  const selected: string[] = []
  
  for (let i = 0; i < count && i < keywords.length; i++) {
    const idx = (offset + i) % keywords.length
    selected.push(keywords[idx])
  }
  
  return selected
}

// Format prompt for display
export function formatPromptForMidjourney(prompt: Prompt): string {
  if (prompt.type === 'negative') {
    return `--no ${prompt.text.replace(/no /g, '').replace(/, /g, ', ')}`
  }
  return prompt.text
}

// Create a copy-ready Midjourney block with hero images + prompt
export function createMidjourneyBlock(
  heroUrls: string[],
  prompt: Prompt,
  negativePrompt: Prompt
): string {
  const lines: string[] = []
  
  // Add hero image URLs (Midjourney can use as reference)
  if (heroUrls.length > 0) {
    lines.push('// Reference images:')
    heroUrls.slice(0, 3).forEach(url => {
      lines.push(url)
    })
    lines.push('')
  }
  
  // Add prompt
  lines.push('// Prompt:')
  lines.push(prompt.text)
  
  // Add negative as --no parameter
  if (negativePrompt) {
    lines.push('')
    lines.push('// Negative (add to prompt):')
    lines.push(formatPromptForMidjourney(negativePrompt))
  }
  
  return lines.join('\n')
}

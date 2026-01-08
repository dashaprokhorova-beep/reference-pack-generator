// OpenRouter API client for image generation

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY

export function isOpenRouterConfigured(): boolean {
  return !!OPENROUTER_API_KEY
}

export interface GenerateImageResult {
  success: boolean
  imageUrl?: string
  error?: string
}

export async function generateImage(prompt: string): Promise<GenerateImageResult> {
  if (!isOpenRouterConfigured()) {
    return { success: false, error: 'OpenRouter API key not configured' }
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://reference-pack-generator.vercel.app',
        'X-Title': 'Reference Pack Generator',
      },
      body: JSON.stringify({
        model: 'openai/dall-e-3',
        prompt: prompt,
        n: 1,
        size: '1024x1024',
        quality: 'standard',
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('OpenRouter error:', errorData)
      return { 
        success: false, 
        error: errorData.error?.message || `API error: ${response.status}` 
      }
    }

    const data = await response.json()
    
    if (data.data && data.data[0]?.url) {
      return { success: true, imageUrl: data.data[0].url }
    }
    
    // Some models return b64_json instead of url
    if (data.data && data.data[0]?.b64_json) {
      return { 
        success: true, 
        imageUrl: `data:image/png;base64,${data.data[0].b64_json}` 
      }
    }

    return { success: false, error: 'No image in response' }
  } catch (error) {
    console.error('OpenRouter request failed:', error)
    return { success: false, error: 'Request failed' }
  }
}

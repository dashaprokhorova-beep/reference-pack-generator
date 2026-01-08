import { NextRequest, NextResponse } from 'next/server'
import { generateImage, isOpenRouterConfigured } from '@/lib/openrouter'

export async function POST(request: NextRequest) {
  try {
    // Check if OpenRouter is configured
    if (!isOpenRouterConfigured()) {
      return NextResponse.json(
        { error: 'OpenRouter API key not configured. Add OPENROUTER_API_KEY to .env.local' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { prompt } = body

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    const result = await generateImage(prompt)

    if (result.success) {
      return NextResponse.json({ imageUrl: result.imageUrl })
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Generate image error:', error)
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    )
  }
}

// Check if OpenRouter is available
export async function GET() {
  return NextResponse.json({ 
    available: isOpenRouterConfigured() 
  })
}

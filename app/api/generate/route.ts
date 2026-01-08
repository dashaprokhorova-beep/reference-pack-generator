import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { fetchReferences } from '@/lib/sources'
import { generatePrompts } from '@/lib/prompt-engine/generator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { style, customKeywords, brief } = body

    if (!style) {
      return NextResponse.json(
        { error: 'Style is required' },
        { status: 400 }
      )
    }

    // Fetch references from sources
    const references = await fetchReferences({
      style,
      customKeywords,
      brief,
      limit: 60,
    })

    // Generate prompts based on references and style
    const prompts = generatePrompts({
      style,
      customKeywords,
      brief,
      references,
    })

    // Save to database
    const generation = await prisma.generation.create({
      data: {
        style,
        customKeywords: customKeywords || null,
        brief: brief || null,
        referencesJson: JSON.stringify(references),
        promptsJson: JSON.stringify(prompts),
      },
    })

    return NextResponse.json({
      id: generation.id,
      redirectUrl: `/result/${generation.id}`,
    })
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate pack' },
      { status: 500 }
    )
  }
}

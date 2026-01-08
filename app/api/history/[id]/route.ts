import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { Reference, Prompt } from '@/lib/types'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const generation = await prisma.generation.findUnique({
      where: { id },
    })

    if (!generation) {
      return NextResponse.json(
        { error: 'Generation not found' },
        { status: 404 }
      )
    }

    // Parse JSON fields
    const references: Reference[] = JSON.parse(generation.referencesJson)
    const prompts: Prompt[] = generation.promptsJson 
      ? JSON.parse(generation.promptsJson) 
      : []

    return NextResponse.json({
      id: generation.id,
      style: generation.style,
      customKeywords: generation.customKeywords,
      brief: generation.brief,
      createdAt: generation.createdAt,
      references,
      prompts,
    })
  } catch (error) {
    console.error('History error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch generation' },
      { status: 500 }
    )
  }
}

'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { GenerationResult, Reference, Prompt } from '@/lib/types'

export default function ResultPage() {
  const params = useParams()
  const id = params.id as string
  
  const [data, setData] = useState<GenerationResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copiedUrls, setCopiedUrls] = useState(false)
  const [copiedPrompt, setCopiedPrompt] = useState<number | null>(null)
  const [openRouterAvailable, setOpenRouterAvailable] = useState(false)
  const [generatingImage, setGeneratingImage] = useState<number | null>(null)
  const [generatedImages, setGeneratedImages] = useState<Record<number, string>>({})
  const [imageError, setImageError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(`/api/history/${id}`)
        if (!response.ok) {
          throw new Error('Not found')
        }
        const result = await response.json()
        setData(result)
      } catch (err) {
        setError('Пак не найден')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    
    async function checkOpenRouter() {
      try {
        const response = await fetch('/api/generate-image')
        const data = await response.json()
        setOpenRouterAvailable(data.available)
      } catch {
        setOpenRouterAvailable(false)
      }
    }
    
    if (id) {
      fetchData()
      checkOpenRouter()
    }
  }, [id])

  const generateImageFromPrompt = async (prompt: Prompt, index: number) => {
    setGeneratingImage(index)
    setImageError(null)
    
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.text }),
      })
      
      const data = await response.json()
      
      if (data.imageUrl) {
        setGeneratedImages(prev => ({ ...prev, [index]: data.imageUrl }))
      } else {
        setImageError(data.error || 'Ошибка генерации')
      }
    } catch (err) {
      setImageError('Ошибка соединения')
      console.error(err)
    } finally {
      setGeneratingImage(null)
    }
  }

  const heroRefs = data?.references.filter(r => r.isHero) || []
  const supportRefs = data?.references.filter(r => !r.isHero) || []
  const positivePrompts = data?.prompts?.filter(p => p.type === 'positive') || []
  const negativePrompt = data?.prompts?.find(p => p.type === 'negative')
  const allUrls = data?.references.map(r => r.url) || []

  const copyUrls = async () => {
    await navigator.clipboard.writeText(allUrls.join('\n'))
    setCopiedUrls(true)
    setTimeout(() => setCopiedUrls(false), 2000)
  }

  const copyPrompt = async (prompt: Prompt, index: number) => {
    await navigator.clipboard.writeText(prompt.text)
    setCopiedPrompt(index)
    setTimeout(() => setCopiedPrompt(null), 2000)
  }

  const copyMidjourneyBlock = async (prompt: Prompt) => {
    const heroUrls = heroRefs.slice(0, 3).map(r => r.url)
    const lines = [
      ...heroUrls,
      '',
      prompt.text,
    ]
    if (negativePrompt) {
      lines.push('')
      lines.push(`--no ${negativePrompt.text.replace(/no /g, '').replace(/, /g, ' ')}`)
    }
    await navigator.clipboard.writeText(lines.join('\n'))
    setCopiedPrompt(-1)
    setTimeout(() => setCopiedPrompt(null), 2000)
  }

  const downloadTxt = () => {
    const lines = [
      `# Reference Pack: ${data?.style}`,
      `# Keywords: ${data?.customKeywords || 'none'}`,
      `# Brief: ${data?.brief || 'none'}`,
      `# Created: ${new Date(data?.createdAt || '').toLocaleString('ru-RU')}`,
      '',
      '## REFERENCES',
      ...allUrls,
      '',
      '## PROMPTS',
      ...positivePrompts.map((p, i) => `${i + 1}. ${p.text}`),
      '',
      '## NEGATIVE',
      negativePrompt?.text || '',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `references-${data?.style}-${id}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadJson = () => {
    const content = JSON.stringify({
      id: data?.id,
      style: data?.style,
      customKeywords: data?.customKeywords,
      brief: data?.brief,
      createdAt: data?.createdAt,
      references: data?.references,
      prompts: data?.prompts,
    }, null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pack-${data?.style}-${id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl flex items-center gap-3">
          <svg className="animate-spin h-8 w-8" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Загрузка...
        </div>
      </main>
    )
  }

  if (error || !data) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-xl mb-4">{error || 'Ошибка загрузки'}</p>
          <Link href="/" className="text-purple-400 hover:text-purple-300 underline">
            ← Вернуться на главную
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/" className="text-purple-400 hover:text-purple-300 text-sm mb-2 inline-block">
              ← Новая генерация
            </Link>
            <h1 className="text-3xl font-bold text-white">
              Pack: <span className="text-purple-400 capitalize">{data.style}</span>
            </h1>
            {data.customKeywords && (
              <p className="text-purple-300/70 mt-1">Keywords: {data.customKeywords}</p>
            )}
            {data.brief && (
              <p className="text-purple-300/70">Brief: {data.brief}</p>
            )}
          </div>
          <div className="text-right text-purple-300/50 text-sm">
            {new Date(data.createdAt).toLocaleString('ru-RU')}
          </div>
        </div>

        {/* Export Buttons */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 mb-8 border border-white/20 flex flex-wrap gap-3">
          <button
            onClick={copyUrls}
            className="px-5 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            {copiedUrls ? '✓ Скопировано!' : '📋 Copy URLs'}
          </button>
          <button
            onClick={downloadTxt}
            className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors"
          >
            📄 Download .txt
          </button>
          <button
            onClick={downloadJson}
            className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors"
          >
            📦 Download .json
          </button>
          <div className="ml-auto text-purple-300/70 self-center">
            {data.references.length} референсов • {positivePrompts.length} промптов
          </div>
        </div>

        {/* Prompts Section */}
        {positivePrompts.length > 0 && (
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              ✨ Промпты для Midjourney
              {openRouterAvailable && (
                <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded-full ml-2">
                  AI Generation ON
                </span>
              )}
            </h2>
            {imageError && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-3 mb-4 text-red-200 text-sm">
                {imageError}
              </div>
            )}
            <div className="space-y-4">
              {positivePrompts.map((prompt, idx) => (
                <div
                  key={idx}
                  className="bg-white/10 backdrop-blur-lg rounded-xl p-5 border border-white/20 group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <span className="text-purple-400 font-bold mr-2">#{idx + 1}</span>
                      <p className="text-white font-mono text-sm inline">{prompt.text}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => copyPrompt(prompt, idx)}
                        className="px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/40 text-purple-300 rounded-lg text-sm transition-colors"
                      >
                        {copiedPrompt === idx ? '✓' : 'Copy'}
                      </button>
                      <button
                        onClick={() => copyMidjourneyBlock(prompt)}
                        className="px-3 py-1.5 bg-pink-500/20 hover:bg-pink-500/40 text-pink-300 rounded-lg text-sm transition-colors"
                        title="Копировать с Hero URLs"
                      >
                        {copiedPrompt === -1 ? '✓' : 'MJ Block'}
                      </button>
                      {openRouterAvailable && (
                        <button
                          onClick={() => generateImageFromPrompt(prompt, idx)}
                          disabled={generatingImage !== null}
                          className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/40 text-green-300 rounded-lg text-sm transition-colors disabled:opacity-50"
                          title="Сгенерировать изображение"
                        >
                          {generatingImage === idx ? '⏳' : '🎨 AI'}
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Generated Image */}
                  {generatedImages[idx] && (
                    <div className="mt-4 border-t border-white/10 pt-4">
                      <img
                        src={generatedImages[idx]}
                        alt={`Generated for prompt ${idx + 1}`}
                        className="w-full max-w-md rounded-lg"
                      />
                      <a
                        href={generatedImages[idx]}
                        download={`generated-${idx + 1}.png`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 text-sm text-green-400 hover:text-green-300"
                      >
                        📥 Скачать изображение
                      </a>
                    </div>
                  )}
                </div>
              ))}
              
              {/* Negative Prompt */}
              {negativePrompt && (
                <div className="bg-red-500/10 backdrop-blur-lg rounded-xl p-5 border border-red-500/20">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <span className="text-red-400 font-bold mr-2">NEGATIVE</span>
                      <p className="text-red-200/80 font-mono text-sm inline">{negativePrompt.text}</p>
                    </div>
                    <button
                      onClick={() => copyPrompt(negativePrompt, 999)}
                      className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/40 text-red-300 rounded-lg text-sm transition-colors shrink-0"
                    >
                      {copiedPrompt === 999 ? '✓' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Hero Section */}
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            ⭐ Hero <span className="text-purple-400/70 text-lg font-normal">({heroRefs.length})</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {heroRefs.map((ref, idx) => (
              <ReferenceCard key={idx} reference={ref} isHero />
            ))}
          </div>
        </section>

        {/* Support Section */}
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            📚 Support <span className="text-purple-400/70 text-lg font-normal">({supportRefs.length})</span>
          </h2>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {supportRefs.map((ref, idx) => (
              <ReferenceCard key={idx} reference={ref} />
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

function ReferenceCard({ reference, isHero = false }: { reference: Reference; isHero?: boolean }) {
  const [imgError, setImgError] = useState(false)

  return (
    <a
      href={reference.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative rounded-xl overflow-hidden bg-white/5 border border-white/10 hover:border-purple-500/50 transition-all duration-300 hover:scale-[1.02] ${
        isHero ? 'aspect-square' : 'aspect-[4/3]'
      }`}
    >
      {!imgError ? (
        <img
          src={reference.url}
          alt={reference.title}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
          loading="lazy"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-white/30 text-xs p-2 text-center">
          {reference.title || 'Image'}
        </div>
      )}
      
      {/* Hover overlay */}
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-end">
        <p className="text-white text-xs line-clamp-2">{reference.title}</p>
        <p className="text-purple-300/70 text-xs mt-1">{reference.source}</p>
      </div>
    </a>
  )
}

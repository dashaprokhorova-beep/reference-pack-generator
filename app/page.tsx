'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AVAILABLE_STYLES } from '@/lib/types'

export default function Home() {
  const router = useRouter()
  const [selectedStyle, setSelectedStyle] = useState<string>('')
  const [customKeywords, setCustomKeywords] = useState('')
  const [brief, setBrief] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    if (!selectedStyle) {
      setError('Выберите стиль')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          style: selectedStyle,
          customKeywords: customKeywords || undefined,
          brief: brief || undefined,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate')
      }

      const data = await response.json()
      router.push(data.redirectUrl)
    } catch (err) {
      setError('Ошибка генерации. Попробуйте снова.')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  // Group styles by category
  const groupedStyles = AVAILABLE_STYLES.reduce((acc, style) => {
    if (!acc[style.category]) {
      acc[style.category] = []
    }
    acc[style.category].push(style)
    return acc
  }, {} as Record<string, typeof AVAILABLE_STYLES>)

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
            Reference Pack Generator
          </h1>
          <p className="text-xl text-purple-200/80">
            Автоматический поиск референсов и генерация промптов для Midjourney/Gemini
          </p>
        </div>

        {/* Style Selection */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-6 border border-white/20">
          <h2 className="text-2xl font-semibold text-white mb-6">1. Выберите стиль</h2>
          
          {Object.entries(groupedStyles).map(([category, styles]) => (
            <div key={category} className="mb-6">
              <h3 className="text-sm font-medium text-purple-300 mb-3 uppercase tracking-wider">
                {category}
              </h3>
              <div className="flex flex-wrap gap-3">
                {styles.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setSelectedStyle(style.id)}
                    className={`px-5 py-3 rounded-xl font-medium transition-all duration-200 ${
                      selectedStyle === style.id
                        ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30 scale-105'
                        : 'bg-white/10 text-white hover:bg-white/20 hover:scale-102'
                    }`}
                  >
                    {style.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Custom Keywords */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-6 border border-white/20">
          <h2 className="text-2xl font-semibold text-white mb-4">2. Custom Keywords (опционально)</h2>
          <p className="text-purple-200/70 mb-4 text-sm">
            Добавьте ключевые слова для уточнения стиля: &quot;watercolor&quot;, &quot;neon&quot;, &quot;pastel&quot;, &quot;dark&quot;
          </p>
          <input
            type="text"
            value={customKeywords}
            onChange={(e) => setCustomKeywords(e.target.value)}
            placeholder="Studio Ghibli, watercolor, dreamy, soft lighting..."
            className="w-full px-5 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        {/* Brief */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8 border border-white/20">
          <h2 className="text-2xl font-semibold text-white mb-4">3. Бриф / Тема (опционально)</h2>
          <p className="text-purple-200/70 mb-4 text-sm">
            Опишите что хотите создать: персонажа, сцену, настроение
          </p>
          <textarea
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder="dark fantasy warrior, magical forest, epic battle scene..."
            rows={3}
            className="w-full px-5 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6 text-red-200">
            {error}
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isLoading || !selectedStyle}
          className={`w-full py-5 rounded-xl text-xl font-bold transition-all duration-300 ${
            isLoading || !selectedStyle
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-[1.02]'
          }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-3">
              <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Генерация...
            </span>
          ) : (
            '🚀 Generate Pack'
          )}
        </button>

        {/* Footer */}
        <p className="text-center text-purple-300/50 mt-8 text-sm">
          Получите 40-60 референсов + консистентные промпты для вашего проекта
        </p>
      </div>
    </main>
  )
}

# Reference Pack Generator

Веб-приложение для автоматического поиска референсов и генерации консистентных промптов для Midjourney/Gemini.

## Возможности

- 🎨 12 стилей: Anime, Ghibli, Pixar, Cyberpunk, Fantasy и др.
- 🔍 Поиск изображений через Google CSE (или seed fallback)
- ✨ Генерация 5 консистентных промптов с одинаковыми "якорями стиля"
- 📋 Экспорт: Copy URLs, Download .txt, Download .json
- 💾 История генераций в SQLite

## Быстрый старт

```bash
# 1. Установить зависимости
npm install

# 2. Создать файл окружения
cp .env.example .env.local

# 3. Инициализировать базу данных
npx prisma db push

# 4. Запустить dev сервер
npm run dev

# 5. Открыть в браузере
open http://localhost:3000
```

## Настройка Google CSE (опционально)

Без ключей Google приложение работает с seed-паками (заготовленные изображения).

Для реального поиска изображений:

1. Создай Custom Search Engine: https://programmablesearchengine.google.com/
   - Включи "Image search" и "Search the entire web"
   - Скопируй Search Engine ID → `GOOGLE_CSE_CX`

2. Получи API Key: https://console.cloud.google.com/apis/credentials
   - Создай API key → `GOOGLE_CSE_KEY`
   - Включи Custom Search API

3. Добавь в `.env.local`:
```
GOOGLE_CSE_KEY=твой_ключ
GOOGLE_CSE_CX=твой_cx
```

## Скрипты

```bash
npm run dev        # Запуск dev сервера
npm run build      # Production сборка
npm run typecheck  # Проверка типов
npm run lint       # Линтер
npm run db:push    # Применить схему к БД
npm run db:studio  # Открыть Prisma Studio
```

## Технологии

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- Prisma + SQLite
- Google Custom Search API

## Структура

```
app/
  page.tsx              # Главная: выбор стиля
  result/[id]/page.tsx  # Результат: pack + export
  api/
    generate/           # POST: генерация pack
    history/[id]/       # GET: получение pack

lib/
  sources/              # Источники изображений (seed, google)
  prompt-engine/        # Генерация промптов
  db.ts                 # Prisma client
```

## Лицензия

MIT

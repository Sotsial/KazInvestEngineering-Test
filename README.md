# KazInvest AI Chat

Веб-приложение для общения с AI на базе **Google Gemini API** с поддержкой голосового ввода.

## Архитектурные решения и отступления от ТЗ

- **Turborepo + tRPC + Fastify вместо классического Repo + Express:** Я использовал свой fullstack-boilerplate(Надеюсь не покажется оверинжерингом), так как считаю Turborepo + tRPC best practice по умолчанию для фуллстак проекта. Это обеспечивает end-to-end типизацию между клиентом и сервером и лучшей поддерживаемости.
- **Google Gemini API вместо OpenAI (ChatGPT):** В ТЗ упоминалось подключение к ChatGPT, но допускалось использование любых бесплатных ИИ-сервисов. Так как OpenAI не выдает бесплатные кредиты, я интегрировал **Gemini API** (`gemini-2.5-flash`). У Google есть бесплатный лимит для запросов.

## Стек технологий

| Слой     | Технология                                                         |
| -------- | ------------------------------------------------------------------ |
| Монорепо | [Turborepo](https://turbo.build/) + pnpm workspaces                |
| Backend  | Node.js, [Fastify](https://fastify.dev/), [tRPC](https://trpc.io/) |
| AI       | [Google Gemini API](https://ai.google.dev/) (`gemini-2.5-flash`)   |
| Frontend | React 18, Vite, TypeScript                                         |
| Стили    | [Tailwind CSS v4](https://tailwindcss.com/)                        |
| Иконки   | [Lucide React](https://lucide.dev/)                                |

---

## Структура проекта

```
.
├── apps/
│   ├── api/                  # Fastify-сервер (порт 3001)
│   │   └── src/index.ts      # Точка входа, регистрация tRPC
│   └── web/                  # React-приложение (порт 3000)
│       └── src/
│           ├── App.tsx               # Корневой компонент, провайдеры
│           ├── types.ts              # Общие TypeScript-типы
│           ├── trpc.ts               # Настройка tRPC-клиента
│           └── components/
│               ├── WelcomeScreen.tsx # Экран приветствия
│               ├── MessageList.tsx   # Список сообщений
│               └── ChatInput.tsx     # Поле ввода с микрофоном
└── packages/
    ├── api/                  # Shared tRPC-роутер с эндпоинтами
    │   └── src/router.ts     # Определение эндпоинтов (health, chat)
    └── config/               # Общие конфигурации TypeScript
```

---

## Быстрый старт

### 1. Требования

- [Node.js](https://nodejs.org/) >= 18
- [pnpm](https://pnpm.io/) >= 8

Установить pnpm, если не установлен:

```bash
npm install -g pnpm
```

### 2. Клонирование и установка зависимостей

```bash
git clone <url-репозитория>
cd KazInvestEngineering-Test
pnpm install
```

### 3. Настройка переменных окружения

Создайте файл `apps/api/.env` на основе примера:

```bash
cp apps/api/.env.example apps/api/.env
```

Откройте `apps/api/.env` и вставьте ваш ключ API Gemini:

```env
GEMINI_API_KEY=ваш_ключ_здесь
```

> Получить ключ можно бесплатно на [Google AI Studio](https://aistudio.google.com/app/apikey).

### 4. Запуск в режиме разработки

```bash
pnpm dev
```

После запуска приложения:

- **Frontend** → [http://localhost:3000](http://localhost:3000)
- **Backend API** → [http://localhost:3001](http://localhost:3001)

---

## Запуск production-сборки

```bash
pnpm build
```

Собранные файлы фронтенда окажутся в `apps/web/dist/`.

---

## Описание реализации

### Backend (`apps/api` + `packages/api`)

Сервер построен на **Fastify** с интеграцией **tRPC** для типобезопасного взаимодействия между фронтом и бэком.

**Основной роутер** (`packages/api/src/router.ts`) содержит два эндпоинта:

- `health` — проверка работоспособности сервера (query).
- `chat` — принимает строку `message`, отправляет её в **Gemini API** (`gemini-2.5-flash`) и возвращает текстовый ответ (mutation). Ошибки перехватываются и прокидываются в tRPC-ответ.

```ts
chat: t.procedure
  .input(z.object({ message: z.string() }))
  .mutation(async ({ input }) => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: input.message,
    });
    return { text: response.text };
  });
```

### Frontend (`apps/web`)

Клиентская часть разделена на независимые компоненты:

| Компонент       | Ответственность                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `App.tsx`       | Инициализация tRPC/React Query провайдеров, управление состоянием чата, логика голосового ввода |
| `WelcomeScreen` | Статичный экран-заглушка при отсутствии сообщений                                               |
| `MessageList`   | Рендеринг истории сообщений, автоскролл вниз, индикатор загрузки                                |
| `ChatInput`     | Текстовое поле, кнопка отправки, кнопка микрофона                                               |

### Голосовой ввод

Реализован через браузерный **Web Speech API** (`webkitSpeechRecognition`). При нажатии на кнопку микрофона запускается распознавание речи на русском языке (`ru-RU`). Распознанный текст автоматически подставляется в поле ввода для последующей отправки или редактирования.

> ⚠️ Web Speech API поддерживается в Chrome и Edge. В Firefox и Safari может работать некорректно.

### Связь фронта и бэка (tRPC)

Используется **tRPC v10** для end-to-end типобезопасности без генерации кода. Типы роутера импортируются напрямую из `packages/api`, что позволяет TypeScript проверять корректность вызовов на этапе компиляции.

---

## Обработка ошибок

- **Backend**: ошибки Gemini API перехватываются блоком `try/catch` и оборачиваются в `tRPCError`, что позволяет фронту получить понятное сообщение.
- **Frontend**: в случае ошибки в чат добавляется сообщение с текстом ошибки. При неподдерживаемом браузере для голосового ввода показывается `alert`.

# ReMind

Учебное веб-приложение: темы, уроки в Markdown, тесты, учёт попыток в PostgreSQL. Есть регистрация и вход (cookie + JWT).

Сервер: Node.js, Express, драйвер pg. Клиент: React, Vite, TypeScript, Tailwind.

## Что нужно установлено

Node.js (лучше 18+), npm, PostgreSQL.

## Установка

Склонируйте репозиторий, перейдите в папку проекта и установите зависимости:

```bash
git clone <url>
cd Project
npm install
```

Создайте базу в PostgreSQL, например `real_estate_edu`.

В `server/sql` скрипты выполняйте по порядку:

1. `schema.sql` — таблицы и всё необходимое для работы.
2. Потом наполнение: обычно достаточно `content_pack.sql` (темы, уроки, тесты). Если нужен минимум — `seed.sql`, а тест по базовой теме можно добавить через `add_quiz_basics.sql`.

В pgAdmin: Query Tool, вставить файл целиком, выполнить. Сначала схема, потом данные.

Скопируйте `server/.env.example` в `server/.env` и укажите `DATABASE_URL` под свою БД. В примере порт API 5174; `JWT_SECRET` для продакшена задайте свой, файл `.env` в репозиторий не коммитьте.

Windows:

```cmd
cd server
copy .env.example .env
```

Linux / macOS: `cp .env.example .env`

## Запуск

Из корня проекта:

```bash
npm run dev
```

Сайт: http://localhost:5176  
API сидит на 5174, с фронта запросы на `/api` уходят туда через прокси в Vite.

Отдельно, если нужно: `npm run dev:server` и `npm run dev:client`.

Сборка фронта: `npm run build --workspace client`, результат в `client/dist`.

## Структура

- `client/` — интерфейс (страницы в `src/ui`, запросы в `lib/api.ts`).
- `server/src/` — сервер (`index.js` — маршруты, `auth.js`, `middleware.js`, `db.js`).
- `server/sql/` — схема и данные для PostgreSQL.

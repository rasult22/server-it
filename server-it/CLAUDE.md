# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Описание проекта

Улучшенная копия B2B-сайта server-it.ru — каталога серверного и сетевого оборудования. Оригинальный сайт на PrestaShop, устаревший дизайн (~2010). Новый сайт: современный UI на Astro + Tailwind CSS + shadcn/ui.

## Архитектура

- **Frontend-only** — Astro (SSG), без собственного бэкенда
- **Данные** — спарсены с оригинального сайта в JSON-файлы (`data/`), в перспективе — доступ к БД оригинала
- **UI** — Tailwind CSS + shadcn/ui

## Структура проекта

```
scraper/          — Node.js парсеры данных с оригинального сайта
  config.js       — конфигурация (URL, лимиты, пути, задержки)
  utils.js        — fetchPage(), sleep(), sanitizeFilename(), extractSlugFromUrl()
  parse-sitemap.js    — парсинг sitemap.xml → все URL сайта
  parse-categories.js — категории каталога + производители
  parse-content.js    — инфо-страницы, отзывы, блог
  parse-products.js   — товары (пакетами по 500, с resume)
data/             — спарсенные данные в JSON
docs/             — документация проекта
  data-schema.md  — схема всех JSON-файлов с примерами
  new-site-plan.md — карта страниц, MVP/P1/P2, сравнение с оригиналом
  original-site-analysis.md — анализ оригинального сайта
  scraper-guide.md — руководство по парсерам
```

## Команды

```bash
npm run scrape:sitemap      # Собрать все URL из sitemap
npm run scrape:categories   # Категории + производители
npm run scrape:content      # Инфо-страницы + отзывы + блог
npm run scrape:products     # Все 180k товаров (долго!)
npm run scrape:products:sample  # Первые 100 товаров (тест)
npm run scrape:all          # sitemap + categories + content
```

### Парсер товаров — опции

```bash
node scraper/parse-products.js --max 1000    # первые N товаров
node scraper/parse-products.js --from 5000   # начать с индекса
node scraper/parse-products.js --resume      # продолжить с точки остановки
```

## Парсер: ключевые детали

- Конкурентность (`CONCURRENCY: 5`) и задержка (`DELAY_MS: 300`) настраиваются в `scraper/config.js`
- Товары сохраняются пакетами по 500 в `data/products/products_batch_NNNNNN.json`
- Прогресс парсинга товаров хранится в `data/products-progress.json`, поддерживает `--resume`
- `fetchPage()` делает до 3 ретраев с экспоненциальной задержкой

## Оригинальный сайт: ключевые факты

- **Компания:** ООО «Сервер АйТи» (Server IT)
- **Движок:** PrestaShop (тема intertimes)
- **Каталог:** 180 287 товаров, 21 основная категория, 65 производителей
- **Целевая аудитория:** B2B, юрлица (мин. заказ 50 000 ₽, безнал)
- **Адрес:** Москва, Каширское ш., д. 3, к. 2, стр. 9, БЦ «Сириус Парк»
- **Телефон:** +7 (499) 11-23-444
- **Email:** it@server-it.ru
- **Цены:** не отображаются на сайте

## Важные заметки для разработки

- URL-схема оригинала: `/производитель/подкатегория/` для товаров по брендам, `/catalog-servernogo-oborudovaniya/категория/` для каталога
- Sitemap содержит `http://` URL, парсер автоматически конвертирует в `https://`
- Часть страниц возвращает HTTP 500 — это нормально для оригинала
- Контентные страницы содержат «сырой» текст с навигацией/JS — при использовании нужно извлекать только основной контент
- Схема всех JSON-файлов описана в `docs/data-schema.md`
- Карта страниц нового сайта и приоритеты (MVP/P1/P2) — в `docs/new-site-plan.md`

# Схема данных

Описание структуры JSON-файлов, получаемых парсерами из оригинального сайта.

---

## sitemap-urls.json

Все URL сайта, извлечённые из sitemap.xml.

```json
{
  "categories": [
    { "loc": "http://www.server-it.ru/...", "lastmod": "2017-05-25", "priority": "0.9" }
  ],
  "products": [
    { "loc": "http://www.server-it.ru/...", "lastmod": "2017-05-25", "priority": "0.9" }
  ],
  "classified": {
    "home": ["url"],
    "about": ["url"],
    "services": ["url", ...],
    "product-category": ["url", ...],
    "manufacturers-page": ["url"]
  },
  "stats": {
    "totalCategories": 6263,
    "totalProducts": 180287
  }
}
```

---

## categories/main-categories.json

21 основная категория каталога.

```json
[
  {
    "name": "Серверы",
    "url": "https://www.server-it.ru/catalog-servernogo-oborudovaniya/servery/"
  }
]
```

---

## categories/category-details.json

Детальная информация по каждой категории.

```json
[
  {
    "url": "https://www.server-it.ru/catalog-servernogo-oborudovaniya/servery/",
    "slug": "catalog-servernogo-oborudovaniya__servery",
    "title": "Серверы",
    "description": "SEO-описание категории...",
    "breadcrumbs": [
      { "text": "SERVER IT", "link": "/" },
      { "text": "Серверы", "link": null }
    ],
    "subcategories": [
      { "name": "Подкатегория", "url": "https://..." }
    ],
    "productCount": 9624
  }
]
```

---

## manufacturers/manufacturers.json

65 производителей оборудования.

```json
[
  {
    "name": "Cisco",
    "url": "https://www.server-it.ru/cisco/",
    "slug": "cisco",
    "image": "https://www.server-it.ru/img/m/...",
    "description": "Описание производителя",
    "subcategories": [
      {
        "slug": "cisco/kommutatory-cisco",
        "url": "https://www.server-it.ru/cisco/kommutatory-cisco/"
      }
    ]
  }
]
```

---

## products/products_batch_NNNNNN.json

Товары, сохранённые пакетами по 500 штук.

```json
[
  {
    "url": "https://www.server-it.ru/категория/товар",
    "slug": "категория__товар",
    "title": "Кабель для серверов IBM 1320",
    "articul": "1320",
    "manufacturer": "IBM",
    "category": "Кабели Для Серверов Ibm",
    "description": "SEO-описание товара...",
    "detailText": "Подробное описание со страницы товара (до 1000 символов)",
    "specs": {
      "Ключ": "Значение"
    },
    "images": [
      "https://www.server-it.ru/15-cart_default/product.jpg"
    ],
    "mainImage": "https://www.server-it.ru/15-cart_default/product.jpg",
    "inStock": true,
    "breadcrumbs": [
      { "text": "SERVER IT", "link": "/" },
      { "text": "IBM", "link": "/ibm/" }
    ],
    "relatedProducts": [
      { "name": "Товар", "url": "https://..." }
    ]
  }
]
```

**Примечания:**
- `manufacturer` извлекается из URL, если breadcrumbs отсутствуют
- `specs` часто пустой — оригинал редко содержит таблицу характеристик
- `images` — первые 10 изображений, `mainImage` — первое из них
- `inStock` — true если на странице есть текст «В наличии»

---

## products-progress.json

Файл прогресса для resume-парсинга товаров.

```json
{
  "lastIndex": 500,
  "totalParsed": 498,
  "errors": 2
}
```

---

## content/pages.json

13 информационных страниц.

```json
[
  {
    "slug": "about",
    "url": "https://www.server-it.ru/o-kompanii-server-it",
    "title": "О компании Server IT",
    "metaDescription": "О компании Server IT",
    "content": [
      { "type": "text", "text": "Текст страницы..." }
    ],
    "images": [
      { "src": "https://...", "alt": "описание" }
    ]
  }
]
```

**Список страниц (slug):**
- `about` — О компании
- `contacts` — Контакты
- `payment-delivery` — Условия оплаты и доставки
- `partnership` — Партнёрство
- `services-main` — IT услуги для бизнеса
- `sales` — Продажа серверного оборудования
- `it-solutions` — Разработка IT решений
- `documentation` — Разработка документации
- `ip-telephony` — IP телефония
- `small-business` — Серверы для малого бизнеса
- `server-1c` — Серверы для 1С
- `ha-cluster` — Отказоустойчивый кластер
- `ssd-storage` — СХД на SSD дисках

**Важно:** Контент содержит «сырой» текст всей страницы (включая навигацию, JS). При использовании нужно извлекать основной контент программно или хранить отдельно вычищенные версии.

---

## reviews/reviews.json

20 благодарственных писем.

```json
[
  {
    "title": "Отзыв от ГУ МВД России по Московской области",
    "url": "https://www.server-it.ru/blog-server-it/48_otzyv-server-it.html",
    "image": "https://www.server-it.ru/img/...",
    "excerpt": "Краткое описание (до 300 символов)"
  }
]
```

---

## blog/articles.json

16 статей блога / IT-решений.

```json
[
  {
    "title": "Акция на серверное оборудование Huawei",
    "url": "https://www.server-it.ru/blog-server-it/73_akcia-na-servernoe-oborudovanie-huawei.html",
    "slug": "73_akcia-na-servernoe-oborudovanie-huawei",
    "metaDescription": "SEO-описание статьи...",
    "content": [
      { "type": "h2", "text": "Заголовок раздела" },
      { "type": "p", "text": "Текст параграфа..." }
    ],
    "images": ["https://..."]
  }
]
```

const path = require('path');

module.exports = {
  BASE_URL: 'https://www.server-it.ru',
  SITEMAP_INDEX: 'https://www.server-it.ru/sitemap.xml',
  SITEMAP_CATEGORIES: 'https://www.server-it.ru/sitemap_category.xml',
  SITEMAP_PRODUCTS: Array.from({ length: 6 }, (_, i) =>
    `https://www.server-it.ru/sitemap_products_${i + 1}.xml`
  ),

  DATA_DIR: path.join(__dirname, '..', 'data'),
  CATEGORIES_DIR: path.join(__dirname, '..', 'data', 'categories'),
  PRODUCTS_DIR: path.join(__dirname, '..', 'data', 'products'),
  MANUFACTURERS_DIR: path.join(__dirname, '..', 'data', 'manufacturers'),
  CONTENT_DIR: path.join(__dirname, '..', 'data', 'content'),
  REVIEWS_DIR: path.join(__dirname, '..', 'data', 'reviews'),
  BLOG_DIR: path.join(__dirname, '..', 'data', 'blog'),

  CONCURRENCY: 5,
  DELAY_MS: 300,
  REQUEST_TIMEOUT: 15000,
  MAX_RETRIES: 3,

  HEADERS: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
  },
};

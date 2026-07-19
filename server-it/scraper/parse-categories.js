const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const pLimit = require('p-limit');
const { fetchPage, sleep, extractSlugFromUrl } = require('./utils');
const config = require('./config');

const limit = pLimit(config.CONCURRENCY);

async function parseMainCatalog() {
  const url = `${config.BASE_URL}/catalog-servernogo-oborudovaniya/`;
  console.log(`Парсинг главной страницы каталога: ${url}`);
  const html = await fetchPage(url);
  if (!html) return [];

  const $ = cheerio.load(html);
  const categories = [];

  const seen = new Set();
  $('a').each((_, el) => {
    const href = $(el).attr('href') || '';
    const text = $(el).text().trim();
    if (
      href.includes('/catalog-servernogo-oborudovaniya/') &&
      !href.includes('?p=') &&
      text &&
      text.length > 2 &&
      text !== 'Каталог серверного оборудования' &&
      !text.match(/^\d+$/) &&
      text !== 'Следующая страница'
    ) {
      const fullUrl = href.startsWith('http') ? href : `${config.BASE_URL}${href}`;
      if (!seen.has(fullUrl)) {
        seen.add(fullUrl);
        categories.push({ name: text, url: fullUrl });
      }
    }
  });

  return categories;
}

async function parseCategoryPage(url) {
  const normalizedUrl = url.replace('http://', 'https://');
  const html = await fetchPage(normalizedUrl);
  if (!html) return null;

  const $ = cheerio.load(html);

  const title = $('h1').first().text().trim() ||
    $('title').text().trim().split(' - ')[0];
  const description = $('meta[name="description"]').attr('content') || '';

  const breadcrumbs = [];
  $('ul.breadcrumb li').each((_, el) => {
    const text = $(el).text().trim();
    const link = $(el).find('a').attr('href') || null;
    if (text) breadcrumbs.push({ text, link });
  });

  const subcategories = [];
  const seen = new Set();
  $('a').each((_, el) => {
    const href = $(el).attr('href') || '';
    const text = $(el).text().trim();
    if (
      text.length > 2 &&
      !text.match(/^\d+$/) &&
      !seen.has(href) &&
      (href.includes('/catalog-servernogo-oborudovaniya/') ||
       href.match(/^\/[a-z0-9-]+\/[a-z0-9-]+\//))
    ) {
      const parent = new URL(normalizedUrl).pathname;
      if (href.startsWith(parent) && href !== parent && href !== parent.slice(0, -1)) {
        seen.add(href);
        subcategories.push({
          name: text,
          url: href.startsWith('http') ? href : `${config.BASE_URL}${href}`,
        });
      }
    }
  });

  const productCountMatch = $('body').text().match(/(?:Показывая|Showing)\s+\d+\s*-\s*\d+\s+(?:в|in)\s+([\d\s]+)/i);
  const productCount = productCountMatch
    ? parseInt(productCountMatch[1].replace(/\s/g, ''), 10)
    : 0;

  return {
    url: normalizedUrl,
    slug: extractSlugFromUrl(normalizedUrl),
    title,
    description,
    breadcrumbs,
    subcategories: subcategories.slice(0, 30),
    productCount,
  };
}

async function parseManufacturersPage() {
  console.log('\nПарсинг производителей...');
  const manufacturers = [];
  let page = 1;

  while (page <= 5) {
    const url = page === 1
      ? `${config.BASE_URL}/proizvoditeli-servernogo-oborudovaniya`
      : `${config.BASE_URL}/proizvoditeli-servernogo-oborudovaniya?p=${page}`;

    console.log(`  Загрузка: ${url}`);
    const html = await fetchPage(url);
    if (!html) break;

    const $ = cheerio.load(html);
    let countBefore = manufacturers.length;

    $('.product-layout').each((_, el) => {
      const $el = $(el);
      const link = $el.find('a').first().attr('href') || '';
      const name = $el.find('.caption h4 a, .caption a, h4 a').first().text().trim();
      const img = $el.find('img').first().attr('src') || '';
      const descText = $el.find('.caption p, .description').first().text().trim();

      if (name && link) {
        const fullUrl = link.startsWith('http') ? link : `${config.BASE_URL}${link}`;
        const fullImg = img ? (img.startsWith('http') ? img : `${config.BASE_URL}${img}`) : null;
        manufacturers.push({
          name,
          url: fullUrl,
          slug: extractSlugFromUrl(fullUrl),
          image: fullImg,
          description: descText.substring(0, 300),
        });
      }
    });

    if (manufacturers.length === countBefore) {
      $('a[href]').each((_, el) => {
        const $el = $(el);
        const href = $el.attr('href') || '';
        const text = $el.text().trim();
        const img = $el.find('img').first();
        const imgSrc = img.attr('src') || img.attr('data-src') || '';

        if (
          text &&
          text.length > 1 &&
          text.length < 50 &&
          !text.match(/^\d+$/) &&
          !['Следующая', 'Предыдущая', 'Каталог', 'SERVER IT'].includes(text) &&
          href.match(/^\/[a-z0-9-]+\/$/) &&
          !href.includes('catalog-servernogo') &&
          !href.includes('blog') &&
          !href.includes('kontakty') &&
          !href.includes('usloviya') &&
          !href.includes('partnerstvo') &&
          !href.includes('o-kompanii') &&
          !href.includes('it-uslugi') &&
          !manufacturers.find(m => m.url.includes(href))
        ) {
          const fullUrl = `${config.BASE_URL}${href}`;
          const fullImg = imgSrc ? (imgSrc.startsWith('http') ? imgSrc : `${config.BASE_URL}${imgSrc}`) : null;
          manufacturers.push({
            name: text,
            url: fullUrl,
            slug: href.replace(/^\/|\/$/g, ''),
            image: fullImg,
            description: '',
          });
        }
      });
    }

    console.log(`  Найдено на странице ${page}: ${manufacturers.length - countBefore}`);
    if (manufacturers.length === countBefore) break;

    page++;
    await sleep(config.DELAY_MS);
  }

  return manufacturers;
}

async function extractManufacturersFromSitemap() {
  const sitemapData = JSON.parse(
    fs.readFileSync(path.join(config.DATA_DIR, 'sitemap-urls.json'), 'utf8')
  );

  const categoryUrls = sitemapData.classified['product-category'] || [];

  const manufacturerSlugs = new Set();
  const manufacturers = [];

  for (const url of categoryUrls) {
    const urlPath = new URL(url).pathname;
    const parts = urlPath.split('/').filter(Boolean);
    if (parts.length >= 1) {
      const topLevel = parts[0];
      if (!topLevel.includes('catalog-servernogo') && !manufacturerSlugs.has(topLevel)) {
        manufacturerSlugs.add(topLevel);
        manufacturers.push({
          slug: topLevel,
          url: `${config.BASE_URL}/${topLevel}/`,
          subcategories: categoryUrls
            .filter(u => new URL(u).pathname.startsWith(`/${topLevel}/`))
            .map(u => {
              const p = new URL(u).pathname;
              return {
                slug: p.replace(/^\/|\/$/g, ''),
                url: u.replace('http://', 'https://'),
              };
            }),
        });
      }
    }
  }

  return manufacturers;
}

async function run() {
  console.log('=== Парсинг категорий и производителей ===\n');

  const mainCategories = await parseMainCatalog();
  console.log(`Найдено ${mainCategories.length} основных категорий каталога`);

  const pageManufacturers = await parseManufacturersPage();
  console.log(`Найдено ${pageManufacturers.length} производителей (со страницы)`);

  const sitemapManufacturers = await extractManufacturersFromSitemap();
  console.log(`Найдено ${sitemapManufacturers.length} производителей (из sitemap)`);

  const allManufacturers = [...pageManufacturers];
  for (const sm of sitemapManufacturers) {
    const existing = allManufacturers.find(m => m.slug === sm.slug);
    if (existing) {
      existing.subcategories = sm.subcategories;
    } else {
      allManufacturers.push({
        name: sm.slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        url: sm.url,
        slug: sm.slug,
        image: null,
        description: '',
        subcategories: sm.subcategories,
      });
    }
  }

  console.log(`Итого производителей: ${allManufacturers.length}`);

  const topCategoryUrls = mainCategories.map(c => c.url);
  console.log(`\nПарсинг ${topCategoryUrls.length} страниц категорий...`);

  const categoryDetails = [];
  const tasks = topCategoryUrls.map(url =>
    limit(async () => {
      const data = await parseCategoryPage(url);
      if (data) {
        categoryDetails.push(data);
        console.log(`  ✓ ${data.title} (${data.productCount} товаров, ${data.subcategories.length} подкатегорий)`);
      }
      await sleep(config.DELAY_MS);
    })
  );

  await Promise.all(tasks);

  fs.writeFileSync(
    path.join(config.CATEGORIES_DIR, 'main-categories.json'),
    JSON.stringify(mainCategories, null, 2)
  );
  fs.writeFileSync(
    path.join(config.CATEGORIES_DIR, 'category-details.json'),
    JSON.stringify(categoryDetails, null, 2)
  );
  fs.writeFileSync(
    path.join(config.MANUFACTURERS_DIR, 'manufacturers.json'),
    JSON.stringify(allManufacturers, null, 2)
  );

  console.log('\n=== Результаты ===');
  console.log(`  Категории: ${mainCategories.length}`);
  console.log(`  Детали категорий: ${categoryDetails.length}`);
  console.log(`  Производители: ${allManufacturers.length}`);
}

run().catch(console.error);

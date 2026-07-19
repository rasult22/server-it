const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const pLimit = require('p-limit');
const { fetchPage, sleep, extractSlugFromUrl } = require('./utils');
const config = require('./config');

const limit = pLimit(config.CONCURRENCY);

const BATCH_SIZE = 500;
const PROGRESS_FILE = path.join(config.DATA_DIR, 'products-progress.json');

function loadProgress() {
  if (fs.existsSync(PROGRESS_FILE)) {
    return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
  }
  return { lastIndex: 0, totalParsed: 0, errors: 0 };
}

function saveProgress(progress) {
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
}

async function parseProductPage(url) {
  const normalizedUrl = url.replace('http://', 'https://');
  const html = await fetchPage(normalizedUrl);
  if (!html) return null;

  const $ = cheerio.load(html);

  const title = $('h1').first().text().trim();
  if (!title) return null;

  const breadcrumbs = [];
  $('ul.breadcrumb li').each((_, el) => {
    const text = $(el).text().trim();
    const link = $(el).find('a').attr('href') || null;
    if (text) breadcrumbs.push({ text, link });
  });

  let manufacturer = breadcrumbs.length >= 2 ? breadcrumbs[1]?.text : '';
  let category = breadcrumbs.length >= 3 ? breadcrumbs[2]?.text : '';

  const images = [];
  $('img.img-responsive, .product-image img, .image img, .thumbnails img, a.thumbnail img').each((_, el) => {
    const src = $(el).attr('src') || $(el).attr('data-src') || '';
    if (src && !src.includes('logo') && !src.includes('banner') && !src.includes('icon')) {
      let fullSrc = src.startsWith('http') ? src : `${config.BASE_URL}${src}`;
      fullSrc = fullSrc.replace(/-(cart_default|small_default|medium_default|home_default|large_default)\//, '-thickbox_default/');
      if (!images.includes(fullSrc)) images.push(fullSrc);
    }
  });

  const mainImage = images[0] || null;

  const description = $('meta[name="description"]').attr('content') || '';

  const specs = {};
  $('table.table tr, .tab-content table tr, .specification tr').each((_, el) => {
    const cells = $(el).find('td');
    if (cells.length >= 2) {
      const key = $(cells[0]).text().trim();
      const val = $(cells[1]).text().trim();
      if (key && val) specs[key] = val;
    }
  });

  const detailText = $('#tab-description, .tab-content .tab-pane').first().text().trim();

  const inStock = $('body').text().includes('В наличии') ||
    $('body').text().includes('в наличии');

  const articulMatch = title.match(/^([A-Z0-9][-A-Z0-9#/]*)/i);
  const articul = articulMatch ? articulMatch[1] : title;

  if (!manufacturer || !category) {
    const urlPath = new URL(normalizedUrl).pathname;
    const parts = urlPath.split('/').filter(Boolean);
    if (parts.length >= 1) {
      const catSlug = parts[0];
      const brandMatch = catSlug.match(/(ibm|dell|hp|hpe|cisco|lenovo|oracle|netapp|juniper|huawei|fujitsu|hitachi|avaya|asus|apc|brocade|buffalo|d-link|emc|extreme|intel|kingston|microsoft|netgear|nvidia|qnap|samsung|seagate|supermicro|vmware|wd|zyxel|3com|adaptec|aruba|mellanox|polycom|toshiba|ubiquiti)/i);
      if (brandMatch && !manufacturer) {
        manufacturer = brandMatch[1].toUpperCase();
      }
      if (!category && parts.length >= 1) {
        category = catSlug
          .replace(/-/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase());
      }
    }
  }

  const relatedProducts = [];
  $('.related-products .product-thumb, .owl-item .product-thumb').each((_, el) => {
    const $el = $(el);
    const relName = $el.find('h4 a, .caption a').first().text().trim();
    const relUrl = $el.find('a').first().attr('href') || '';
    if (relName && relUrl) {
      relatedProducts.push({
        name: relName,
        url: relUrl.startsWith('http') ? relUrl : `${config.BASE_URL}${relUrl}`,
      });
    }
  });

  return {
    url: normalizedUrl,
    slug: extractSlugFromUrl(normalizedUrl),
    title,
    articul,
    manufacturer,
    category,
    description,
    detailText: detailText.substring(0, 1000),
    specs,
    images,
    mainImage,
    inStock,
    breadcrumbs,
    relatedProducts: relatedProducts.slice(0, 10),
  };
}

async function run() {
  const args = process.argv.slice(2);
  const maxProducts = args.includes('--max')
    ? parseInt(args[args.indexOf('--max') + 1], 10)
    : Infinity;
  const startFrom = args.includes('--from')
    ? parseInt(args[args.indexOf('--from') + 1], 10)
    : 0;
  const resume = args.includes('--resume');

  const sitemapData = JSON.parse(
    fs.readFileSync(path.join(config.DATA_DIR, 'sitemap-urls.json'), 'utf8')
  );

  const allUrls = sitemapData.products.map(p =>
    (typeof p === 'string' ? p : p.loc).replace('http://', 'https://')
  );

  console.log(`=== Парсинг товаров ===`);
  console.log(`Всего URL: ${allUrls.length}`);

  let progress = resume ? loadProgress() : { lastIndex: startFrom, totalParsed: 0, errors: 0 };
  const startIndex = progress.lastIndex;
  const endIndex = Math.min(allUrls.length, startIndex + maxProducts);

  console.log(`Парсим с ${startIndex} по ${endIndex} (${endIndex - startIndex} товаров)\n`);

  const urlsToProcess = allUrls.slice(startIndex, endIndex);

  for (let batchStart = 0; batchStart < urlsToProcess.length; batchStart += BATCH_SIZE) {
    const batch = urlsToProcess.slice(batchStart, batchStart + BATCH_SIZE);
    const batchNum = Math.floor(batchStart / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(urlsToProcess.length / BATCH_SIZE);
    const batchProducts = [];

    console.log(`Пакет ${batchNum}/${totalBatches} (${batch.length} URL)...`);

    const tasks = batch.map((url, i) =>
      limit(async () => {
        const product = await parseProductPage(url);
        if (product) {
          batchProducts.push(product);
        } else {
          progress.errors++;
        }
        const globalIdx = startIndex + batchStart + i + 1;
        if ((batchStart + i + 1) % 50 === 0) {
          const pct = ((globalIdx / endIndex) * 100).toFixed(1);
          console.log(`  ${globalIdx}/${endIndex} (${pct}%) — ok: ${progress.totalParsed + batchProducts.length}, ошибок: ${progress.errors}`);
        }
        await sleep(config.DELAY_MS);
      })
    );

    await Promise.all(tasks);

    const batchFile = path.join(
      config.PRODUCTS_DIR,
      `products_batch_${String(startIndex + batchStart).padStart(6, '0')}.json`
    );
    fs.writeFileSync(batchFile, JSON.stringify(batchProducts, null, 2));

    progress.totalParsed += batchProducts.length;
    progress.lastIndex = startIndex + batchStart + batch.length;
    saveProgress(progress);

    console.log(`  Сохранено ${batchProducts.length} товаров в ${path.basename(batchFile)}\n`);
  }

  console.log(`\n=== Итого ===`);
  console.log(`  Спарсено: ${progress.totalParsed}`);
  console.log(`  Ошибок: ${progress.errors}`);
  console.log(`  Последний индекс: ${progress.lastIndex}`);
}

run().catch(console.error);

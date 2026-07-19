const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const { fetchPage, sleep, extractSlugFromUrl } = require('./utils');
const config = require('./config');

const CONTENT_PAGES = [
  { slug: 'about', url: '/o-kompanii-server-it', title: 'О компании' },
  { slug: 'contacts', url: '/kontakty-kompanii-server-it', title: 'Контакты' },
  { slug: 'payment-delivery', url: '/usloviya-oplati-i-dostavki', title: 'Условия оплаты и доставки' },
  { slug: 'partnership', url: '/partnerstvo-server-it', title: 'Партнёрство' },
  { slug: 'services-main', url: '/it-uslugi-dlya-biznesa', title: 'IT услуги для бизнеса' },
  { slug: 'sales', url: '/prodazha-servernogo-oborudovaniya', title: 'Продажа серверного оборудования' },
  { slug: 'it-solutions', url: '/razrabotka-it-reshenij', title: 'Разработка IT решений' },
  { slug: 'documentation', url: '/razrabotka-dokumentacii', title: 'Разработка документации' },
  { slug: 'ip-telephony', url: '/organizatsiya-ip-telefonii-dlya-biznesa', title: 'IP телефония' },
  { slug: 'small-business', url: '/servery-dlya-malogo-biznesa', title: 'Серверы для малого бизнеса' },
  { slug: 'server-1c', url: '/server-dlya-1s', title: 'Серверы для 1С' },
  { slug: 'ha-cluster', url: '/otkazoustojchivyj-klaster', title: 'Отказоустойчивый кластер' },
  { slug: 'ssd-storage', url: '/skhd-na-ssd-diskakh', title: 'СХД на SSD дисках' },
];

async function parseContentPage(pageInfo) {
  const url = `${config.BASE_URL}${pageInfo.url}`;
  console.log(`  Парсинг: ${pageInfo.title} (${url})`);

  const html = await fetchPage(url);
  if (!html) {
    console.log(`    ✗ Не удалось загрузить`);
    return null;
  }

  const $ = cheerio.load(html);

  const title = $('h1').first().text().trim() || pageInfo.title;
  const metaDescription = $('meta[name="description"]').attr('content') || '';

  const content = [];
  $('#content, .content, main, article, .page-content').first()
    .find('p, h2, h3, h4, ul, ol, table, blockquote')
    .each((_, el) => {
      const tag = el.tagName;
      const text = $(el).text().trim();
      if (text) {
        if (tag === 'table') {
          const rows = [];
          $(el).find('tr').each((_, tr) => {
            const cells = [];
            $(tr).find('td, th').each((_, td) => cells.push($(td).text().trim()));
            rows.push(cells);
          });
          content.push({ type: 'table', rows });
        } else {
          content.push({ type: tag, text });
        }
      }
    });

  const bodyText = $('body').text();
  if (content.length === 0) {
    const mainText = bodyText
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 5000);
    content.push({ type: 'text', text: mainText });
  }

  const images = [];
  $('#content img, .content img, main img, article img').each((_, el) => {
    const src = $(el).attr('src') || '';
    const alt = $(el).attr('alt') || '';
    if (src && !src.includes('logo') && !src.includes('icon')) {
      images.push({
        src: src.startsWith('http') ? src : `${config.BASE_URL}${src}`,
        alt,
      });
    }
  });

  return {
    slug: pageInfo.slug,
    url,
    title,
    metaDescription,
    content,
    images,
  };
}

async function parseReviews() {
  console.log('\nПарсинг отзывов...');
  const reviews = [];
  let page = 1;

  while (page <= 6) {
    const url = page === 1
      ? `${config.BASE_URL}/blog-server-it/category/3_otzyvy-server-it.html`
      : `${config.BASE_URL}/blog-server-it/category/3_otzyvy-server-it.html?p=${page}`;

    const html = await fetchPage(url);
    if (!html) break;

    const $ = cheerio.load(html);
    const countBefore = reviews.length;

    $('article, .blog-post, .post-item, .article-item').each((_, el) => {
      const $el = $(el);
      const title = $el.find('h2 a, h3 a, .title a').first().text().trim();
      const link = $el.find('h2 a, h3 a, .title a').first().attr('href') || '';
      const img = $el.find('img').first().attr('src') || '';
      const excerpt = $el.find('p, .description, .excerpt').first().text().trim();

      if (title) {
        reviews.push({
          title,
          url: link.startsWith('http') ? link : `${config.BASE_URL}${link}`,
          image: img ? (img.startsWith('http') ? img : `${config.BASE_URL}${img}`) : null,
          excerpt: excerpt.substring(0, 300),
        });
      }
    });

    if (reviews.length === countBefore) {
      $('a[href*="blog-server-it"]').each((_, el) => {
        const href = $(el).attr('href') || '';
        const text = $(el).text().trim();
        if (
          text.length > 10 &&
          href.includes('otzyvy') === false &&
          href.includes('.html') &&
          !reviews.find(r => r.url.includes(href))
        ) {
          reviews.push({
            title: text,
            url: href.startsWith('http') ? href : `${config.BASE_URL}${href}`,
            image: null,
            excerpt: '',
          });
        }
      });
    }

    console.log(`  Страница ${page}: ${reviews.length - countBefore} отзывов`);
    if (reviews.length === countBefore) break;
    page++;
    await sleep(config.DELAY_MS);
  }

  return reviews;
}

async function parseBlogArticles() {
  console.log('\nПарсинг статей блога (IT-решения)...');
  const articles = [];

  const url = `${config.BASE_URL}/blog-server-it/category/5_it-resheniya.html`;
  const html = await fetchPage(url);
  if (!html) return articles;

  const $ = cheerio.load(html);

  $('a[href*="blog-server-it"]').each((_, el) => {
    const href = $(el).attr('href') || '';
    const text = $(el).text().trim();
    if (
      text.length > 5 &&
      href.includes('.html') &&
      !href.includes('category') &&
      !articles.find(a => a.url.includes(href))
    ) {
      articles.push({
        title: text,
        url: href.startsWith('http') ? href : `${config.BASE_URL}${href}`,
        slug: href.split('/').pop()?.replace('.html', '') || '',
      });
    }
  });

  console.log(`  Найдено ${articles.length} статей`);

  for (const article of articles) {
    const articleHtml = await fetchPage(article.url);
    if (!articleHtml) continue;

    const $a = cheerio.load(articleHtml);
    article.title = $a('h1').first().text().trim() || article.title;
    article.metaDescription = $a('meta[name="description"]').attr('content') || '';

    const contentParts = [];
    $a('#content p, #content h2, #content h3, #content ul, #content ol, .article-content p, .post-content p').each((_, el) => {
      const text = $a(el).text().trim();
      if (text) contentParts.push({ type: el.tagName, text });
    });
    article.content = contentParts;

    const images = [];
    $a('#content img, .article-content img').each((_, el) => {
      const src = $a(el).attr('src') || '';
      if (src) images.push(src.startsWith('http') ? src : `${config.BASE_URL}${src}`);
    });
    article.images = images;

    await sleep(config.DELAY_MS);
  }

  return articles;
}

async function run() {
  console.log('=== Парсинг контентных страниц ===\n');

  console.log('Информационные страницы:');
  const contentPages = [];
  for (const pageInfo of CONTENT_PAGES) {
    const data = await parseContentPage(pageInfo);
    if (data) contentPages.push(data);
    await sleep(config.DELAY_MS);
  }

  const reviews = await parseReviews();
  const articles = await parseBlogArticles();

  fs.writeFileSync(
    path.join(config.CONTENT_DIR, 'pages.json'),
    JSON.stringify(contentPages, null, 2)
  );
  fs.writeFileSync(
    path.join(config.REVIEWS_DIR, 'reviews.json'),
    JSON.stringify(reviews, null, 2)
  );
  fs.writeFileSync(
    path.join(config.BLOG_DIR, 'articles.json'),
    JSON.stringify(articles, null, 2)
  );

  console.log('\n=== Результаты ===');
  console.log(`  Контентные страницы: ${contentPages.length}`);
  console.log(`  Отзывы: ${reviews.length}`);
  console.log(`  Статьи блога: ${articles.length}`);
}

run().catch(console.error);

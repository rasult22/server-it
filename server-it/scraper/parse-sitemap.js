const xml2js = require('xml2js');
const fs = require('fs');
const path = require('path');
const { fetchPage } = require('./utils');
const config = require('./config');

async function parseSitemapXml(url) {
  console.log(`Загрузка sitemap: ${url}`);
  const xml = await fetchPage(url);
  if (!xml) {
    console.error(`Не удалось загрузить: ${url}`);
    return [];
  }

  const result = await xml2js.parseStringPromise(xml);

  if (result.sitemapindex) {
    return result.sitemapindex.sitemap.map(s => s.loc[0]);
  }

  if (result.urlset) {
    return result.urlset.url.map(u => ({
      loc: u.loc[0],
      lastmod: u.lastmod?.[0] || null,
      priority: u.priority?.[0] || null,
    }));
  }

  return [];
}

function classifyUrl(url) {
  const path = new URL(url).pathname;

  if (path === '/' || path === '/home') return 'home';
  if (path.startsWith('/catalog-servernogo-oborudovaniya')) return 'catalog';
  if (path.startsWith('/proizvoditeli-servernogo-oborudovaniya')) return 'manufacturers-page';
  if (path.startsWith('/configurator')) return 'configurator';
  if (path.startsWith('/blog-server-it')) return 'blog';
  if (path.startsWith('/o-kompanii')) return 'about';
  if (path.startsWith('/kontakty')) return 'contacts';
  if (path.startsWith('/usloviya-oplati')) return 'payment';
  if (path.startsWith('/partnerstvo')) return 'partnership';
  if (path.startsWith('/it-uslugi')) return 'services';
  if (path.startsWith('/prodazha-servernogo')) return 'services';
  if (path.startsWith('/razrabotka-')) return 'services';
  if (path.startsWith('/organizatsiya-ip')) return 'services';
  if (path.startsWith('/servery-dlya-malogo')) return 'services';
  if (path.startsWith('/server-dlya-1s')) return 'services';
  if (path.startsWith('/otkazoustojchivyj')) return 'services';
  if (path.startsWith('/skhd-na-ssd')) return 'services';

  const brandPatterns = [
    'cisco', 'dell', 'hp', 'ibm', 'lenovo', 'oracle', 'netapp', 'juniper',
    'huawei', 'fujitsu', 'hitachi', 'avaya', 'axis', 'asus', 'apc', 'brocade',
    'buffalo', 'd-link', 'emc', 'extreme', 'intel', 'kingston', 'microsoft',
    'netgear', 'nvidia', 'qnap', 'samsung', 'seagate', 'supermicro', 'vmware',
    'wd', 'zyxel', '3com', 'adaptec', 'allied', 'aruba', 'asustor', 'aten',
    'axus', 'cisco-small', 'hpe', 'mellanox', 'mitel', 'moxa', 'polycom',
    'promise', 'qlogic', 'quantum', 'ruckus', 'synology', 'toshiba', 'tp-link',
    'trendnet', 'ubiquiti', 'veeam', 'western'
  ];

  for (const brand of brandPatterns) {
    if (path.startsWith(`/${brand}`)) return 'product-category';
  }

  return 'product-category';
}

async function run() {
  console.log('=== Парсинг Sitemap ===\n');

  const categoryUrls = await parseSitemapXml(config.SITEMAP_CATEGORIES);
  console.log(`Категории: ${categoryUrls.length} URL\n`);

  const classified = {};
  for (const item of categoryUrls) {
    const url = typeof item === 'string' ? item : item.loc;
    const type = classifyUrl(url);
    if (!classified[type]) classified[type] = [];
    classified[type].push(url);
  }

  console.log('Классификация URL:');
  for (const [type, urls] of Object.entries(classified)) {
    console.log(`  ${type}: ${urls.length}`);
  }

  const allProductUrls = [];
  for (const sitemapUrl of config.SITEMAP_PRODUCTS) {
    const urls = await parseSitemapXml(sitemapUrl);
    console.log(`\n${sitemapUrl}: ${urls.length} товаров`);
    allProductUrls.push(...urls);
  }

  console.log(`\nВсего товарных URL: ${allProductUrls.length}`);

  const outputPath = path.join(config.DATA_DIR, 'sitemap-urls.json');
  fs.writeFileSync(outputPath, JSON.stringify({
    categories: categoryUrls,
    products: allProductUrls,
    classified,
    stats: {
      totalCategories: categoryUrls.length,
      totalProducts: allProductUrls.length,
      byType: Object.fromEntries(
        Object.entries(classified).map(([k, v]) => [k, v.length])
      ),
    },
  }, null, 2));

  console.log(`\nСохранено в ${outputPath}`);
}

run().catch(console.error);

const axios = require('axios');
const config = require('./config');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchPage(url, retries = config.MAX_RETRIES) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await axios.get(url, {
        headers: config.HEADERS,
        timeout: config.REQUEST_TIMEOUT,
        responseType: 'text',
      });
      return response.data;
    } catch (err) {
      const status = err.response?.status;
      console.error(`  [${attempt}/${retries}] Ошибка ${status || err.code} для ${url}`);
      if (attempt < retries) {
        await sleep(config.DELAY_MS * attempt * 2);
      }
    }
  }
  return null;
}

function sanitizeFilename(str) {
  return str.replace(/[^a-zA-Z0-9а-яА-ЯёЁ_-]/g, '_').substring(0, 200);
}

function extractSlugFromUrl(url) {
  const path = new URL(url).pathname;
  return path.replace(/^\/|\/$/g, '').replace(/\//g, '__');
}

module.exports = { sleep, fetchPage, sanitizeFilename, extractSlugFromUrl };

const { tavily } = require('@tavily/core');

const apiKey = process.env.TAVILY_API_KEY;

if (!apiKey) {
  throw new Error('TAVILY_API_KEY manquant dans .env');
}

const tvly = tavily({ apiKey });

function pickDomainsForQuery(query) {
  const q = String(query || '').toLowerCase();

  if (
    q.includes('immigration') ||
    q.includes('visa') ||
    q.includes('ircc') ||
    q.includes('permis')
  ) {
    return ['canada.ca'];
  }

  if (
    q.includes('job') ||
    q.includes('emploi') ||
    q.includes('travail') ||
    q.includes('enseignant') ||
    q.includes('teacher')
  ) {
    return ['jobbank.gc.ca', 'canada.ca'];
  }

  if (
    q.includes('étude') ||
    q.includes('etude') ||
    q.includes('université') ||
    q.includes('universite') ||
    q.includes('college')
  ) {
    return ['educanada.ca', 'universitystudy.ca', 'canada.ca'];
  }

  return ['canada.ca', 'jobbank.gc.ca', 'educanada.ca'];
}

async function searchAndReadWeb(query) {
  const domains = pickDomainsForQuery(query);

  const searchResponse = await tvly.search(query, {
    maxResults: 5,
    topic: 'general',
    searchDepth: 'advanced',
    includeAnswer: false,
    includeRawContent: false,
    includeDomains: domains,
  });

  const results = searchResponse?.results || [];
  const urls = results.map((item) => item.url).filter(Boolean).slice(0, 2);

  if (!urls.length) {
    return {
      results: [],
      extractedPages: [],
      webContext: '',
    };
  }

  const extractResponse = await tvly.extract(urls);
  const extractedPages = extractResponse?.results || [];

  const webContext = extractedPages
    .map((page, index) => {
      const title = page.title || page.url || `Source web ${index + 1}`;
      const url = page.url || '';
      const content = String(page.rawContent || page.content || '').slice(0, 2500);

      return [
        `[Source Web ${index + 1}]`,
        `Titre: ${title}`,
        // `URL: ${url}`,
        content,
      ].join('\n');
    })
    .join('\n\n---\n\n');

  return {
    results,
    extractedPages,
    webContext,
  };
}

module.exports = {
  searchAndReadWeb,
};
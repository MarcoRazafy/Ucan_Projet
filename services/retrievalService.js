const {
  listFilesInFolder,
  extractTextFromDriveFile,
} = require('./googleDriveService');

function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function chunkText(text, options = {}) {
  const chunkSize = options.chunkSize || 1200;
  const overlap = options.overlap || 200;

  const clean = String(text || '').trim();
  if (!clean) return [];

  const chunks = [];
  let start = 0;

  while (start < clean.length) {
    const end = Math.min(start + chunkSize, clean.length);
    const chunk = clean.slice(start, end).trim();

    if (chunk) {
      chunks.push(chunk);
    }

    if (end >= clean.length) break;
    start += chunkSize - overlap;
  }

  return chunks;
}

function scoreChunk(query, chunk) {
  const queryWords = normalizeText(query).split(' ').filter(Boolean);
  const chunkTextNorm = normalizeText(chunk);

  let score = 0;

  for (const word of queryWords) {
    if (word.length < 3) continue;

    const occurrences = chunkTextNorm.split(word).length - 1;
    score += occurrences;
  }

  return score;
}

async function loadKnowledgeChunks() {
  const files = await listFilesInFolder(process.env.GOOGLE_DRIVE_FOLDER_ID);
  const allChunks = [];

  for (const file of files) {
    try {
      const text = await extractTextFromDriveFile(file);
      const chunks = chunkText(text);

      for (const chunk of chunks) {
        allChunks.push({
          fileId: file.id,
          fileName: file.name,
          mimeType: file.mimeType,
          content: chunk,
        });
      }
    } catch (error) {
      console.error(`Erreur lecture fichier ${file.name}:`, error.message);
    }
  }

  return allChunks;
}

async function retrieveRelevantChunks(query, options = {}) {
  const topK = options.topK || 4;
  const chunks = await loadKnowledgeChunks();

  const ranked = chunks
    .map((chunk) => ({
      ...chunk,
      score: scoreChunk(query, chunk.content),
    }))
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return ranked;
}

function buildContextFromChunks(chunks) {
  if (!Array.isArray(chunks) || !chunks.length) {
    return '';
  }

  return chunks
    .map((chunk, index) => {
      return [
        `[Source ${index + 1}]`,
        `Document: ${chunk.fileName}`,
        chunk.content,
      ].join('\n');
    })
    .join('\n\n---\n\n');
}

module.exports = {
  chunkText,
  retrieveRelevantChunks,
  buildContextFromChunks,
};
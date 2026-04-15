const { Mistral } = require('@mistralai/mistralai');

const apiKey = process.env.MISTRAL_API_KEY;

if (!apiKey) {
  throw new Error('MISTRAL_API_KEY manquant dans .env');
}

const mistral = new Mistral({ apiKey });

function cleanAiResponse(text) {
  return String(text || '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/#+\s?/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/_{1,}/g, '')
    .replace(/\/{3,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function createEmbedding(input) {
  const text = String(input || '').trim();

  if (!text) {
    throw new Error('Texte requis pour créer un embedding');
  }

  const response = await mistral.embeddings.create({
    model: 'mistral-embed',
    inputs: [text],
  });

  const embedding = response?.data?.[0]?.embedding;

  if (!embedding) {
    throw new Error('Embedding introuvable dans la réponse Mistral');
  }

  return embedding;
}

async function createEmbeddings(texts) {
  const inputs = Array.isArray(texts)
    ? texts.map((t) => String(t || '').trim()).filter(Boolean)
    : [];

  if (!inputs.length) {
    throw new Error('Liste de textes vide pour createEmbeddings');
  }

  const response = await mistral.embeddings.create({
    model: 'mistral-embed',
    inputs,
  });

  const embeddings = response?.data?.map((item) => item.embedding) || [];

  if (!embeddings.length) {
    throw new Error('Aucun embedding reçu depuis Mistral');
  }

  return embeddings;
}

async function generateChatReply({ messages }) {
  if (!Array.isArray(messages) || !messages.length) {
    throw new Error('Messages requis pour generateChatReply');
  }

  const response = await mistral.chat.complete({
    model: 'mistral-small-latest',
    messages,
  });

  const reply = response?.choices?.[0]?.message?.content;

  if (!reply) {
    throw new Error('Réponse vide reçue depuis Mistral');
  }

  return cleanAiResponse(
    typeof reply === 'string' ? reply : String(reply)
  );
}

module.exports = {
  createEmbedding,
  createEmbeddings,
  generateChatReply,
};
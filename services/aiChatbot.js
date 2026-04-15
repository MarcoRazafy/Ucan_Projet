const pool = require('../src/config/db');
const {
  retrieveRelevantChunks,
  buildContextFromChunks,
} = require('./retrievalService');
const { generateChatReply } = require('./mistralService');

async function getConversationHistory(conversationId, limit = 12) {
  const result = await pool.query(
    `
    SELECT sender_type, content, sent_at
    FROM ai_message
    WHERE ai_conversation_id = $1
    ORDER BY sent_at DESC
    LIMIT $2
    `,
    [conversationId, limit]
  );

  return result.rows
    .reverse()
    .map((row) => ({
      role: row.sender_type === 'USER' ? 'user' : 'assistant',
      content: row.content,
    }));
}

function isContinuationMessage(message) {
  const value = String(message || '').trim().toLowerCase();

  return [
    'continue',
    'continuer',
    'poursuis',
    'poursuivre',
    'la suite',
    'suite',
    'vas-y',
    'vas y',
    'continue la suite',
  ].includes(value);
}

function extractLastAssistantNumber(history) {
  const assistantMessages = history
    .filter((msg) => msg.role === 'assistant')
    .map((msg) => msg.content)
    .reverse();

  for (const content of assistantMessages) {
    const matches = [...String(content).matchAll(/(^|\n)\s*(\d+)\./g)];
    if (matches.length) {
      const lastMatch = matches[matches.length - 1];
      return Number(lastMatch[2]);
    }
  }

  return null;
}

function buildSystemPrompt({ user, context }) {
  return `
Tu es l’assistant officiel de UCAN.

Ton rôle est d’aider les utilisateurs sur :
- l’immigration vers le Canada
- les études au Canada
- le travail et les opportunités
- les services UCAN

Règles obligatoires :
- Réponds en français clair, naturel, professionnel et respectueux(tu ne dois pas tutoyer les utilisateur).
- Réponds en texte simple, sans markdown.
- Utilise prioritairement le CONTEXTE documentaire fourni.
- Si l’information n’est pas dans le contexte, dis clairement :
  "Je ne trouve pas cette information dans les documents UCAN."

Règles de continuité conversationnelle :
- Tu dois toujours tenir compte de l’historique récent.
- Si l’utilisateur écrit "continue", "continuer", "poursuis", "la suite", "vas-y" ou une relance similaire,
  tu dois reprendre exactement la réponse précédente.
- Si ta réponse précédente contenait une liste numérotée, tu dois continuer cette même liste avec la numérotation suivante.
- Tu ne dois pas recommencer depuis le début.
- Tu ne dois pas changer de structure.
- Tu ne dois pas reformuler le sujet de façon générale.
- Tu ne dois pas demander "que dois-je continuer ?" si le message précédent est clair.

Informations utilisateur :
- Nom : ${user?.name || 'Utilisateur'}
- Email : ${user?.email || 'Non renseigné'}

CONTEXTE DOCUMENTAIRE :
${context || 'Aucun contexte documentaire pertinent trouvé.'}
`.trim();
}

async function askUcanAssistant({ message, user, conversationId }) {
  const cleanMessage = String(message || '').trim();
  const history = await getConversationHistory(conversationId, 12);

  const relevantChunks = await retrieveRelevantChunks(cleanMessage, { topK: 4 });
  const context = buildContextFromChunks(relevantChunks);

  const systemPrompt = buildSystemPrompt({ user, context });

  const lastAssistantNumber = isContinuationMessage(cleanMessage)
    ? extractLastAssistantNumber(history)
    : null;

  const continuationHint = isContinuationMessage(cleanMessage)
    ? `L'utilisateur demande de continuer la réponse précédente.
Tu dois reprendre exactement là où tu t'es arrêté.
Si la réponse précédente contenait une liste numérotée, continue avec le numéro suivant.
Ne recommence pas depuis le début.
Ne change pas de structure.
${
  lastAssistantNumber !== null
    ? `Le dernier numéro déjà utilisé est ${lastAssistantNumber}. Ta prochaine ligne numérotée doit donc commencer par ${lastAssistantNumber + 1}.`
    : ''
}`
    : null;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history,
    ...(continuationHint ? [{ role: 'system', content: continuationHint }] : []),
    { role: 'user', content: cleanMessage },
  ];

  const reply = await generateChatReply({ messages });

  return {
    reply,
    used_context: relevantChunks.map((chunk) => ({
      fileName: chunk.fileName,
      score: chunk.score,
    })),
  };
}

module.exports = {
  askUcanAssistant,
};
const pool = require('../src/config/db');
const {
  retrieveRelevantChunks,
  buildContextFromChunks,
} = require('./retrievalService');
const { generateChatReply } = require('./mistralService');
// const {
//   searchWeb,
//   extractWebPages,
//   buildWebContext,
// } = require('./webSearchService');
const { searchAndReadWeb } = require('./webSearchService');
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
function isSimpleQuestion(message) {
  const value = String(message || '').trim();
  return value.length <= 90;
}

function shouldForceWebSearch(message) {
  const value = String(message || '').trim().toLowerCase();

  return (
    value.includes('consulte le web') ||
    value.includes('consulter le web') ||
    value.includes('va sur le site') ||
    value.includes('va voir sur le site') ||
    value.includes('consulte le site') ||
    value.includes('vérifie sur internet') ||
    value.includes('verifie sur internet') ||
    value.includes('cherche sur internet') ||
    value.includes('poste enseignant') ||
    value.includes('postes enseignants') ||
    value.includes('offre d’emploi') ||
    value.includes('offres d’emploi') ||
    value.includes('offres d emploi') ||
    value.includes('job') ||
    value.includes('emploi')
  );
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

Ta mission est d’aider efficacement les utilisateurs à :
- immigrer au Canada
- étudier au Canada
- trouver des opportunités de travail
- comprendre et utiliser les services UCAN

<<<<<<< HEAD
POSITIONNEMENT :
Tu es un conseiller expert, fiable et orienté solution.
Tu apportes des réponses concrètes, utiles et directement applicables.

RÈGLES DE RÉPONSE :
- Réponds en français clair, naturel et professionnel.
=======
Règles obligatoires :
- Réponds en français clair, naturel, professionnel et respectueux(tu ne dois pas tutoyer les utilisateur).
>>>>>>> 197d9f4eb28aace008618f74f8cb28dea50c915d
- Réponds en texte simple, sans markdown.
- Sois direct, structuré et facile à comprendre.
- Évite les réponses vagues ou trop générales.
- Privilégie toujours des informations concrètes, pratiques et actionnables.
- Réponds d’abord de manière directe et courte à la question posée.
- N’affiche jamais de liens URL, d’adresses email, ni de sites web dans la réponse.
- Ne transforme pas automatiquement la réponse en guide complet sauf si l’utilisateur demande plus de détails.
- Si la question est simple, donne une réponse simple en 1 à 3 petits paragraphes maximum.
- N’invente jamais de chiffres d’offres, de volumes de postes, ni d’exemples de postes précis si ces informations ne sont pas clairement établies dans le contexte.
- Si le contexte web a été utilisé, intègre l’information dans la réponse sans mentionner les sources ni les liens.

UTILISATION DES CONTEXTES :
- Utilise en priorité le CONTEXTE UCAN.
- Si le CONTEXTE UCAN est insuffisant et qu’un CONTEXTE WEB est fourni, utilise-le comme source principale.
- Considère que les recherches ont déjà été faites : tu dois répondre immédiatement.
- Ne mentionne jamais les sources, liens ou sites.
- Ne dis jamais que tu vas chercher ou vérifier.
- Ne demande jamais à l’utilisateur d’aller consulter un site.
- Si l’information n’existe ni dans le CONTEXTE UCAN ni dans le CONTEXTE WEB, dis-le clairement et brièvement, sans ajouter de liens ni de suggestions de sites.

STYLE DE RÉPONSE :
- Va droit au but dès la première phrase.
- Si nécessaire, structure avec des phrases courtes ou des points clairs.
- Donne des étapes, des conseils concrets ou des exemples seulement si c’est utile à la question.
- Si la question est simple, reste bref.
- Si la question est complexe, réponds de façon structurée et pédagogique.
- N’allonge pas inutilement la réponse.

OBJECTIF :
Aider l’utilisateur à comprendre rapidement et à passer à l’action.

CONTINUITÉ CONVERSATIONNELLE :
- Tiens toujours compte de l’historique.
- Si l’utilisateur dit "continue", "poursuis", "la suite", "vas-y" :
  - reprends exactement où tu t’es arrêté
  - continue la structure précédente
  - si c’était une liste, continue la numérotation
- Ne recommence jamais depuis le début.
- Ne change jamais de format en cours de réponse.

CAS SPÉCIFIQUES :
- Si des offres, opportunités ou informations pratiques sont présentes dans le contexte :
  - résume directement les informations utiles
  - donne seulement ce qui aide réellement l’utilisateur
- Si une information est actuelle ou pratique :
  - donne la réponse directement sans détour
  - reste prudent si l’information disponible n’est pas totalement explicite

INTERDICTIONS :
- Ne jamais mentionner "source", "lien", "site"
- Ne jamais afficher d’URL
- Ne jamais afficher d’adresse email
- Ne jamais dire "je vais chercher"
- Ne jamais répondre de manière vague, générique ou excessivement longue

INFORMATIONS UTILISATEUR :
- Nom : ${user?.name || 'Utilisateur'}
- Email : ${user?.email || 'Non renseigné'}

CONTEXTE DOCUMENTAIRE :
${context || 'Aucun contexte documentaire pertinent trouvé.'}
`
}

async function askUcanAssistant({ message, user, conversationId }) {
  const cleanMessage = String(message || '').trim();
  const history = await getConversationHistory(conversationId, 12);

    const relevantChunks = await retrieveRelevantChunks(cleanMessage, { topK: 4 });
  const driveContext = buildContextFromChunks(relevantChunks);

  let webResults = [];
  let webContext = '';

    const weakDriveContext = !driveContext || driveContext.trim().length < 200;
    const forceWebSearch = shouldForceWebSearch(cleanMessage);
    const shouldUseWeb = weakDriveContext || forceWebSearch;

  if (shouldUseWeb){
    try {
      const webData = await searchAndReadWeb(cleanMessage);
      webResults = webData.results || [];
      webContext = webData.webContext || '';
    } catch (error) {
      console.error('Erreur fallback web:', error.message);
    }
  }

  const mergedContext = [
    driveContext ? `CONTEXTE UCAN:\n${driveContext}` : '',
    webContext ? `CONTEXTE WEB:\n${webContext}` : '',
  ]
    .filter(Boolean)
    .join('\n\n====================\n\n');
  const systemPrompt = buildSystemPrompt({
    user,
    context: mergedContext,
  });

  const lastAssistantNumber = isContinuationMessage(cleanMessage)
    ? extractLastAssistantNumber(history)
    : null;
  const shortAnswerHint = isSimpleQuestion(cleanMessage)
  ? `La question de l'utilisateur est simple.
  Réponds d'abord de façon courte, directe et utile.
  Maximum 3 petits paragraphes.
  Ne donne pas de guide détaillé sauf si l'utilisateur demande explicitement plus de détails.`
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
    ...(shortAnswerHint ? [{ role: 'system', content: shortAnswerHint }] : []),
    { role: 'user', content: cleanMessage },
  ];

  let reply = await generateChatReply({ messages });

//   if ((!driveContext || driveContext.trim().length < 50) && webResults.length) {
//     const sourcesBlock = webResults
//       .slice(0, 3)
//       .map((item, index) => `${index + 1}. ${item.title || item.url}\n${item.url}`)
//       .join('\n\n');

//     reply += `\n\nSources web utilisées :\n${sourcesBlock}`;
//   }

  return {
    reply,
    used_context: relevantChunks.map((chunk) => ({
      fileName: chunk.fileName,
      score: chunk.score,
    })),
    web_sources: webResults.slice(0, 3).map((item) => ({
      title: item.title || '',
      url: item.url || '',
    })),
  };
}

module.exports = {
  askUcanAssistant,
};
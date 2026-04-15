require('dotenv').config({ path: '../.env' });

const {
  retrieveRelevantChunks,
  buildContextFromChunks,
} = require('./retrievalService');

const { generateChatReply } = require('./mistralService');

async function main() {
  const question = 'comment ca ?';

  const chunks = await retrieveRelevantChunks(question, { topK: 4 });

  console.log('Nombre de chunks trouvés :', chunks.length);

  chunks.forEach((chunk, index) => {
    console.log('\n==============================');
    console.log(`Chunk ${index + 1}`);
    console.log('Document :', chunk.fileName);
    console.log('Score :', chunk.score);
    console.log(chunk.content.slice(0, 500));
  });

  const context = buildContextFromChunks(chunks);

  const reply = await generateChatReply({
    systemPrompt: `
Tu es l’assistant officiel de UCAN.

Réponds uniquement à partir du CONTEXTE ci-dessous.
Ne réponds jamais avec des informations inventées.
Si l'information n'est pas présente dans le contexte, réponds exactement :
Je ne trouve pas cette information dans les documents UCAN.

Réponds en texte simple, sans markdown.

CONTEXTE :
${context}
`,
    userMessage: question,
  });

  console.log('\n==============================');
  console.log('Réponse finale :');
  console.log(reply);
}

main().catch(console.error);

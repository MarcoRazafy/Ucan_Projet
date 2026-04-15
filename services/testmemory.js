require('dotenv').config({ path: '../.env' });

const { askUcanAssistant } = require('./aiChatbot');

async function main() {
  const fakeUser = {
    id: 999999,
    name: 'Test UCAN',
    email: 'test@ucan.local',
  };

  // Mets ici un vrai conversationId existant dans ta base
  const conversationId = 1;

  console.log('=== TEST 1 ===');
  const first = await askUcanAssistant({
    message: 'Donne-moi les étapes pour immigrer au Canada, mais commence seulement par les 3 premières.',
    user: fakeUser,
    conversationId,
  });

  console.log('Réponse 1 :');
  console.log(first.reply);

  console.log('\n=== TEST 2 ===');
  const second = await askUcanAssistant({
    message: 'Continue',
    user: fakeUser,
    conversationId,
  });

  console.log('Réponse 2 :');
  console.log(second.reply);

  console.log('\n=== CONTEXTE UTILISÉ ===');
  console.log(second.used_context);
}

main().catch((error) => {
  console.error('Erreur test mémoire :', error);
});
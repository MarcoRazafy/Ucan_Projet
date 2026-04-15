require('dotenv').config({ path: '../.env' });

const {
  listFilesInFolder,
  extractTextFromDriveFile,
} = require('./googleDriveService');

const { generateChatReply } = require('./mistralService');

async function main() {
  // 1. Récupérer les fichiers
  const files = await listFilesInFolder(process.env.GOOGLE_DRIVE_FOLDER_ID);

  console.log('Nombre de fichiers :', files.length);

  // 2. Prendre le premier fichier (ex: UCAN)
  const file = files[0];

  console.log('Document utilisé :', file.name);

  // 3. Extraire le texte
  const documentText = await extractTextFromDriveFile(file);

  console.log('Texte chargé (extrait) :');
  console.log(documentText.slice(0, 300));

  // 4. Envoyer à Mistral AVEC CONTEXTE
  const reply = await generateChatReply({
    systemPrompt: `
Tu es l’assistant officiel de UCAN.

Tu dois répondre UNIQUEMENT à partir du CONTEXTE ci-dessous.
N’utilise aucun format Markdown.
N’utilise pas **, *, #, -, _, ou ///.
Réponds en texte brut simple, clair et naturel.
Si l’information n’est pas dans le contexte, dis :
"Je ne trouve pas cette information dans les documents UCAN."


CONTEXTE :
${documentText}
`,
    userMessage: 'c’est quoi UCAN ?',
  });

  console.log('\nRéponse IA :');
  console.log(reply);
}

main().catch(console.error);
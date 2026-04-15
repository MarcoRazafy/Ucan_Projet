require('dotenv').config({ path: '../.env' });
const {
  listFilesInFolder,
  extractTextFromDriveFile,
} = require('./googleDriveService');

async function main() {
  const files = await listFilesInFolder(process.env.GOOGLE_DRIVE_FOLDER_ID);

  console.log('Nombre de fichiers :', files.length);

  for (const file of files) {
    console.log('\n==============================');
    console.log('Nom :', file.name);
    console.log('Type :', file.mimeType);

    try {
      const text = await extractTextFromDriveFile(file);
      console.log('Aperçu :');
      console.log(text.slice(0, 500));
    } catch (error) {
      console.error('Erreur extraction :', error.message);
    }
  }
}

main().catch(console.error);
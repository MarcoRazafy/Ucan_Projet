const { google } = require('googleapis');

function getGooglePrivateKey() {
  const key = process.env.GOOGLE_PRIVATE_KEY || '';
  return key.replace(/\\n/g, '\n');
}

function getDriveClient() {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = getGooglePrivateKey();

  if (!clientEmail || !privateKey) {
    throw new Error('Google Drive credentials manquants dans .env');
  }

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: clientEmail,
      private_key: privateKey,
    },
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
  });

  return google.drive({ version: 'v3', auth });
}

async function listFilesInFolder(folderId) {
  if (!folderId) {
    throw new Error('GOOGLE_DRIVE_FOLDER_ID manquant');
  }

  const drive = getDriveClient();

  const res = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields: 'files(id, name, mimeType, modifiedTime)',
    orderBy: 'modifiedTime desc',
    pageSize: 100,
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
  });

  return res.data.files || [];
}

async function exportGoogleDocAsText(fileId) {
  const drive = getDriveClient();

  const res = await drive.files.export(
    {
      fileId,
      mimeType: 'text/plain',
    },
    {
      responseType: 'text',
    }
  );

  return String(res.data || '').trim();
}

async function extractTextFromDriveFile(file) {
  if (!file?.id || !file?.mimeType) {
    throw new Error('Fichier Google Drive invalide');
  }

  if (file.mimeType === 'application/vnd.google-apps.document') {
    return exportGoogleDocAsText(file.id);
  }

  throw new Error(`Type de fichier non pris en charge pour le moment: ${file.mimeType}`);
}

module.exports = {
  getDriveClient,
  listFilesInFolder,
  exportGoogleDocAsText,
  extractTextFromDriveFile,
};
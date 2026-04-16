const { google } = require('googleapis');

async function getDriveClient() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
  });

  const authClient = await auth.getClient();

  return google.drive({
    version: 'v3',
    auth: authClient,
  });
}

async function getWelcomeAttachmentFromDrive() {
  try {
    const drive = await getDriveClient();
    const fileId = process.env.GOOGLE_DRIVE_DOCX_FILE_ID;
    const fileType = (process.env.GOOGLE_DRIVE_FILE_TYPE || 'gdoc').toLowerCase();

    if (!fileId) {
      throw new Error('GOOGLE_DRIVE_DOCX_FILE_ID manquant');
    }

    console.log('Drive debug -> fileId:', fileId);
    console.log('Drive debug -> fileType:', fileType);
    console.log('Drive debug -> service account:', process.env.GOOGLE_CLIENT_EMAIL);

    if (fileType === 'gdoc') {
      const response = await drive.files.export(
        {
          fileId,
          mimeType: 'application/pdf',
        },
        {
          responseType: 'arraybuffer',
        }
      );

      return {
        filename: 'Bienvenue_UCAN.pdf',
        content: Buffer.from(response.data),
        contentType: 'application/pdf',
      };
    }

    const response = await drive.files.get(
      {
        fileId,
        alt: 'media',
      },
      {
        responseType: 'arraybuffer',
      }
    );

    const isPdf = fileType === 'pdf';

    return {
      filename: isPdf ? 'Bienvenue_UCAN.pdf' : 'Bienvenue_UCAN.docx',
      content: Buffer.from(response.data),
      contentType: isPdf
        ? 'application/pdf'
        : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
  } catch (error) {
    console.error('DRIVE ERROR STATUS:', error?.response?.status);
    console.error('DRIVE ERROR DATA:', JSON.stringify(error?.response?.data, null, 2));
    console.error('DRIVE ERROR MESSAGE:', error.message);
    throw error;
  }
}

module.exports = {
  getWelcomeAttachmentFromDrive,
};
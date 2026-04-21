const nodemailer = require('nodemailer');
const { getWelcomeAttachmentFromDrive } = require('./driveService');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

async function sendRegisterWelcomeEmail(user) {
  if (!user?.email) {
    throw new Error("Adresse email utilisateur introuvable");
  }

  const attachment = await getWelcomeAttachmentFromDrive();

  const info = await transporter.sendMail({
    from: `"UCAN" <${process.env.GMAIL_USER}>`,
    to: user.email,
    subject: 'Bienvenue sur UCAN',
    text: `Bonjour ${user.name || ''}, bienvenue sur UCAN. Veuillez consulter le document joint pour les informations importantes et les prochaines étapes. Nous vous invitons également à vous abonner pour profiter pleinement des services UCAN.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #222;">
        <h2>Bonjour ${user.name || 'cher utilisateur'},</h2>
        <p>Bienvenue sur <strong>UCAN</strong>.</p>
        <p>Votre inscription a bien été enregistrée.</p>
        <p>Veuillez consulter le document joint. Il contient des informations importantes pour bien démarrer sur la plateforme.</p>
        <p>Nous vous invitons également à vous abonner après avoir profité de cet abonnement gratuit de une journée pour profiter pleinement des services UCAN.</p>
        <br />
        <p>Cordialement,</p>
        <p><strong>L’équipe UCAN</strong></p>
      </div>
    `,
    attachments: [attachment],
  });

  return info;
}

module.exports = {
  sendRegisterWelcomeEmail,
};
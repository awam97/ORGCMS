import nodemailer from 'nodemailer';

/** Sends a plain text e-mail through the SMTP server in the settings of the deployment. */
export async function sendMail(to: string, subject: string, text: string, fromName: string): Promise<boolean> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env;
  if (!SMTP_HOST || !MAIL_FROM) {
    console.error('E-mail not sent: SMTP_HOST and MAIL_FROM are not set');
    return false;
  }
  try {
    const port = Number(SMTP_PORT || 587);
    const transport = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined });
    await transport.sendMail({ from: { name: fromName, address: MAIL_FROM }, to, subject, text });
    return true;
  } catch (error) {
    console.error('E-mail not sent', error);
    return false;
  }
}

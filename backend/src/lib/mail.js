export async function sendMail({ to, subject, text, replyTo }) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.MAIL_FROM?.trim();
  const fromName = process.env.MAIL_FROM_NAME?.trim();
  const apiUrl = process.env.RESEND_API_URL?.trim() || 'https://api.resend.com/emails';

  if ((process.env.MAIL_DRIVER || '').trim().toLowerCase() !== 'resend') {
    throw new Error('MAIL_DRIVER must be set to "resend" to send email.');
  }
  if (!apiKey) throw new Error('RESEND_API_KEY is required when MAIL_DRIVER=resend.');
  if (!from) throw new Error('MAIL_FROM is required when MAIL_DRIVER=resend.');
  if (!to) throw new Error('A recipient email address is required.');

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromName ? `${fromName} <${from}>` : from,
      to: [to],
      subject,
      text,
      ...(replyTo || process.env.MAIL_REPLY_TO
        ? { reply_to: replyTo || process.env.MAIL_REPLY_TO.trim() }
        : {}),
    }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(`Resend request failed (${response.status}): ${result?.message || result?.error || 'Unknown provider error.'}`);
  }
  return result || {};
}

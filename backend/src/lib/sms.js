// SMS sender for OTP codes.
// Works with almost any SMS provider that has an HTTP API: set SMS_PROVIDER=http
// and fill SMS_API_URL, the auth header and SMS_BODY_TEMPLATE in .env.
// With SMS_PROVIDER=console the code is only printed in the server log (testing).

const env = (k, d = '') => process.env[k] ?? d;

export function smsConfigured() {
  return env('SMS_PROVIDER', 'console') === 'http' && !!env('SMS_API_URL');
}

function fill(template, vars) {
  // Escape values so they stay valid inside the JSON template
  return template.replace(/{{(\w+)}}/g, (_, k) => JSON.stringify(String(vars[k] ?? '')).slice(1, -1));
}

export async function sendSms(to, message) {
  if (!smsConfigured()) {
    console.log(`\n📱 [SMS → ${to}] ${message}\n   (SMS_PROVIDER=console — set up your SMS API in .env to send real messages)\n`);
    return { ok: true, simulated: true };
  }

  const vars = { to, message, sender: env('SMS_SENDER', 'PATRICK') };
  const method = env('SMS_METHOD', 'POST').toUpperCase();
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (env('SMS_AUTH_HEADER_VALUE')) headers[env('SMS_AUTH_HEADER_NAME', 'Authorization')] = env('SMS_AUTH_HEADER_VALUE');

  let url = fill(env('SMS_API_URL'), Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, encodeURIComponent(v)])));
  const init = { method, headers };
  if (method !== 'GET') init.body = fill(env('SMS_BODY_TEMPLATE', '{"to":"{{to}}","text":"{{message}}","sender":"{{sender}}"}'), vars);

  const res = await fetch(url, init);
  const text = await res.text();
  if (!res.ok) {
    console.error('SMS API error', res.status, text.slice(0, 300));
    throw new Error('SMS could not be sent');
  }
  return { ok: true };
}

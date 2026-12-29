
// Seluruh situs dikunci kata sandi. Data aplikasi tersimpan di browser,
// jadi Worker tidak menyediakan API atau database.
const SECURITY_HEADERS = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
  'Strict-Transport-Security': 'max-age=31536000',
};

const reply = (text, status, extra = {}) =>
  new Response(text, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS, ...extra },
  });

const askPassword = () =>
  reply('Perlu kata sandi.', 401, { 'WWW-Authenticate': 'Basic realm="QRISPay", charset="UTF-8"' });

async function sha256(text) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
}

function readPassword(header) {
  try {
    const bytes = Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0));
    const pair = new TextDecoder().decode(bytes);
    const colon = pair.indexOf(':');
    return colon < 0 ? null : pair.slice(colon + 1);
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env) {
    if (!env.APP_PASSWORD || env.APP_PASSWORD.length < 12) {
      return reply('Secret APP_PASSWORD belum diisi (minimal 12 karakter).', 503);
    }

    const header = request.headers.get('Authorization') || '';
    if (!header.startsWith('Basic ')) return askPassword();

    // Dibatasi sebelum kata sandi diperiksa, supaya tebakan beruntun tertahan.
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.LOGIN_LIMITER.limit({ key: ip });
    if (!success) return reply('Terlalu banyak percobaan. Coba lagi semenit lagi.', 429);

    const given = readPassword(header);
    if (given === null) return askPassword();
    const [a, b] = await Promise.all([sha256(given), sha256(env.APP_PASSWORD)]);
    if (!crypto.subtle.timingSafeEqual(a, b)) return askPassword();

    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, asset);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
    return response;
  },
};

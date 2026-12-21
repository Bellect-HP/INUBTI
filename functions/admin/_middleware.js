// INUBTI 管理画面：パスワード（Cloudflareの環境変数 ADMIN_PASSWORD）で保護する
export async function onRequest({ request, env, next }) {
  const pass = env.ADMIN_PASSWORD;
  const deny = (msg) => new Response(msg, { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="INUBTI admin", charset="UTF-8"', 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' } });
  if (!pass) return new Response('管理画面のパスワードが設定されていません（ADMIN_PASSWORD）。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const h = request.headers.get('Authorization') || '';
  if (!h.startsWith('Basic ')) return deny('パスワードを入れてください。');
  let given = '';
  try { const raw = atob(h.slice(6)); given = new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0))).split(':').slice(1).join(':'); } catch (e) {}
  if (given.length !== pass.length) return deny('パスワードが違います。');
  let diff = 0;
  for (let i = 0; i < pass.length; i++) diff |= given.charCodeAt(i) ^ pass.charCodeAt(i);
  if (diff) return deny('パスワードが違います。');
  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  out.headers.set('Cache-Control', 'no-store');
  return out;
}

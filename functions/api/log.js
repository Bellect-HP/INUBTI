// INUBTI 統計：サイトから送られた記録を受け取って保存する
import { ensure, str, word, TALENTS, BEHAVIORS, EVENTS } from '../_lib/db.js';

const OK_HOST = /(^|\.)inubti\.jp$|\.pages\.dev$/;
const TYPE = /^[AC][LI][SF][DB]$/;

export async function onRequestPost({ request, env }) {
  const res = new Response(null, { status: 204 });
  try {
    const origin = request.headers.get('Origin') || request.headers.get('Referer') || '';
    let host = '';
    try { host = new URL(origin).hostname; } catch (e) {}
    if (!OK_HOST.test(host)) return res;
    const text = await request.text();
    if (!text || text.length > 4000) return res;
    const d = JSON.parse(text);
    if (!EVENTS.includes(d.ev)) return res;
    if (!env.DB) return res;
    await ensure(env.DB);
    const at = new Date().toISOString();
    const kind = d.kind === 'dna' ? 'dna' : (d.kind === 'free' ? 'free' : '');
    const info = d.to === 'product' || d.to === 'page' ? d.to : '';
    const stmts = [env.DB.prepare('INSERT INTO events (at, ev, sid, page, kind, info) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(at, d.ev, str(d.sid, 30), str(d.page, 20), kind, info)];
    if (d.ev === 'done' && kind && TYPE.test(d.type || '')) {
      const v = d.vals && typeof d.vals === 'object' ? d.vals : {};
      const a = Array.isArray(d.answers) ? d.answers : [];
      const keys = TALENTS.concat(BEHAVIORS);
      const cols = ['dog','at','kind','sid','type','sub','title','titles_other','breed','breed2','mix','wolf']
        .concat(keys).concat(Array.from({ length: 12 }, (_, i) => 'q' + (i + 1)));
      const wolf = typeof v.wolf === 'number' && v.wolf >= 0 && v.wolf <= 100 ? v.wolf : null;
      const vals = [/^[a-z0-9]{6,16}$/.test(d.dog || '') ? d.dog : '', at, kind, str(d.sid, 30), d.type, TYPE.test(d.sub || '') ? d.sub : '', str(d.title, 20), str(d.titles_other, 200),
        str(d.breed, 40), str(d.breed2, 40), d.mix ? 1 : 0, kind === 'dna' ? wolf : null]
        .concat(keys.map(k => kind === 'dna' ? word(k, v[k]) : ''))
        .concat(Array.from({ length: 12 }, (_, i) => kind === 'free' && [1, 2, 3, 4].includes(a[i]) ? a[i] : null));
      stmts.push(env.DB.prepare('INSERT INTO results (' + cols.join(', ') + ') VALUES (' + cols.map(() => '?').join(', ') + ')').bind(...vals));
    }
    await env.DB.batch(stmts);
  } catch (e) {}
  return res;
}
export async function onRequestGet() { return new Response('Method Not Allowed', { status: 405 }); }

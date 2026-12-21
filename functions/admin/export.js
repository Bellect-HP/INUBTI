// INUBTI 管理画面：CSVダウンロード（Excelで文字化けしないようBOM付き）
import { ensure, TALENTS, BEHAVIORS, LABEL } from '../_lib/db.js';

const HEAD_R = { at: '日時（日本時間）', kind: '鑑定', type: '役', sub: 'サブタイプ', title: '称号', titles_other: 'ほかの称号', breed: '犬種', breed2: '2つ目の犬種', mix: 'ミックス', wolf: 'ウルフスコア' };
const HEAD_E = { at: '日時（日本時間）', ev: 'できごと', page: 'ページ', kind: '鑑定', info: '補足', sid: '訪問ID' };
const EVJ = { view: 'ページを見た', start: '鑑定を始めた', done: '鑑定を終えた', kit_out: 'キットのページへ', share_open: 'シェア画像を開いた', share_save: '画像を保存', share_send: 'シェアした' };
function jst(iso) { const d = new Date(new Date(iso).getTime() + 9 * 3600e3); return d.toISOString().slice(0, 19).replace('T', ' '); }
function cell(v) { if (v === null || v === undefined) return ''; const s = String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  const t = u.searchParams.get('t') === 'events' ? 'events' : 'results';
  if (!env.DB) return new Response('データベースがつながっていません（DB）。', { status: 503 });
  await ensure(env.DB);
  const { results } = await env.DB.prepare('SELECT * FROM ' + t + ' ORDER BY id').all();
  let cols, head;
  if (t === 'results') {
    const keys = TALENTS.concat(BEHAVIORS);
    cols = ['at', 'kind', 'type', 'sub', 'title', 'titles_other', 'breed', 'breed2', 'mix', 'wolf'].concat(keys).concat(Array.from({ length: 12 }, (_, i) => 'q' + (i + 1)));
    head = cols.map(c => HEAD_R[c] || LABEL[c] || ('無料の問' + c.slice(1)));
  } else {
    cols = ['at', 'ev', 'page', 'kind', 'info', 'sid'];
    head = cols.map(c => HEAD_E[c]);
  }
  const lines = [head.map(cell).join(',')];
  for (const r of results) {
    lines.push(cols.map(c => {
      let v = r[c];
      if (c === 'at') v = jst(v);
      if (c === 'kind') v = v === 'dna' ? 'DNA' : (v === 'free' ? '無料' : '');
      if (c === 'mix') v = v ? 'はい' : '';
      if (c === 'ev') v = EVJ[v] || v;
      return cell(v);
    }).join(','));
  }
  const name = (t === 'results' ? 'INUBTI_鑑定結果_' : 'INUBTI_動き_') + jst(new Date().toISOString()).slice(0, 10) + '.csv';
  return new Response('\ufeff' + lines.join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': "attachment; filename*=UTF-8''" + encodeURIComponent(name) } });
}

// INUBTI 管理画面：CSVダウンロード（Excelで文字化けしないようBOM付き）
// t=dna：DNAの鑑定結果／t=free：無料の鑑定結果／t=events：動きの記録
import { ensure, TALENTS, BEHAVIORS, LABEL, NAMES, QUIZ, answer } from '../_lib/db.js';

const EVJ = { view: 'ページを見た', start: '鑑定を始めた', done: '鑑定を終えた', kit_out: 'キットのページへ進んだ', share_open: 'シェア画像を開いた', share_save: '画像を保存した', share_send: 'シェアした' };
const PAGE = { index: 'TOP', free: '無料の鑑定', result: '無料の結果', dna: 'DNAの鑑定', 'result-dna': 'DNAの結果', kit: '検査キット', types: '王国の住人たち', faq: 'よくある質問', privacy: 'プライバシーポリシー', terms: '利用上の注意' };
function jst(iso) { return new Date(new Date(iso).getTime() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' '); }
function cell(v) { if (v === null || v === undefined) return ''; const s = String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function stars(w) { return w == null ? '' : (w >= 85 ? '★3' : (w >= 50 ? '★2' : '★1')); }

export async function onRequestGet({ request, env }) {
  const t = new URL(request.url).searchParams.get('t');
  if (!env.DB) return new Response('データベースがつながっていません（DB）。', { status: 503 });
  await ensure(env.DB);
  let head, rows, name;
  if (t === 'events') {
    const { results } = await env.DB.prepare('SELECT * FROM events ORDER BY id').all();
    head = ['日時（日本時間）', 'できごと', 'ページ', '鑑定', '行き先', '訪問ID'];
    rows = results.map(r => [jst(r.at), EVJ[r.ev] || r.ev, PAGE[r.page] || r.page, r.kind === 'dna' ? 'DNA' : (r.kind === 'free' ? '無料' : ''), r.info === 'product' ? '商品ページ' : (r.info === 'page' ? '紹介ページ' : ''), r.sid]);
    name = '動きの記録';
  } else if (t === 'free') {
    const { results } = await env.DB.prepare("SELECT * FROM results WHERE kind = 'free' ORDER BY id").all();
    head = ['日時（日本時間）', '子の番号', '役', '役の名前', 'サブタイプ', '犬種', '2つ目の犬種', 'ミックス'].concat(QUIZ.map((q, i) => '問' + (i + 1) + '：' + q[0]));
    rows = results.map(r => [jst(r.at), r.dog || '', r.type, NAMES[r.type] || '', r.sub, r.breed, r.breed2, r.mix ? 'はい' : 'いいえ'].concat(QUIZ.map((q, i) => answer(i, r['q' + (i + 1)]))));
    name = '無料の鑑定結果';
  } else {
    const keys = TALENTS.concat(BEHAVIORS);
    const { results } = await env.DB.prepare("SELECT * FROM results WHERE kind = 'dna' ORDER BY id").all();
    head = ['日時（日本時間）', '子の番号', '役', '役の名前', 'サブタイプ', '称号', 'ほかの称号', '犬種', '2つ目の犬種', 'ミックス', 'ウルフスコア（%）', 'オオカミのなごり'].concat(keys.map(k => LABEL[k]));
    rows = results.map(r => [jst(r.at), r.dog || '', r.type, NAMES[r.type] || '', r.sub, r.title, r.titles_other, r.breed, r.breed2, r.mix ? 'はい' : 'いいえ', r.wolf, stars(r.wolf)].concat(keys.map(k => r[k])));
    name = 'DNAの鑑定結果';
  }
  const body = '\ufeff' + [head].concat(rows).map(r => r.map(cell).join(',')).join('\r\n');
  const file = 'INUBTI_' + name + '_' + jst(new Date().toISOString()).slice(0, 10) + '.csv';
  return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': "attachment; filename*=UTF-8''" + encodeURIComponent(file) } });
}

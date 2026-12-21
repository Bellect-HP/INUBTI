// INUBTI 管理画面（社内用）：集計の一覧
import { ensure, TALENTS, BEHAVIORS, LABEL, NAMES, QUIZ } from '../_lib/db.js';

const PAGE = { index: 'TOP', free: '無料の鑑定', result: '無料の結果', dna: 'DNAの鑑定', 'result-dna': 'DNAの結果', kit: '検査キット', types: '王国の住人たち', faq: 'よくある質問', privacy: 'プライバシーポリシー', terms: '利用上の注意' };
const TALENT_W = ['非常に高い', '高い', '標準的'];
const BEH_W = ['よくある', 'ときどき', 'まれに'];
const ALT_W = ['高い', '標準的', '低い'];

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function pct(a, b) { return b ? Math.min(100, Math.round(a / b * 1000) / 10) + '%' : '―'; }
function bars(rows, total, color) {
  if (!rows.length) return '<p class="none">まだデータがありません</p>';
  const max = Math.max(...rows.map(r => r.n));
  return '<table class="bars">' + rows.map(r => '<tr><th>' + esc(r.label) + '</th><td><div class="bar" style="width:' + Math.max(2, r.n / max * 100) + '%;background:' + (color || '#24316B') + '"></div></td><td class="num">' + r.n + '</td><td class="num sub">' + pct(r.n, total) + '</td></tr>').join('') + '</table>';
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return new Response('データベースがつながっていません。Cloudflareの設定で、D1のデータベースを「DB」という名前でつないでください。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  await ensure(env.DB);
  const u = new URL(request.url);
  const days = ['7', '30', '90', 'all'].includes(u.searchParams.get('days')) ? u.searchParams.get('days') : '30';
  const since = days === 'all' ? '1970-01-01' : new Date(Date.now() - (+days) * 86400e3).toISOString();
  const breed = (u.searchParams.get('breed') || '').slice(0, 40);
  // 犬種で絞り込むときは、results を「その犬種の行だけ」に置き換える
  const tr = sql => sql.replace(/at >= \?/g, 'at >= ?1').replace(/FROM results\b/g, breed ? 'FROM (SELECT * FROM results WHERE breed = ?2)' : 'FROM results');
  const run = sql => { const t = tr(sql); return env.DB.prepare(t).bind(...(t.includes('?2') ? [since, breed] : [since])); };
  const q = sql => run(sql).all().then(r => r.results);
  const one = sql => run(sql).first();
  const qa = (sql, ...a) => env.DB.prepare(sql).bind(...a).all().then(r => r.results);

  const ev = await q("SELECT ev, kind, COUNT(*) n, COUNT(DISTINCT sid) u FROM events WHERE at >= ? GROUP BY ev, kind");
  const get = (e, k, f) => (ev.find(r => r.ev === e && (k === undefined || r.kind === k)) || {})[f || 'n'] || 0;
  const sum = (e, f) => ev.filter(r => r.ev === e).reduce((s, r) => s + (r[f || 'n'] || 0), 0);
  const visits = (await one("SELECT COUNT(DISTINCT sid) u FROM events WHERE at >= ? AND ev = 'view'")).u || 0;
  const pages = await q("SELECT page, COUNT(*) n FROM events WHERE at >= ? AND ev = 'view' GROUP BY page ORDER BY n DESC");
  const daily = await q("SELECT substr(datetime(at, '+9 hours'), 1, 10) d, SUM(ev = 'view') v, COUNT(DISTINCT CASE WHEN ev = 'view' THEN sid END) u, SUM(ev = 'done' AND kind = 'free') f, SUM(ev = 'done' AND kind = 'dna') g, SUM(ev = 'kit_out') k, SUM(ev = 'share_open') s FROM events WHERE at >= ? GROUP BY d ORDER BY d DESC LIMIT 31");
  const types = await q("SELECT kind, type, COUNT(*) n FROM results WHERE at >= ? GROUP BY kind, type");
  const nFree = types.filter(r => r.kind === 'free').reduce((s, r) => s + r.n, 0);
  const nDna = types.filter(r => r.kind === 'dna').reduce((s, r) => s + r.n, 0);
  const breeds = await q("SELECT breed b, COUNT(*) n FROM results WHERE at >= ? AND breed != '' GROUP BY breed ORDER BY n DESC LIMIT 25");
  const brAns = (await one("SELECT COUNT(*) n, SUM(mix) m FROM results WHERE at >= ? AND breed != ''")) || {};
  const titles = await q("SELECT title t, COUNT(*) n FROM results WHERE at >= ? AND kind = 'dna' AND title != '' GROUP BY title ORDER BY n DESC");
  const wolf = (await one("SELECT COUNT(wolf) n, SUM(wolf < 50) a, SUM(wolf >= 50 AND wolf < 85) b, SUM(wolf >= 85) c, ROUND(AVG(wolf), 1) avg FROM results WHERE at >= ? AND kind = 'dna'")) || {};
  const pair = (await one("WITH f AS (SELECT dog, type FROM results r WHERE at >= ? AND kind = 'free' AND dog != '' AND id = (SELECT MAX(id) FROM results x WHERE x.dog = r.dog AND x.kind = 'free')), g AS (SELECT dog, type FROM results r WHERE kind = 'dna' AND dog != '' AND id = (SELECT MAX(id) FROM results x WHERE x.dog = r.dog AND x.kind = 'dna')) SELECT COUNT(*) n, SUM(f.type = g.type) same FROM f JOIN g ON f.dog = g.dog")) || {};
  const pairs = await q("WITH f AS (SELECT dog, type FROM results r WHERE at >= ? AND kind = 'free' AND dog != '' AND id = (SELECT MAX(id) FROM results x WHERE x.dog = r.dog AND x.kind = 'free')), g AS (SELECT dog, type FROM results r WHERE kind = 'dna' AND dog != '' AND id = (SELECT MAX(id) FROM results x WHERE x.dog = r.dog AND x.kind = 'dna')) SELECT f.type ft, g.type gt, COUNT(*) n FROM f JOIN g ON f.dog = g.dog GROUP BY ft, gt ORDER BY n DESC");
  const pn = pairs.reduce((s, r) => s + r.n, 0);
  const AX = [['活動性（A/C）', 0], ['愛着・社交性（L/I）', 1], ['学習・集中（S/F）', 2], ['繊細さ（D/B）', 3]];
  const axisRows = AX.map(([l, i]) => ({ label: l, n: pairs.filter(r => r.ft[i] === r.gt[i]).reduce((s, r) => s + r.n, 0) }));
  const comboRows = pairs.slice(0, 15).map(r => ({ label: (NAMES[r.ft] || r.ft) + ' → ' + (NAMES[r.gt] || r.gt) + (r.ft === r.gt ? '（同じ）' : ''), n: r.n }));
  const dogs = (await one("SELECT COUNT(DISTINCT dog) n FROM results WHERE at >= ? AND dog != ''")) || {};
  const allBreeds = await qa("SELECT breed b, COUNT(*) n FROM results WHERE at >= ? AND breed != '' GROUP BY breed ORDER BY n DESC LIMIT 60", since);
  // 犬種の比較表（上位10犬種・絞り込みに関係なく全体から）
  const topB = allBreeds.slice(0, 10).map(r => r.b);
  const TAL_SHORT = { train: 'しつけ', family: '家族愛', stranger: '人なつこさ', focus: '集中', intel: '知能', hunting: '狩猟', herding: '牧畜', fetch: 'ボール', power: '瞬発力', endurance: '持久力', bold: '大胆さ', bark: '吠え' };
  const cmpRows = [];
  for (const b of topB) {
    const rs = await qa("SELECT kind, type, mix, wolf, " + TALENTS.join(', ') + " FROM results WHERE at >= ? AND breed = ?", since, b);
    const cnt = {}; rs.forEach(r => { cnt[r.type] = (cnt[r.type] || 0) + 1; });
    const top3 = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x]).slice(0, 3).map(c => (NAMES[c] || c).replace(/^.*の/, '') + ' ' + Math.round(cnt[c] / rs.length * 100) + '%');
    const d = rs.filter(r => r.kind === 'dna'); const w = d.filter(r => r.wolf != null);
    cmpRows.push({ b, n: rs.length, dn: d.length, mix: rs.filter(r => r.mix).length, top3, wolf: w.length ? Math.round(w.reduce((s, r) => s + r.wolf, 0) / w.length) : null, tal: TALENTS.map(k => d.length ? Math.round(d.filter(r => r[k] === '非常に高い').length / d.length * 100) : null) });
  }
  // 無料の12問の答えの割合
  const qd = await q("SELECT " + Array.from({ length: 12 }, (_, i) => [1, 2, 3, 4].map(v => 'SUM(q' + (i + 1) + ' = ' + v + ')').join(', ')).join(', ') + ", COUNT(*) n FROM results WHERE at >= ? AND kind = 'free'");
  const qrows = (qd && qd[0]) ? QUIZ.map((qq, i) => { const vals = Object.values(qd[0]).slice(i * 4, i * 4 + 4).map(x => x || 0); return { q: qq, vals, t: vals.reduce((a, b) => a + b, 0) }; }) : [];
  const keys = TALENTS.concat(BEHAVIORS);
  const dist = {};
  for (const k of keys) dist[k] = await q('SELECT ' + k + ' w, COUNT(*) n FROM results WHERE at >= ? AND kind = \'dna\' AND ' + k + " != '' GROUP BY " + k);
  const breedType = await q("SELECT breed b, type, COUNT(*) n FROM results WHERE at >= ? AND breed != '' GROUP BY breed, type");

  const typeRows = kind => Object.keys(NAMES).map(c => ({ label: NAMES[c] + '（' + c + '）', n: (types.find(r => r.kind === kind && r.type === c) || {}).n || 0 })).sort((a, b) => b.n - a.n);
  const distTable = (list, words) => '<table class="grid"><tr><th></th>' + words.map(w => '<th>' + w + '</th>').join('') + '<th>件数</th></tr>' + list.map(k => {
    const rows = dist[k]; const t = rows.reduce((s, r) => s + r.n, 0);
    return '<tr><th>' + esc(LABEL[k]) + '</th>' + words.map(w => { const n = (rows.find(r => r.w === w) || {}).n || 0; return '<td><span class="cellbar" style="width:' + (t ? n / t * 100 : 0) + '%"></span><span>' + pct(n, t) + '</span></td>'; }).join('') + '<td class="num">' + t + '</td></tr>';
  }).join('') + '</table>';
  const topBreeds = breeds.slice(0, 8).map(r => r.b);
  const btTable = topBreeds.length ? '<table class="grid small"><tr><th>犬種</th><th>いちばん多い役</th><th>件数</th></tr>' + topBreeds.map(b => {
    const rs = breedType.filter(r => r.b === b).sort((x, y) => y.n - x.n); const t = rs.reduce((s, r) => s + r.n, 0);
    return '<tr><th>' + esc(b) + '</th><td>' + esc(NAMES[rs[0].type] || rs[0].type) + '（' + pct(rs[0].n, t) + '）</td><td class="num">' + t + '</td></tr>';
  }).join('') + '</table>' : '<p class="none">まだデータがありません</p>';

  const card = (label, val, note) => '<div class="card"><div class="lab">' + label + '</div><div class="val">' + val + '</div>' + (note ? '<div class="note">' + note + '</div>' : '') + '</div>';
  const fs = get('start', 'free', 'u'), fd = get('done', 'free', 'u'), ds = get('start', 'dna', 'u'), dd = get('done', 'dna', 'u');
  const html = `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>INUBTI 管理画面</title>
<style>
body{margin:0;background:#F4F1EA;color:#2A2118;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif;font-size:14px}
header{background:#24316B;color:#fff;padding:16px 20px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
header h1{margin:0;font-size:18px}
nav a{color:#fff;background:rgba(255,255,255,.12);padding:6px 12px;border-radius:999px;text-decoration:none;margin-left:6px;font-size:13px}
nav a.on{background:#FFD23F;color:#24316B;font-weight:700}
main{max-width:1100px;margin:0 auto;padding:20px;display:flex;flex-direction:column;gap:18px}
section{background:#fff;border-radius:14px;padding:18px 20px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
h2{margin:0 0 12px;font-size:16px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.card{background:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.lab{font-size:12px;color:#6B5E50}.val{font-size:26px;font-weight:700;margin-top:4px}.note{font-size:12px;color:#6B5E50;margin-top:2px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:18px}@media(max-width:760px){.two{grid-template-columns:1fr}}
table{border-collapse:collapse;width:100%}
.bars th{text-align:left;font-weight:500;padding:4px 8px 4px 0;white-space:nowrap;font-size:13px;width:1%}
.bars td{padding:4px 0}.bars td:nth-child(2){width:100%;padding:4px 8px}.bar{height:14px;border-radius:4px;min-width:2px}.bars td.num{padding-left:12px}
.num{text-align:right;white-space:nowrap;padding-left:10px;font-variant-numeric:tabular-nums}.sub{color:#6B5E50;font-size:12px}
.grid th,.grid td{border-bottom:1px solid #EEE7DC;padding:6px 8px;font-size:13px;text-align:left}
.grid td{position:relative;min-width:70px}.cellbar{position:absolute;left:0;top:4px;bottom:4px;background:#FFE7A3;border-radius:3px;z-index:0}.grid td span:last-child{position:relative}
.grid.small td{min-width:0}
.none{color:#8A7E70;margin:0}
.dlgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}.dl a{display:flex;flex-direction:column;gap:6px;background:#24316B;color:#fff;text-decoration:none;padding:14px 16px;border-radius:12px}.dl a b{font-size:15px}.dl a b:after{content:'  ↓';color:#FFD23F}.dl a span{font-size:12px;line-height:1.6;color:#C9D3FF}.dl a:hover{background:#2F3E85}
.daily td,.daily th{padding:5px 8px;border-bottom:1px solid #EEE7DC;text-align:right;font-size:13px}.daily th:first-child,.daily td:first-child{text-align:left}
.foot{font-size:12px;color:#6B5E50}.filter{background:#FFF3C4;color:#5A4500;padding:10px 20px;font-size:13px}.filter a{margin-left:8px;color:#24316B}.scroll{overflow-x:auto}.cmp th,.cmp td{white-space:nowrap}.cmp td.heat{text-align:center;min-width:0}.cmp a{color:#24316B}.quiz td.lr{font-size:12px;width:22%}.stack{display:flex;height:16px;border-radius:4px;overflow:hidden;background:#EEE}.stack span{display:block;height:100%}
</style></head><body>
<header><h1>INUBTI 管理画面</h1><nav>${[['7', '7日'], ['30', '30日'], ['90', '90日'], ['all', 'すべて']].map(([k, l]) => '<a href="?days=' + k + (breed ? '&breed=' + encodeURIComponent(breed) : '') + '"' + (k === days ? ' class="on"' : '') + '>' + l + '</a>').join('')}
<form method="get" style="display:inline-flex;gap:6px;margin-left:10px;align-items:center"><input type="hidden" name="days" value="${days}"><select name="breed" onchange="this.form.submit()" style="padding:6px 10px;border-radius:999px;border:0;font-size:13px"><option value="">犬種：すべて</option>${allBreeds.map(r => '<option value="' + esc(r.b) + '"' + (r.b === breed ? ' selected' : '') + '>' + esc(r.b) + '（' + r.n + '）</option>').join('')}</select></form></nav></header>
${breed ? '<div class="filter">犬種「' + esc(breed) + '」の鑑定だけで集計しています（訪問・キットへ・シェア・日ごとの動き・ページ表示は全体の数字です）。 <a href="?days=' + days + '">絞り込みを外す</a></div>' : ''}
<main>
<div class="cards">
${card('訪問', visits, 'ページを見た人（ブラウザ単位）')}
${card('無料の鑑定', nFree + '件', '始めた人のうち ' + pct(fd, fs) + ' が完了')}
${card('DNAの鑑定', nDna + '件', '始めた人のうち ' + pct(dd, ds) + ' が完了')}
${card('鑑定された子', (dogs.n || 0) + '匹', '端末ごとの番号で数えた数')}
${card('無料とDNAの両方', (pair.n || 0) + '匹', 'うち役が同じ ' + pct(pair.same || 0, pair.n || 0))}
${card('キットのページへ', sum('kit_out'), '押した回数')}
${card('シェア画像', sum('share_open'), '保存 ' + sum('share_save') + '・シェア ' + sum('share_send'))}
</div>
<section><h2>日ごとの動き（日本時間）</h2>${daily.length ? '<table class="daily"><tr><th>日付</th><th>訪問</th><th>ページ表示</th><th>無料</th><th>DNA</th><th>キットへ</th><th>シェア</th></tr>' + daily.map(r => '<tr><td>' + r.d + '</td><td>' + r.u + '</td><td>' + r.v + '</td><td>' + r.f + '</td><td>' + r.g + '</td><td>' + r.k + '</td><td>' + r.s + '</td></tr>').join('') + '</table>' : '<p class="none">まだデータがありません</p>'}</section>
<div class="two">
<section><h2>無料の鑑定：役の内訳（${nFree}件）</h2>${bars(typeRows('free').filter(r => r.n), nFree, '#F29A3E')}</section>
<section><h2>DNAの鑑定：役の内訳（${nDna}件）</h2>${bars(typeRows('dna').filter(r => r.n), nDna, '#24316B')}</section>
</div>
<div class="two">
<section><h2>犬種（回答 ${brAns.n || 0}件・うちミックス ${pct(brAns.m || 0, brAns.n || 0)}）</h2>${bars(breeds.map(r => ({ label: r.b, n: r.n })), brAns.n || 0, '#6BAF6B')}</section>
<section><h2>犬種ごとに多い役（上位8犬種）</h2>${btTable}
<h2 style="margin-top:18px">DNAの称号</h2>${bars(titles.map(r => ({ label: r.t, n: r.n })), nDna, '#C9A227')}</section>
</div>
<section><h2>ふだんの顔（無料）と生まれ持った素質（DNA）の比較（両方やった子 ${pn}匹）</h2>
<p class="foot" style="margin:0 0 12px">同じ子の、いちばん新しい無料とDNAの結果を比べています。数が少ないうちは参考程度に見てください。</p>
<div class="two" style="gap:24px"><div><h2 style="font-size:14px">4文字ごとの一致率</h2>${pn ? bars(axisRows, pn, '#4C8C6E') : '<p class="none">まだデータがありません</p>'}</div>
<div><h2 style="font-size:14px">よくある組み合わせ（ふだん → 素質）</h2>${bars(comboRows, pn, '#B07AA1')}</div></div></section>
<section><h2>犬種の比較（上位10犬種・この期間の全体）</h2>${cmpRows.length ? '<div class="scroll"><table class="grid cmp"><tr><th>犬種</th><th>件数</th><th>ミックス</th><th>多い役（上位3）</th><th>ウルフ平均</th>' + TALENTS.map(k => '<th>' + TAL_SHORT[k] + '</th>').join('') + '</tr>' + cmpRows.map(r => '<tr><th><a href="?days=' + days + '&breed=' + encodeURIComponent(r.b) + '">' + esc(r.b) + '</a></th><td class="num">' + r.n + '</td><td class="num">' + pct(r.mix, r.n) + '</td><td>' + r.top3.map(esc).join('<br>') + '</td><td class="num">' + (r.wolf == null ? '―' : r.wolf + '%') + '</td>' + r.tal.map(v => '<td class="num heat" style="background:rgba(36,49,107,' + (v == null ? 0 : v / 100 * 0.55) + ');color:' + (v != null && v > 45 ? '#fff' : 'inherit') + '">' + (v == null ? '―' : v + '%') + '</td>').join('') + '</tr>').join('') + '</table></div><p class="foot">才能の列は、DNAの鑑定でその才能が「非常に高い」だった割合（DNA ' + '件数のうち）。犬種名を押すと、その犬種で絞り込みます。</p>' : '<p class="none">まだデータがありません</p>'}</section>
<section><h2>無料の鑑定：12問の答えの割合（${nFree}件）</h2>${qrows.length && qrows[0].t ? '<table class="grid quiz"><tr><th>問い</th><th>左の答え</th><th style="width:40%"></th><th>右の答え</th></tr>' + qrows.map((r, i) => '<tr><th>問' + (i + 1) + '：' + esc(r.q[0]) + '</th><td class="lr">' + esc(r.q[1]) + '<br><b>' + pct(r.vals[0] + r.vals[1], r.t) + '</b></td><td><div class="stack">' + r.vals.map((v, j) => '<span style="width:' + (r.t ? v / r.t * 100 : 0) + '%;background:' + ['#F29A3E', '#F7C58F', '#A9B8E8', '#24316B'][j] + '" title="' + ['左にとても近い', '左にやや近い', '右にやや近い', '右にとても近い'][j] + ' ' + pct(v, r.t) + '"></span>').join('') + '</div></td><td class="lr">' + esc(r.q[2]) + '<br><b>' + pct(r.vals[2] + r.vals[3], r.t) + '</b></td></tr>').join('') + '</table><p class="foot">棒の色：濃いオレンジ＝左にとても近い／うすいオレンジ＝左にやや近い／うすい紺＝右にやや近い／紺＝右にとても近い</p>' : '<p class="none">まだデータがありません</p>'}</section>
<section><h2>DNAの検査結果：才能（${nDna}件）</h2>${distTable(TALENTS, TALENT_W)}</section>
<section><h2>DNAの検査結果：行動</h2>${distTable(['altitude'], ALT_W)}${distTable(BEHAVIORS.filter(k => k !== 'altitude'), BEH_W)}</section>
<div class="two">
<section><h2>ウルフスコア（入力 ${wolf.n || 0}件・平均 ${wolf.avg == null ? '―' : wolf.avg + '%'}）</h2>${bars([{ label: '★1（50%未満）', n: wolf.a || 0 }, { label: '★2（50〜85%）', n: wolf.b || 0 }, { label: '★3（85%以上）', n: wolf.c || 0 }], wolf.n || 0, '#7A6A5A')}</section>
<section><h2>ページごとの表示数</h2>${bars(pages.map(r => ({ label: PAGE[r.page] || r.page, n: r.n })), pages.reduce((s, r) => s + r.n, 0), '#8CA0D8')}</section>
</div>
<section class="dl"><h2>データのダウンロード（CSV・すべての期間）</h2>
<div class="dlgrid">
<a href="/admin/export?t=dna"><b>DNAの鑑定結果</b><span>1件＝1行。役・称号・犬種・ウルフスコアと、18項目の検査結果（「非常に高い」など）</span></a>
<a href="/admin/export?t=free"><b>無料の鑑定結果</b><span>1件＝1行。役・犬種と、12問それぞれの答え（「まだ行ける！と帰りたがらない（とても）」など）</span></a>
<a href="/admin/export?t=events"><b>動きの記録</b><span>ページを見た・鑑定を始めた／終えた・キットのページへ進んだ・シェアした、の記録</span></a>
</div>
<p class="foot">Excelやスプレッドシートでそのまま開けます。名前は記録していません。訪問IDは、ブラウザを閉じると変わる一時的な番号です。</p></section>
</main></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

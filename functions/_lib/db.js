// INUBTI 統計：共通（D1のテーブルと、検査結果の言葉）
export const TALENTS = ['train','family','stranger','focus','intel','hunting','herding','fetch','power','endurance','bold','bark'];
export const BEHAVIORS = ['altitude','loud','newdog','groom','sep','vet'];
export const LABEL = {
  train:'トレーニングのしやすさ', family:'家族への愛情', stranger:'見知らぬ人への親しみやすさ', focus:'集中力', intel:'知能',
  hunting:'狩猟能力', herding:'牧畜能力', fetch:'ボール遊びの得意さ', power:'瞬発力', endurance:'持久力', bold:'大胆さ', bark:'吠えやすさ',
  altitude:'高地への適応', loud:'大きな音への恐怖', newdog:'知らない犬に対する恐怖心', groom:'グルーミングへの恐れ', sep:'分離不安', vet:'動物病院での診察時のストレス'
};
export function word(k, v) {
  if (v === null || v === undefined || v === '') return '';
  if (TALENTS.includes(k)) return { 4: '非常に高い', 3: '高い', 2: '標準的' }[v] || '';
  if (k === 'altitude') return { 4: '高い', 2.5: '標準的', 1: '低い' }[v] || '';
  return { 3: 'よくある', 2: 'ときどき', 1: 'まれに' }[v] || '';
}
export const EVENTS = ['view','start','done','kit_out','share_open','share_save','share_send'];
const COLS = ['at TEXT','kind TEXT','sid TEXT','type TEXT','sub TEXT','title TEXT','titles_other TEXT','breed TEXT','breed2 TEXT','mix INTEGER','wolf REAL']
  .concat(TALENTS.concat(BEHAVIORS).map(k => k + ' TEXT'))
  .concat(Array.from({ length: 12 }, (_, i) => 'q' + (i + 1) + ' INTEGER'));
let ready = false;
export async function ensure(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT, ev TEXT, sid TEXT, page TEXT, kind TEXT, info TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS results (id INTEGER PRIMARY KEY AUTOINCREMENT, ' + COLS.join(', ') + ')'),
    db.prepare('CREATE INDEX IF NOT EXISTS ev_at ON events(at)'),
    db.prepare('CREATE INDEX IF NOT EXISTS rs_at ON results(at)')
  ]);
  try { await db.prepare('ALTER TABLE results ADD COLUMN dog TEXT').run(); } catch (e) {}
  ready = true;
}
export function str(v, n) { return typeof v === 'string' ? v.slice(0, n || 40) : ''; }
export const NAMES = {"ALSB":"みんなを引っぱる勇者","ALSD":"がんばり屋の騎士見習い","ALFB":"全力の戦士","ALFD":"あまえんぼうの踊り子","AISB":"孤高の狩人","AISD":"こだわりの鍛冶屋","AIFB":"気ままな海賊","AIFD":"気まぐれな吟遊詩人","CLSB":"おだやかな王様","CLSD":"気づかい上手な錬金術師","CLFB":"ほんわかギルドの受付嬢","CLFD":"くっつき上手なヒーラー","CISB":"クールな賢者","CISD":"物静かな魔法使い","CIFB":"お昼寝好きの魔王","CIFD":"ひかえめな森の妖精"};
// 無料の鑑定の12問：[問い, 左の答え, 右の答え]
export const QUIZ = [["散歩の終わりは", "まだ行ける！と帰りたがらない", "満足して自分から家に向かう"], ["初めて会う人には", "自分からあいさつに行く", "まず様子を見てから近づく"], ["新しい合図を教えるときは", "数回で覚える", "その日の気分で、ゆっくり覚える"], ["雷や花火の音がするときは", "あまり気にせず過ごしている", "飼い主のそばに来たがる"], ["家での過ごし方は", "おもちゃを持ってきて遊びに誘う", "お気に入りの場所でのんびりする"], ["来客中は", "お客さんのそばにいたがる", "いつもの場所で自分の時間を過ごす"], ["練習や知育トイは", "できるまで続けたがる", "少しやったら別の遊びに行く"], ["初めての場所では", "すぐ探検を始める", "しばらくまわりを確かめてから動く"], ["広い場所では", "ずっと走り回っている", "少し動いたら、あとはゆっくり歩く"], ["散歩中に声をかけられたときは", "しっぽを振って寄っていく", "飼い主のそばで落ち着いている"], ["おやつを見せて「まて」をしたときは", "じっと目を見て待てる", "待つより先に体が動く"], ["病院やトリミングでは", "いつもとあまり変わらない", "体がかたくなり、緊張が伝わる"]];
export function answer(i, v) {
  const q = QUIZ[i]; if (!q || ![1, 2, 3, 4].includes(v)) return '';
  return v <= 2 ? q[1] + (v === 1 ? '（とても）' : '（やや）') : q[2] + (v === 4 ? '（とても）' : '（やや）');
}

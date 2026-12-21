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
  ready = true;
}
export function str(v, n) { return typeof v === 'string' ? v.slice(0, n || 40) : ''; }

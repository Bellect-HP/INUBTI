# INUBTI

犬の性格16タイプ鑑定サイト「INUBTI」（イヌビティア王国）のファイル一式です。

- `index.html`：TOP
- `free.html` / `result.html`：無料の鑑定と結果
- `dna.html` / `result-dna.html`：DNAの鑑定と結果（冒険の書）
- `types.html` / `type-○○○○.html`：王国の住人（16の役）
- `kit.html` / `faq.html` / `privacy.html` / `terms.html`：検査キット・よくある質問・プライバシーポリシー・利用上の注意


## 統計（Cloudflare Pages）
- `functions/api/log.js`：サイトから送られた記録を、D1のデータベース（名前「DB」でつなぐ）に保存します。
- `functions/admin/`：社内用の管理画面（`/admin`）。パスワードはCloudflareの環境変数 `ADMIN_PASSWORD` で設定します。
- `stats.js`：各ページから記録を送ります。inubti.jp と *.pages.dev のときだけ動きます。
- `breed.js`：犬種の入力欄。
- 記録するのは鑑定の結果・犬種・入力内容・ページの閲覧とボタンの利用だけで、名前は送りません。

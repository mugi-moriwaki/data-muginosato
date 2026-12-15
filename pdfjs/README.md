# PDF.js（お客様のページの「👁 見る」で PDF を表示する部品）

- 中身は Mozilla の **PDF.js**（npm の `pdfjs-dist` 6.5.438 の legacy build・Apache License 2.0＝`6.5.438/LICENSE`）を**そのまま**置いた物です。直さないこと。
  - `pdf.min.js` ＝ `legacy/build/pdf.min.mjs`・`pdf.worker.min.js` ＝ `legacy/build/pdf.worker.min.mjs`（名前の `.mjs` を `.js` にしただけ＝どこでも JavaScript として配られるように）
  - `cmaps/`（日本語など、PDF に入っていない文字の形の表）・`standard_fonts/`・`iccs/`（CMYK の色）・`wasm/`（JPEG2000・JBIG2 の画像と色の計算＝`quickjs` は使わないので置いていない）
- 使うのは受付（Google Apps Script・非公開のリポジトリ `mugi-moriwaki/mugi-files` の `gas/uketori/page.html`）＝お客様の端末のブラウザがここから読みます（GitHub Pages は `Access-Control-Allow-Origin: *` を付けて配る）。
  場所は受付の `CFG.PDFJS_URL`（スクリプト プロパティ `PDFJS_URL` で変えられる）。
- 新しい版にする時は、新しいフォルダ（例 `6.6.0/`）に同じように置いてから受付の `PDFJS_URL` を変える（前のフォルダは、開いているお客様のページのために少しの間残す）。
- 秘密の物・お客様のデータはここに置かない（このリポジトリは公開）。

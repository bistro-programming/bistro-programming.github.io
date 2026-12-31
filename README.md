# ビストロプログラミング公式サイト

https://bistro-programming.github.io のソースです。[Astro](https://astro.build/) 7 で作っています。

## 手元で動かす

Node.js 22.12 以上が必要です。

```sh
npm install
npm run dev      # http://localhost:4321 で確認
npm run build    # 型チェックとビルド（dist/ に出力）
```

## 記事を追加する

`src/content/blog/` に Markdown ファイルを置きます。ファイル名がそのままURLになります（`start.md` → `/blog/start/`）。

```md
---
title: 記事のタイトル
description: 検索結果やSNSに出る説明文（80〜120字くらい）
pubDate: 2026-01-01
author: kwaka1208 # GitHubのユーザー名
categories: [news]
# draft: true にすると公開されません
---

本文。画像は src/assets/images/blog/ に置いて、相対パスで書きます。

![画像の説明](../../assets/images/blog/photo.jpg)
```

## ページの文章を直す

- トップページの紹介文と「ビストロプログラミングについて」: `src/content/pages/`
- トップページの各セクション: `src/content/home/`（`how.md` 進め方、`tools.md` ツール、`arrange.md` アレンジ、`venue.md` 開き方と由来、`try.md` 締めくくり）

色や余白などの共通の値は `src/styles/global.css` の先頭にまとめてあります。

## OGP画像とfaviconを直す

- OGP画像: 元データは `design/og.svg` です。直したら、ヒラギノかNoto Sans JPが入った環境のChromeで1200×630のPNGに書き出し、`public/assets/images/OGP/default.png` を置き換えます。文言を変えたら `src/consts.ts` の `ogImageAlt` も直します。
- favicon: 元データは `public/favicon.svg` です。直したら、`public/favicon.ico`（32px）と `public/apple-touch-icon.png`（180px、角丸なし）も書き出し直します。

## 公開

`main` ブランチに反映すると、GitHub Actions が自動でビルドして GitHub Pages に公開します。リポジトリの Settings → Pages の Source は「GitHub Actions」にしておきます。

## ライセンス

[MIT](LICENSE)。旧デザインは [Thinkspace](https://github.com/heiswayi/thinkspace) テーマをもとにしています。

# サンタからのバトンタッチ

保護者が、お子さまへのサンタクロースからのメッセージを演出する、静的な Web アプリです。

公開 URL：[https://santa-last-message.pages.dev/](https://santa-last-message.pages.dev/)

以前の Vite プロジェクトは `vite-original/` に保管しています。Next.js アプリはこのフォルダーの直下です。

## 開発

Node.js 24 と npm を使用します。

現在の ESLint 9 はサポート終了済みです。Next.js が使う一部プラグインの ESLint 10 対応を確認した後に更新します。

```sh
npm ci
npm run dev
```

ローカルで表示された URL にアクセスしてください。設定からチャット、カードの開封、PNG 保存まで確認できます。画像の長押し保存も利用できます。iPhone 実機での最終確認は未実施です。

子ども向けの文章は設定した年齢に応じて、6〜8歳はひらがな多め、9〜11歳はやさしい漢字、12〜15歳は漢字多めで表示し、言葉の選び方も年齢に合わせます。入力した名前や引き継ぐ人の表記は変わりません。保護者用の確認画面で、年齢に応じたチャットをプレビューできます。

```sh
npm run lint
npm run typecheck
npm test
npm run format:check
npx playwright install chromium webkit
npm run test:e2e
npm run build
```

`npm run build` は静的ファイルを `out/` に生成します。`next start` やサーバーランタイムは不要です。

## Cloudflare Pages

公開はユーザーの許可後に実施します。GitHub にプロジェクトを用意したうえで、Cloudflare Pages の **Next.js (Static HTML Export)** を選び、ビルドコマンドを `npm run build`、出力ディレクトリを `out` に設定します。Node.js 24 は `.node-version` で指定しています。

実機確認の項目は [iPhone Safari チェックリスト](./docs/iphone-safari-checklist.md) を参照してください。要件・計画・進捗・素材については [docs](./docs/) を参照してください。

# 進捗

## Phase 1：完了

- 既存 Vite アプリを `vite-original/` に保持し、ユーザーの指定により Next.js プロジェクトをワークスペース直下に配置。
- Next.js 16.4.6、React 19.3.1、TypeScript 5.9.3、Tailwind CSS 4.3.5 とテスト環境を設定。
- `npm run lint`、`npm run typecheck`、`npm test`、`npm run format:check` に成功。
- Playwright のブラウザーが未導入だったためインストール後、`npm run test:e2e` で開発サーバー上の Chromium とモバイル WebKit の基盤確認 2 件に成功。
- `npm run build` で静的出力に成功し、ローカル HTTP サーバーで HTTP 200 と見出しを確認。
- npm インストール時に ESLint 9 のサポート終了と jsdom の推移的依存関係の非推奨警告が出た。ESLint 10 は現時点で Next.js の一部 lint プラグインの peer dependency 対象外のため、対応状況を後続フェーズで再確認する。jsdom は Node.js 24.1.0 と互換性のある 26.1.0 を選択。

## Phase 2：完了

- トップ、保護者向け設定、準備完了、プライバシーポリシー、シナリオ全文と分岐のプレビューを実装。
- 入力検証、画面移動時のフォーカス、設定修正、入力内容の初期化を実装。入力情報は React のメモリ内のみで保持。
- サンタのオリジナル SVG と雪を用意し、使用アイコンのライセンスを同梱。
- `npm run lint`、`npm run typecheck`、`npm test`（11件）、`npm run format:check` に成功。
- `npm run test:e2e` で Chromium とモバイル WebKit の計6件に成功。長い入力、横方向のはみ出し、再読み込み後の初期化も確認。
- `npm run build` でトップ、プライバシーポリシー、ライセンスの静的出力を確認。モバイル画面のスクリーンショットを確認。
- メッセージ受信は Phase 3 で実装するため、準備完了画面の受信ボタンは無効であることを表示。

## Phase 3：完了

- 夜空の受信演出、タップをきっかけとした Web Audio の初期化、通知音の ON/OFF、失敗時の案内を実装。
- シナリオから生成したステップに従い、1.2〜3.5 秒の順次表示、入力中表示、返信待ち、3 種類の分岐と自動スクロールを実装。連打・Strict Mode・タイマー解除をテスト。
- チャットの最後は贈りものの仮表示。封筒、開封、カードと保存は Phase 4 で実装する。
- `npm run lint`、`npm run typecheck`、`npm run format:check`、`npm test`（19件）、Chromium とモバイル WebKit の E2E（10件）、静的ビルドに成功。通常時・動きを減らす設定の表示を検証し、モバイル WebKit の画面も確認。

## Phase 4：完了

- チャットの添付封筒、Motion と CSS による開封演出、スキップと動きを減らす設定への対応を実装。
- 入力内容と開封時の西暦を反映したカードを、表示端末の大きさに依存しない 1200×1800 PNG として生成。画像プレビュー、ダウンロード、対応端末での共有、長押し保存案内、エラー時の再試行と Blob URL の解放を実装。
- 長い名前・引き継ぐ人、PNG の寸法とダウンロード、共有、再生と初期化を Chromium とモバイル WebKit で確認。iPhone Safari 実機での保存と共有の確認は未実施。
- lint・型チェック・整形チェック・単体テスト 20 件・Chromium／モバイル WebKit の E2E 16 件・静的ビルドに成功。共有はブラウザー API を模擬して検証。

## Phase 5：実装・自動検証完了

- 動きを減らす設定でのスクロール、返信選択肢のフォーカスと説明、通知アイコンのアクセシブルな名前、タップ領域、セーフエリアを改善。
- Chromium、Android 相当の Chromium、モバイル WebKit で、画面幅・キーボード・動きの軽減・通信とストレージを確認。実際の iPhone Safari の確認は未実施。
- `npm run lint`、`npm run typecheck`、`npm test`（20件）、アクセシビリティ E2E（3件）に成功。

## Phase 6：自動検証・公開準備完了

- `npm run lint`、`npm run typecheck`、`npm test`（20件）、`npm run format:check` に成功。
- `npm run test:e2e` で Chromium、Android 相当の Chromium、モバイル WebKit の計27件に成功。共有は API を模擬して検証。
- `npm run build` で静的出力に成功。ローカル HTTP 配信でトップと `privacy.html` の HTTP 200、ビルド済みトップから設定・確認までの操作を確認。
- Cloudflare Pages 向けに Node.js 24 を `.node-version` で指定し、README に公開手順を記載。
- iPhone Safari の実機確認は未実施（`docs/iphone-safari-checklist.md`）。GitHub への push と公開も未実施。公開はユーザーの許可後に行う。
- ESLint 9 のサポート終了は既知の課題。依存プラグインの ESLint 10 対応後に更新する。

## その後の変更

- カードの共有ボタンを削除し、PNG のダウンロードと画像の長押し保存を残す。iPhone Safari 実機での保存確認は未実施。
- 子どもの年齢に合わせて言葉選びと表記を見直し、カードを意味の区切りで改行。名前や引き継ぐ人が長い場合は文字サイズを調整する。
- lint・型チェック・整形チェック・単体テスト27件・Chromium／Android 相当の Chromium／モバイル WebKit の E2E 33件・静的ビルドに成功。カードの各行が意図せず折り返されないことも検証。

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <main className="app-shell">
      <article className="page-content privacy-page">
        <Link className="back-link" href="/">
          <ArrowLeft size={16} aria-hidden="true" /> トップに戻る
        </Link>
        <p className="step-label">FOR PARENTS</p>
        <h1>
          プライバシー
          <br />
          ポリシー
        </h1>
        <p className="page-lead">
          安心してお使いいただくために、入力情報の取り扱いについてご案内します。
        </p>
        <h2>入力する情報について</h2>
        <p>
          お子さまの名前、年齢、呼び方などの情報は、このアプリの表示にのみ使用します。入力した情報はブラウザのメモリ内で扱い、外部
          API や運営者へ送信しません。
        </p>
        <h2>保存について</h2>
        <p>
          入力情報を
          Cookie、localStorage、sessionStorage、データベースに保存しません。ページの再読み込みや「最初に戻る」操作で入力内容は消えます。保存・共有したカード画像は、お使いの端末や共有先で管理してください。
        </p>
        <h2>アクセス情報について</h2>
        <p>
          アクセス解析や広告は導入しません。公開時には、サイトを配信する事業者が通信に必要なアクセス情報を処理する場合があります。入力情報を
          URL やアクセス解析に含めることはありません。
        </p>
        <h2>このアプリについて</h2>
        <p>
          本サービスは、保護者の方がお子さまに向けた演出を行うためのフィクションです。保護者の方と一緒にご利用ください。
        </p>
        <h2>使用素材</h2>
        <p>
          アイコンには Lucide および Feather の素材を使用しています。
          <a className="text-link" href="/licenses/lucide.txt">
            ライセンス表記
          </a>
        </p>
        <Link className="button button-outline" href="/">
          トップに戻る
        </Link>
      </article>
    </main>
  );
}

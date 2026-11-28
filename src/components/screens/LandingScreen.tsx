import Link from 'next/link';
import { ArrowRight, LockKeyhole, Sparkles } from 'lucide-react';
import SantaIllustration from '../ui/SantaIllustration';
import SnowEffect from '../effects/SnowEffect';

export default function LandingScreen({ onStart }: { onStart: () => void }) {
  return (
    <>
      <section className="landing-hero">
        <SnowEffect />
        <div className="hero-inner">
          <div className="brand">
            <span>✦</span> SANTA&apos;S LAST MESSAGE <span>✦</span>
          </div>
          <div className="hero-illustration">
            <SantaIllustration />
          </div>
          <p className="hero-kicker">A little magic from the North Pole</p>
          <h1 tabIndex={-1}>
            サンタからの
            <br />
            バトンタッチ
          </h1>
          <div className="hero-divider" aria-hidden="true">
            ✦ <span /> ✦
          </div>
          <p className="hero-copy">
            サンタさんから、成長したきみへ。
            <br />
            クリスマスの魔法を、これからも。
          </p>
          <button
            className="button button-gold"
            type="button"
            onClick={onStart}
          >
            はじめる <ArrowRight size={18} aria-hidden="true" />
          </button>
          <p className="hero-note">まずは保護者の方がご準備ください</p>
        </div>
      </section>
      <section className="parent-section">
        <p className="eyebrow">
          <Sparkles size={14} aria-hidden="true" /> FOR PARENTS
        </p>
        <h2>保護者の方へ</h2>
        <p>
          サンタさんからの贈りものを卒業するお子さまへ。成長をお祝いしながら、クリスマスの魔法をつなぐための、小さなお手伝いです。
        </p>
        <p>
          このアプリは、保護者の方の演出を支援するフィクションです。お子さまの名前などを設定すると、サンタさんからのメッセージをお届けします。
        </p>
        <div className="privacy-note">
          <LockKeyhole size={18} aria-hidden="true" />
          <p>
            入力した情報はこの端末内のメモリだけで扱い、外部には送信しません。
          </p>
        </div>
        <Link className="text-link" href="/privacy">
          プライバシーポリシー <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </section>
      <footer className="site-footer">
        Made with Christmas magic <span>✦</span>
      </footer>
    </>
  );
}

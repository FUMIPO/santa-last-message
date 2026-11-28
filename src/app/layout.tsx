import type { Metadata } from 'next';
import './globals.css';
import './card.css';

export const metadata: Metadata = {
  title: 'サンタからのバトンタッチ',
  description: 'サンタさんから、成長したきみへ。',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}

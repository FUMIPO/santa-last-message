import { useEffect, useRef, useState, type RefObject } from 'react';
import { toBlob } from 'html-to-image';

type ExportState =
  | { status: 'loading' }
  | { status: 'ready'; blob: Blob; url: string }
  | { status: 'error' };

export function useCardExport(cardRef: RefObject<HTMLDivElement | null>) {
  const [state, setState] = useState<ExportState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;
    let url: string | undefined;
    async function generate() {
      try {
        const card = cardRef.current;
        if (!card) throw new Error('カードが見つかりません。');
        await document.fonts.ready;
        await Promise.all(
          Array.from(card.querySelectorAll('img'), (image) => image.decode()),
        );
        if (cancelled) return;
        const blob = await toBlob(card, {
          width: 400,
          height: 600,
          pixelRatio: 3,
          fontEmbedCSS: '',
        });
        if (!blob) throw new Error('PNG を生成できませんでした。');
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        const image = new Image();
        image.src = url;
        await image.decode();
        if (image.naturalWidth !== 1200 || image.naturalHeight !== 1800) {
          throw new Error('PNG のサイズが正しくありません。');
        }
        if (!cancelled) setState({ status: 'ready', blob, url });
      } catch {
        if (url) {
          URL.revokeObjectURL(url);
          url = undefined;
        }
        if (!cancelled) setState({ status: 'error' });
      }
    }
    void generate();
    return () => {
      cancelled = true;
      mounted.current = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [attempt, cardRef]);

  function retry() {
    if (!mounted.current) return;
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }

  return { state, retry };
}

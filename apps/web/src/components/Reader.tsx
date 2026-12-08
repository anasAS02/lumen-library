'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildLeaves, pageKinds, pageLabel, stepBack, stepForward, visibleHalf, type View } from '@/lib/leaves';
import type { Book, Section } from '@/lib/types';
import PageFace, { type PageContext } from './ReaderPages';
import '@/styles/reader.css';

export interface ReaderSound {
  flip(): void;
  thud(): void;
}

interface ReaderProps {
  book: Book;
  section: Section;
  onClose: () => void;
  onOpenOther: (slug: string) => void;
  favorite?: boolean;
  onToggleFavorite?: () => void;
  note?: string;
  onNote?: (text: string) => void;
  /** Number of leaves that were flipped when the reader last left this book. */
  initialLeaf?: number;
  onProgress?: (leaf: number) => void;
  sound?: ReaderSound;
}

const NARROW_BELOW = 760;

function measure() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const narrow = vw < NARROW_BELOW;
  const maxByWidth = narrow ? vw - 40 : (vw - 150) / 2;
  const maxByHeight = (vh - 230) / 1.4;
  return { narrow, pw: Math.floor(Math.max(190, Math.min(430, maxByWidth, maxByHeight))) };
}

export default function Reader(props: ReaderProps) {
  const { book, section, onClose, onOpenOther, sound } = props;
  const kinds = useMemo(() => pageKinds(book), [book]);
  const leaves = useMemo(() => buildLeaves(kinds), [kinds]);
  const L = leaves.length;
  const related = useMemo(() => section.books.filter((b) => b.slug !== book.slug).slice(0, 4), [section, book]);

  const [size, setSize] = useState({ narrow: false, pw: 340 });
  const [ready, setReady] = useState(false);
  const [closing, setClosing] = useState(false);
  const [view, setView] = useState<View>({ p: 0, side: 'R' });
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  // size the book to the screen
  useEffect(() => {
    const update = () => setSize(measure());
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // opening sequence: the closed book settles, then its cover swings open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const raf = requestAnimationFrame(() => setReady(true));
    const t = setTimeout(() => {
      sound?.thud();
      const resume = Math.min(Math.max(props.initialLeaf ?? 0, 1), L);
      setView({ p: resume, side: size.narrow && resume > 0 ? 'L' : 'R' });
      sound?.flip();
    }, 720);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (view.p > 0) props.onProgress?.(view.p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.p]);

  const go = useCallback(
    (dir: 1 | -1) => {
      setView((v) => {
        const next = dir === 1 ? stepForward(v, L, size.narrow) : stepBack(v, size.narrow);
        if (next.p !== v.p) sound?.flip();
        return next;
      });
    },
    [L, size.narrow, sound],
  );

  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);
    setView({ p: 0, side: 'R' });
    setTimeout(onClose, 650);
  }, [closing, onClose]);

  // keyboard: arrows flip, Escape closes, Tab stays inside the dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el?.tagName === 'TEXTAREA' || el?.tagName === 'INPUT';
      if (e.key === 'Escape') return close();
      if (e.key === 'Tab' && dialog.current) {
        const items = Array.from(dialog.current.querySelectorAll<HTMLElement>('button, textarea, input, [href]')).filter((n) => !n.hasAttribute('disabled'));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
        return;
      }
      if (typing) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') go(1);
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, close]);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, textarea, input, a')) return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
  };

  const { pw, narrow } = size;
  const half = visibleHalf(view, narrow);
  const shift = half === 'right' ? -pw / 2 : half === 'left' ? pw / 2 : 0;
  const atEnd = view.p >= L && (!narrow || view.side === 'R');
  const atStart = view.p === 0;

  const ctxFor = (kind: string, interiorIndex: number): PageContext => ({
    book,
    section,
    related,
    number: kind === 'cover' || kind === 'endpaper' || kind === 'blank' ? undefined : interiorIndex + 1,
    note: props.note,
    onNote: props.onNote,
    onOpenOther,
    onClose: close,
  });

  return (
    <div
      ref={dialog}
      className={`reader${ready ? ' is-ready' : ''}${closing ? ' is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${book.title} by ${book.author}, open book`}
    >
      <div className="reader__backdrop" onClick={close} />

      <header className="reader__bar">
        <button ref={closeBtn} type="button" className="btn-ghost" onClick={close}>
          ← Back to the shelf
        </button>
        <div className="reader__title">
          <strong>{book.title}</strong>
          <span>{book.author}</span>
        </div>
        <div className="reader__actions">
          {props.onToggleFavorite ? (
            <button type="button" className="btn-ghost" aria-pressed={!!props.favorite} onClick={props.onToggleFavorite}>
              {props.favorite ? '♥ In your reading list' : '♡ Add to reading list'}
            </button>
          ) : null}
        </div>
      </header>

      <div className="reader__stage" data-narrow={narrow} style={{ '--pw': `${pw}px`, '--ph': `${Math.round(pw * 1.4)}px` } as React.CSSProperties} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <div className="book-tilt">
          <div className="book-clip">
            <div className="book-body" style={{ transform: `translateX(${shift}px)` }}>
              <span className="stack stack--left" style={{ width: Math.min(view.p, 5) * 3 }} />
              <span className="stack stack--right" style={{ width: Math.min(L - view.p, 5) * 3 }} />
              <div className="board" />
              {leaves.map((leaf, i) => {
                const flipped = i < view.p;
                const frontIdx = i === 0 ? -1 : (i - 1) * 2;
                return (
                  <div key={i} className={`leaf${flipped ? ' is-flipped' : ''}`} style={{ zIndex: flipped ? i + 1 : L - i + 1 }}>
                    <div className="leaf__face leaf__front">
                      <PageFace kind={leaf.front} ctx={ctxFor(leaf.front, frontIdx)} />
                    </div>
                    <div className="leaf__face leaf__back">
                      <PageFace kind={leaf.back} ctx={ctxFor(leaf.back, frontIdx + 1)} />
                    </div>
                  </div>
                );
              })}
            </div>
            {!atEnd ? <button type="button" className="corner corner--next" aria-label="Next page" onClick={() => go(1)} /> : null}
            {!atStart ? <button type="button" className="corner corner--prev" aria-label="Previous page" onClick={() => go(-1)} /> : null}
          </div>
        </div>
      </div>

      <footer className="reader__nav">
        <button type="button" className="btn-ghost" onClick={() => go(-1)} disabled={atStart}>
          ‹ Previous
        </button>
        <span className="reader__label" aria-live="polite">
          {pageLabel(view, kinds.length, narrow)}
        </span>
        <button type="button" className="btn-ghost" onClick={() => go(1)} disabled={atEnd}>
          Next ›
        </button>
        <p className="reader__keys">Arrow keys, swipe or the page corners flip pages · Esc closes</p>
      </footer>
    </div>
  );
}
